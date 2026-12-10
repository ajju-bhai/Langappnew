import React from 'react';
import { Modal, Text, View } from 'react-native';
import { ChunkyButton } from '@/ui/components';
import { Illustration } from '@/ui/illustrations';
import { useTheme } from '@/ui/theme';

interface Props {
  visible: boolean;
  title: string;
  message?: string;
  confirmLabel: string;
  cancelLabel: string;
  /** Tone of the confirm button. Cancel (the safe choice) is always the big green one. */
  onConfirm: () => void;
  onCancel: () => void;
  /** Called when the modal shows, e.g. to speak the title. */
  onShow?: () => void;
}

/** Friendly confirm dialog: owl, short text, two chunky buttons. The safe option ("keep going") is the prominent one. */
export function ConfirmModal({ visible, title, message, confirmLabel, cancelLabel, onConfirm, onCancel, onShow }: Props) {
  const t = useTheme();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel} onShow={onShow} statusBarTranslucent>
      <View style={{ flex: 1, backgroundColor: 'rgba(59,7,100,0.55)', alignItems: 'center', justifyContent: 'center', padding: t.spacing.lg }}>
        <View style={{ width: '100%', maxWidth: 420, backgroundColor: t.colors.surface, borderRadius: t.radius.lg, padding: t.spacing.lg, gap: t.spacing.md, alignItems: 'center' }}>
          <Illustration id="owl" size={110} />
          <Text accessibilityRole="header" style={{ fontFamily: t.fonts.headingBold, fontSize: t.text.title, color: t.colors.ink, textAlign: 'center' }}>
            {title}
          </Text>
          {message ? <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.body, color: t.colors.inkMuted, textAlign: 'center' }}>{message}</Text> : null}
          <View style={{ alignSelf: 'stretch', gap: t.spacing.sm }}>
            <ChunkyButton label={cancelLabel} tone="success" onPress={onCancel} />
            <ChunkyButton label={confirmLabel} tone="secondary" onPress={onConfirm} />
          </View>
        </View>
      </View>
    </Modal>
  );
}
