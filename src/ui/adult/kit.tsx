import React from 'react';
import { Pressable, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { speak } from '../speech';
import { useTheme } from '../theme';
import { BoltIcon, FlameIcon, SpeakerIcon } from './icons';

/** Small rounded stat pill with icon. */
export function Pill({ icon, label, tone = 'plain', accessibilityLabel }: { icon?: React.ReactNode; label: string; tone?: 'plain' | 'dark'; accessibilityLabel?: string }) {
  const t = useTheme();
  const dark = tone === 'dark';
  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel ?? label}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: t.radius.pill,
        backgroundColor: dark ? t.colors.deep : t.colors.surface,
        borderWidth: 1,
        borderColor: dark ? t.colors.deep : t.colors.border,
      }}
    >
      {icon}
      <Text style={{ fontFamily: t.fonts.bodyBold, fontSize: t.text.caption + 1, color: dark ? t.colors.onPrimary : t.colors.ink }}>{label}</Text>
    </View>
  );
}

export const StreakPill = ({ count }: { count: number }) => <Pill icon={<FlameIcon size={16} />} label={String(count)} accessibilityLabel={`${count} day streak`} />;
export const XpPill = ({ xp }: { xp: number }) => <Pill icon={<BoltIcon size={16} />} label={`${xp} XP`} />;

/** Circular progress ring. value 0..1. */
export function Ring({ size = 96, stroke = 10, value, track, color, children }: { size?: number; stroke?: number; value: number; track: string; color: string; children?: React.ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={c * (1 - v)}
          rotation={-90}
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      {children}
    </View>
  );
}

/** Round speaker button that reads text aloud (adult theme, SVG icon). */
export function SpeakButton({ text, language, size = 48, onDark, style, label }: { text: string; language: string; size?: number; onDark?: boolean; style?: StyleProp<ViewStyle>; label?: string }) {
  const t = useTheme();
  const dim = Math.max(size, 44);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label ?? `Play audio: ${text}`}
      onPress={() => speak(text, { language, rate: 1 })}
      hitSlop={6}
      style={({ pressed }) => [
        { width: dim, height: dim, borderRadius: dim / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: onDark ? 'rgba(255,255,255,0.16)' : t.colors.bgAlt, opacity: pressed ? 0.7 : 1 },
        style,
      ]}
    >
      <SpeakerIcon size={dim * 0.5} color={onDark ? t.colors.onPrimary : t.colors.primary} />
    </Pressable>
  );
}

export function SectionTitle({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: t.spacing.lg, marginBottom: t.spacing.sm }}>
      <Text accessibilityRole="header" style={{ fontFamily: t.fonts.heading, fontSize: t.text.body + 2, color: t.colors.ink }}>
        {children}
      </Text>
      {right}
    </View>
  );
}

/** Pressable row card used for list items. */
export function RowCard({ title, subtitle, left, right, onPress, disabled, accent }: { title: string; subtitle?: string; left?: React.ReactNode; right?: React.ReactNode; onPress?: () => void; disabled?: boolean; accent?: boolean }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}. ${subtitle}` : title}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled || !onPress}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 64,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 12,
        borderRadius: t.radius.md,
        backgroundColor: t.colors.surface,
        borderWidth: accent ? 2 : 1,
        borderColor: accent ? t.colors.primary : t.colors.border,
        opacity: disabled ? 0.55 : pressed ? 0.88 : 1,
        marginBottom: t.spacing.sm,
      })}
    >
      {left}
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: t.fonts.bodyBold, fontSize: t.text.body, color: t.colors.ink }}>{title}</Text>
        {subtitle ? <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.caption, color: t.colors.inkMuted, marginTop: 2 }}>{subtitle}</Text> : null}
      </View>
      {right}
    </Pressable>
  );
}

export function IconBadge({ children, bg }: { children: React.ReactNode; bg?: string }) {
  const t = useTheme();
  return <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: bg ?? t.colors.bgAlt, alignItems: 'center', justifyContent: 'center' }}>{children}</View>;
}
