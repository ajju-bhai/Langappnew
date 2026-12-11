import React from 'react';
import { Modal } from 'react-native';
import { Screen } from '@/components';
import { ParentGate } from './ParentGate';
import { ParentTheme } from './ParentTheme';
import { grantParentAccess } from './parentSession';

/** Full-screen gate for places that are not in the parent area (onboarding, level check, the break screen). */
export function ParentGateModal({ visible, onPass, onCancel, reason }: { visible: boolean; onPass: () => void; onCancel: () => void; reason?: string }) {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onCancel} statusBarTranslucent>
      <ParentTheme>
        <Screen
          background="surface"
          gap={0}
          contentContainerStyle={{ justifyContent: 'center' }}
        >
          <ParentGate
            reason={reason}
            onCancel={onCancel}
            onPass={() => {
              grantParentAccess();
              onPass();
            }}
          />
        </Screen>
      </ParentTheme>
    </Modal>
  );
}
