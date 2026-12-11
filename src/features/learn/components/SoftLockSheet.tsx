import React from 'react';
import { BottomSheet, Button, Text } from './ui';
import { copy } from '../copy';

export interface SoftLockSheetProps {
  visible: boolean;
  /** Title of the unit this lesson builds on, when known. */
  buildsOn?: string;
  onStart: () => void;
  onClose: () => void;
}

/** "This lesson builds on X": Start anyway (primary) or Go back. Used from the unit screen, practice lists and home. */
export function SoftLockSheet({ visible, buildsOn, onStart, onClose }: SoftLockSheetProps) {
  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={buildsOn ? copy.unit.softTitle.replace('{unit}', buildsOn) : copy.unit.softTitleNoUnit}
      footer={
        <>
          <Button label={copy.unit.startAnyway} onPress={onStart} fullWidth />
          <Button label={copy.unit.goBack} onPress={onClose} variant="ghost" fullWidth />
        </>
      }
    >
      <Text variant="body" color="textMuted">
        {copy.unit.softBody}
      </Text>
    </BottomSheet>
  );
}
