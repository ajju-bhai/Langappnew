import React from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AppBar, Screen } from '@/components';
import { ParentGate } from './ParentGate';
import { grantParentAccess } from './parentSession';

/** /kids/parent/gate. Optional `next` param: where to go after a correct answer (default the dashboard). */
export function GateScreen() {
  const router = useRouter();
  const { next } = useLocalSearchParams<{ next?: string }>();
  const leave = () => (router.canGoBack() ? router.back() : router.replace('/kids'));
  return (
    <Screen appBar={<AppBar title="For grown-ups" onBack={leave} />} contentContainerStyle={{ justifyContent: 'center' }}>
      <ParentGate
        onCancel={leave}
        onPass={() => {
          grantParentAccess();
          router.replace(typeof next === 'string' && next.startsWith('/kids/parent') ? next : '/kids/parent');
        }}
      />
    </Screen>
  );
}
