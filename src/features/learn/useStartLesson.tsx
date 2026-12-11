import React, { useCallback, useState } from 'react';
import { useLessonAccess } from '@/state/hooks';
import { useToast } from '@/components';
import { SoftLockSheet } from './components/SoftLockSheet';
import { copy } from './copy';
import { useLearnNav } from './useLearn';

/**
 * Opens a lesson honouring `lessonAccess`: open lessons go straight to /lesson/[id], soft-locked ones ask first
 * ("This lesson builds on X"), blocked ones explain why. Render `sheet` once in the screen.
 */
export function useStartLesson(): { start: (lessonId: string) => void; sheet: React.ReactNode } {
  const access = useLessonAccess();
  const nav = useLearnNav();
  const toast = useToast();
  const [pending, setPending] = useState<{ lessonId: string; buildsOn?: string } | null>(null);

  const start = useCallback(
    (lessonId: string) => {
      const info = access(lessonId);
      if (info.access === 'open') nav.lesson(lessonId);
      else if (info.access === 'soft_locked') setPending({ lessonId, buildsOn: info.buildsOn?.title });
      else toast.show({ message: copy.unit.blocked, tone: 'info' });
    },
    [access, nav, toast],
  );

  const sheet = (
    <SoftLockSheet
      visible={pending !== null}
      buildsOn={pending?.buildsOn}
      onClose={() => setPending(null)}
      onStart={() => {
        const id = pending?.lessonId;
        setPending(null);
        if (id) nav.lesson(id);
      }}
    />
  );
  return { start, sheet };
}
