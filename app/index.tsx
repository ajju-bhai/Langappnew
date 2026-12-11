import React, { useState } from 'react';
import { Redirect } from 'expo-router';
import { useActiveProfile, useProfiles } from '@/state/hooks';
import { takeLaunchPicker } from '@/features/profiles/launch';

/** Entry redirect: no profile -> /onboarding, 2+ learners -> the picker (once per launch), kids -> /kids, teen and adult -> /learn. */
export default function Index() {
  const { ready, profiles } = useProfiles();
  const profile = useActiveProfile();
  const [picker, setPicker] = useState<boolean | null>(null);
  if (!ready) return null; // storage still loading
  if (!profile) return <Redirect href="/onboarding" />;
  if (picker === null) {
    // Decide once; the state keeps the answer stable across re-renders.
    const decision = takeLaunchPicker(profiles.length);
    setPicker(decision);
    return null;
  }
  if (picker) return <Redirect href="/profiles" />;
  return <Redirect href={profile.track === 'kids' ? '/kids' : '/learn'} />;
}
