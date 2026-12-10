import React from 'react';
import { Redirect } from 'expo-router';
import { useActiveProfile, useProfiles } from '@/state/hooks';

/** Entry redirect: no profile -> /welcome, kids -> /kids, teen/adult -> /adult. */
export default function Index() {
  const { ready } = useProfiles();
  const profile = useActiveProfile();
  if (!ready) return null; // storage still loading
  if (!profile) return <Redirect href="/welcome" />;
  return <Redirect href={profile.track === 'kids' ? '/kids' : '/adult'} />;
}
