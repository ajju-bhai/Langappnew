import React from 'react';
import { SwitchRow } from '@/components';
import { useTesterMode } from '@/state/hooks';
import { testerCopy } from './copy';

/** The "Tester mode" switch row used by learn Settings, Grown-ups settings and the tester panel. */
export function TesterSwitch() {
  const { testerMode, setTesterMode } = useTesterMode();
  return <SwitchRow icon="flag" label={testerCopy.switchLabel} description={testerCopy.switchDesc} value={testerMode} onValueChange={setTesterMode} testID="switch-tester-mode" />;
}
