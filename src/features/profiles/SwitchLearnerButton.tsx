import React from 'react';
import { useRouter } from 'expo-router';
import { Avatar, PressableScale } from '@/components';
import { useActiveProfile } from '@/state/hooks';
import { avatarEmoji } from './logic/learners';

/** Tappable avatar for app bars: opens "Who's learning?". */
export function SwitchLearnerButton() {
  const router = useRouter();
  const profile = useActiveProfile();
  if (!profile) return null;
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${profile.name}. Switch learner`}
      onPress={() => router.push('/profiles')}
      hitSlop={4}
      style={{ minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}
      testID="switch-learner-avatar"
    >
      <Avatar name={profile.name} emoji={avatarEmoji(profile.avatar)} size={40} />
    </PressableScale>
  );
}
