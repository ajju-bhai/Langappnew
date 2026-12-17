import React, { useEffect } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { answer, countWords } from '@/core';
import type { EssayExercise, GuidedWritingExercise } from '@/core';
import { Button, Card, Chip, Text } from '@/components';
import { Icon } from '@/icons/Icon';
import { useWritingDraft } from '@/state/hooks';
import { useTheme } from '@/design/theme';
import { copy, genreLabel } from './copy';
import { Caption } from './parts';
import type { ExerciseViewProps } from './types';

/** guided_writing / essay inside a lesson: summary card plus a button that opens the writing studio. */
export function WritingTaskView({ exercise, variant, locked, onAnswer }: ExerciseViewProps<GuidedWritingExercise | EssayExercise>) {
  const router = useRouter();
  const theme = useTheme();
  const rec = useWritingDraft(exercise.id);
  const draft = rec.draft ?? '';
  const words = countWords(draft);

  useEffect(() => {
    onAnswer(draft.trim() ? answer.writing(draft) : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft]);

  const open = () => router.push({ pathname: '/write/[exerciseId]', params: { exerciseId: exercise.id, from: 'lesson' } });
  const essay = exercise.type === 'essay';
  return (
    <View style={{ gap: 16 }}>
      <View>
        <Caption>{essay ? genreLabel(exercise.genre) : copy.prompts.writing}</Caption>
        <Text variant="h2" accessibilityRole="header">
          {exercise.prompt}
        </Text>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Chip variant="status" icon="pencil" label={copy.writing.range(exercise.minWords, exercise.maxWords)} />
        {essay ? <Chip variant="status" icon="list" label={copy.writing.paragraphs(exercise.paragraphs[0], exercise.paragraphs[1])} /> : null}
      </View>
      <Card variant="filled" tint={variant === 'kids' ? undefined : 'writing'} style={{ gap: 8 }}>
        <Text variant="overline" color={variant === 'kids' ? 'textMuted' : theme.skills.writing.fg}>
          {copy.writing.checklist}
        </Text>
        {exercise.checklist.map((c, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: 8 }}>
            <Icon name="circle" size={18} color={variant === 'kids' ? 'textMuted' : theme.skills.writing.fg} />
            <Text variant="bodySm" style={{ flex: 1 }}>
              {c}
            </Text>
          </View>
        ))}
      </Card>
      <Text variant="body" color="textMuted">
        {words > 0 ? copy.writing.draftWords(words) : copy.writing.noDraft}
      </Text>
      {rec.submittedAt !== undefined && rec.lastScore !== undefined ? <Chip variant="status" tone="success" icon="check-circle" label={copy.writing.submitted(rec.lastScore)} /> : null}
      <Button label={words > 0 ? copy.writing.resume : copy.writing.open} icon="edit" variant={words > 0 ? 'tonal' : 'primary'} fullWidth disabled={locked} onPress={open} />
      {words === 0 ? (
        <Text variant="bodySm" color="textMuted">
          {copy.writing.needDraft}
        </Text>
      ) : null}
    </View>
  );
}
