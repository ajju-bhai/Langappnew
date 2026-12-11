import { useMemo } from 'react';
import { useRouter } from 'expo-router';
import { useActiveProfile, useCourse, useProfiles, useProgress } from '@/state/hooks';
import { lessonHref, testOutHref, unitHref, writeHref } from './logic/course';

/** Active learner, course and progress in one place, plus the loading flag used by skeletons. */
export function useLearn() {
  const { ready } = useProfiles();
  const profile = useActiveProfile();
  const info = useCourse();
  const { progress, streakNow } = useProgress();
  return { ready, profile, info, progress, streakNow, loading: !ready || !profile || !info };
}

/** Typed-route-free navigation helpers for the fixed route map. */
export function useLearnNav() {
  const router = useRouter();
  return useMemo(
    () => ({
      lesson: (lessonId: string) => router.push(lessonHref(lessonId)),
      testOut: (scopeId: string) => router.push(testOutHref(scopeId)),
      write: (exerciseId: string) => router.push(writeHref(exerciseId)),
      unit: (unitId: string) => router.push(unitHref(unitId)),
      review: () => router.push('/learn/review'),
      settings: () => router.push('/learn/settings'),
      course: () => router.navigate('/learn/course'),
      practice: () => router.navigate('/learn/practice'),
      back: () => (router.canGoBack() ? router.back() : router.replace('/learn')),
      switchLearner: () => router.replace('/onboarding/profile'),
    }),
    [router],
  );
}
