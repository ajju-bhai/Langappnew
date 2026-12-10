import React from 'react';
import { Modal, Pressable, View } from 'react-native';
import { useTheme } from '../design/theme';
import { Button, type ButtonVariant } from './Button';
import { Text } from './Text';

export interface DialogAction {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
}

export interface DialogProps {
  visible: boolean;
  title: string;
  message?: string;
  /** Optional custom body below the message. */
  children?: React.ReactNode;
  /** Rendered right-to-left priority: the LAST action is the primary one. Max 3. */
  actions: DialogAction[];
  /** Backdrop tap / Android back. Omit to make the dialog blocking. */
  onClose?: () => void;
  testID?: string;
}

export function Dialog({ visible, title, message, children, actions, onClose, testID }: DialogProps) {
  const theme = useTheme();
  const stacked = actions.length > 2 || theme.isKids;
  const ordered = stacked ? [...actions].reverse() : actions;
  return (
    <Modal transparent visible={visible} animationType="fade" statusBarTranslucent onRequestClose={onClose} testID={testID}>
      <View style={{ flex: 1, backgroundColor: theme.colors.overlay, alignItems: 'center', justifyContent: 'center', padding: theme.layout.gutter }}>
        <Pressable style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} disabled={!onClose} onPress={onClose} accessible={false} importantForAccessibility="no" />
        <View
          accessibilityViewIsModal
          accessibilityRole="alert"
          style={{ width: '100%', maxWidth: 420, backgroundColor: theme.colors.surfaceRaised, borderRadius: theme.radius.xl, padding: theme.spacing.xl, gap: theme.spacing.md, ...theme.elevation.e4 }}
        >
          <Text variant="h2" accessibilityRole="header">
            {title}
          </Text>
          {message ? (
            <Text variant="body" color="textMuted">
              {message}
            </Text>
          ) : null}
          {children}
          <View style={{ flexDirection: stacked ? 'column' : 'row', justifyContent: 'flex-end', gap: theme.spacing.sm, marginTop: theme.spacing.sm }}>
            {ordered.map((a, i) => {
              const primary = stacked ? i === 0 : i === ordered.length - 1;
              return <Button key={a.label} label={a.label} onPress={a.onPress} variant={a.variant ?? (primary ? 'primary' : 'ghost')} fullWidth={stacked} />;
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
}
