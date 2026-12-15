import React from 'react';
import { LearnerFace, useLearnerSwitcher } from './LearnerSwitcher';

/** Tappable learner face for app bars: opens the quick learner switcher (and from there, all learners). */
export function SwitchLearnerButton() {
  const switcher = useLearnerSwitcher();
  return (
    <>
      <LearnerFace onPress={switcher.open} />
      {switcher.ui}
    </>
  );
}
