import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Pressable, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../design/theme';
import { Icon, type IconName } from '../icons/Icon';
import { Text } from './Text';

export type ToastTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

export interface ToastOptions {
  message: string;
  tone?: ToastTone;
  /** ms before auto-dismiss. Default 3500; actions get 6000. */
  duration?: number;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastApi {
  show: (options: ToastOptions | string) => void;
  hide: () => void;
}

const noop: ToastApi = { show: () => undefined, hide: () => undefined };
const ToastContext = createContext<ToastApi>(noop);

/** Show transient messages from anywhere. Safe to call without a provider (no-op). */
export function useToast(): ToastApi {
  return useContext(ToastContext);
}

interface Active extends ToastOptions {
  id: number;
}

const TONE_ICON: Record<Exclude<ToastTone, 'neutral'>, IconName> = { success: 'success', warning: 'warning', danger: 'error', info: 'info' };

function ToastView({ toast, onHide, position }: { toast: Active; onHide: () => void; position: 'top' | 'bottom' }) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const insets = useSafeAreaInsets();
  const progress = useSharedValue(0);
  const tone = toast.tone ?? 'neutral';
  const { colors } = theme;

  useEffect(() => {
    progress.value = withTiming(1, { duration: theme.motion.duration.base });
  }, [progress, theme.motion.duration.base]);

  const animated = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: reduce ? 0 : (1 - progress.value) * theme.motion.toastOffset * (position === 'bottom' ? 1 : -1) }],
  }));

  const bg = tone === 'neutral' ? colors.text : colors[`${tone}Container` as 'infoContainer'];
  const fg = tone === 'neutral' ? colors.bg : colors[`on${tone[0]!.toUpperCase()}${tone.slice(1)}Container` as 'onInfoContainer'];
  const actionColor = tone === 'neutral' ? colors.primaryContainer : fg;

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        { position: 'absolute', left: theme.layout.gutter, right: theme.layout.gutter, alignItems: 'center' },
        position === 'bottom' ? { bottom: Math.max(insets.bottom, 12) + 12 } : { top: Math.max(insets.top, 12) + 8 },
        animated,
      ]}
    >
      <Pressable
        onPress={onHide}
        accessibilityRole="alert"
        accessibilityLabel={toast.message}
        accessibilityLiveRegion="polite"
        accessibilityHint="Double tap to dismiss"
        style={{ maxWidth: 560, width: '100%', minHeight: theme.minTarget, flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md, paddingHorizontal: theme.spacing.base, paddingVertical: theme.spacing.md, borderRadius: theme.radius.md, backgroundColor: bg, ...theme.elevation.e3 }}
      >
        {tone !== 'neutral' ? <Icon name={TONE_ICON[tone]} size={20} color={fg} /> : null}
        <Text variant="bodySm" color={fg} style={{ flex: 1 }}>
          {toast.message}
        </Text>
        {toast.actionLabel ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={toast.actionLabel}
            hitSlop={8}
            onPress={() => {
              toast.onAction?.();
              onHide();
            }}
            style={{ minHeight: 40, justifyContent: 'center', paddingHorizontal: theme.spacing.xs }}
          >
            <Text variant="label" color={actionColor} style={{ textDecorationLine: 'underline' }}>
              {toast.actionLabel}
            </Text>
          </Pressable>
        ) : null}
      </Pressable>
    </Animated.View>
  );
}

export function ToastProvider({ children, position = 'bottom' }: { children: React.ReactNode; position?: 'top' | 'bottom' }) {
  const [toast, setToast] = useState<Active | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const counter = useRef(0);

  const hide = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setToast(null);
  }, []);

  const show = useCallback(
    (options: ToastOptions | string) => {
      const o: ToastOptions = typeof options === 'string' ? { message: options } : options;
      if (timer.current) clearTimeout(timer.current);
      counter.current += 1;
      setToast({ ...o, id: counter.current });
      AccessibilityInfo.announceForAccessibility(o.message);
      timer.current = setTimeout(() => setToast(null), o.duration ?? (o.actionLabel ? 6000 : 3500));
    },
    [],
  );

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const api = useMemo<ToastApi>(() => ({ show, hide }), [show, hide]);
  return (
    <ToastContext.Provider value={api}>
      <View style={{ flex: 1 }}>
        {children}
        {toast ? <ToastView key={toast.id} toast={toast} onHide={hide} position={position} /> : null}
      </View>
    </ToastContext.Provider>
  );
}
