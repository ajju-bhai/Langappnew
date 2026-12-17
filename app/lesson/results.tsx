import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { awardNextSticker, lessonAfter, type StickerDef } from '@/core';
import { Screen, EmptyState } from '@/components';
import { ResultsView } from '@/exercises';
import { copy } from '@/exercises/copy';
import { describeExercise } from '@/exercises/logic/flow';
import { findExercise } from '@/exercises/logic/find';
import { useActiveProfile, useCourse, useProgress } from '@/state/hooks';
import { milestoneBanner } from '@/features/play/logic';

const num = (v: string | string[] | undefined, fallback = 0): number => {
  const n = Number(Array.isArray(v) ? v[0] : v);
  return Number.isFinite(n) ? n : fallback;
};
const str = (v: string | string[] | undefined): string => (Array.isArray(v) ? (v[0] ?? '') : (v ?? ''));

/**
 * Shown after a lesson. recordLesson was already called by the lesson route; this screen only awards a kids sticker.
 * `xp` is the XP actually paid (replays of a 3-star lesson pay half). `prevStreak` is the streak before the lesson,
 * for a milestone banner: `streakMilestone(prevStreak, streakNow)`.
 */
export default function LessonResultsRoute() {
  const router = useRouter();
  const params = useLocalSearchParams<{ lessonId?: string; stars?: string; xp?: string; accuracy?: string; correct?: string; total?: string; prevBest?: string; prevStreak?: string; mistakes?: string }>();
  const info = useCourse();
  const profile = useActiveProfile();
  const { progress, awardSticker, streakNow } = useProgress();
  const [sticker, setSticker] = useState<StickerDef | undefined>();
  const awarded = useRef(false);

  const lessonId = str(params.lessonId);
  const stars = Math.max(0, Math.min(3, num(params.stars)));
  const kids = profile?.track === 'kids';
  const home = kids ? '/kids' : '/learn';

  useEffect(() => {
    if (awarded.current) return;
    awarded.current = true;
    // One sticker for a first 3-star finish (replays do not farm stickers).
    if (kids && stars === 3 && num(params.prevBest) < 3) {
      const earned = awardNextSticker(progress).sticker;
      if (earned) {
        awardSticker(earned.id);
        setSticker(earned);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      router.replace(home);
      return true;
    });
    return () => sub.remove();
  }, [router, home]);

  const mistakes = useMemo(() => {
    if (!info) return [];
    return str(params.mistakes)
      .split(',')
      .filter(Boolean)
      .map((id) => {
        const loc = findExercise(info.course, id);
        return loc ? { id, ...describeExercise(loc.exercise) } : undefined;
      })
      .filter((m): m is { id: string; prompt: string; answer: string } => !!m);
  }, [info, params.mistakes]);

  const next = info && lessonId ? lessonAfter(info.course, lessonId) : undefined;
  // "7-day streak!" when this lesson moved the streak past a milestone.
  const milestone = useMemo(() => milestoneBanner(str(params.prevStreak) || undefined, streakNow, kids), [params.prevStreak, streakNow, kids]);

  if (!info || !lessonId) {
    return (
      <Screen>
        <EmptyState icon="trophy" title={copy.results.title} actionLabel={copy.notReady.back} onAction={() => router.replace(home)} />
      </Screen>
    );
  }

  return (
    <ResultsView
      accuracy={num(params.accuracy, 1)}
      stars={stars}
      xp={num(params.xp)}
      correct={num(params.correct)}
      total={num(params.total)}
      mistakes={mistakes}
      streak={streakNow}
      banner={milestone}
      sticker={sticker ? { label: sticker.label, imageId: sticker.imageId } : undefined}
      primary={next ? { label: copy.results.next, onPress: () => router.replace({ pathname: '/lesson/[lessonId]', params: { lessonId: next.lessonId } }) } : { label: kids ? copy.results.backKids : copy.results.back, onPress: () => router.replace(home) }}
      secondary={next ? { label: kids ? copy.results.backKids : copy.results.back, onPress: () => router.replace(home) } : undefined}
    />
  );
}
