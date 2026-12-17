import React, { useEffect, useMemo, useState } from 'react';
import { Text as RNText, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { getGrader, taskFromExercise, type WritingIssue, type WritingReport } from '@/core';
import { AppBar, Banner, Button, Card, EmptyState, PressableScale, ProgressBar, ProgressRing, Screen, Skeleton, Text, useToast } from '@/components';
import { Icon } from '@/icons/Icon';
import { useTheme } from '@/design/theme';
import { t } from '@/i18n/ui.en';
import { copy } from '@/exercises/copy';
import { segmentText, topSeverity, type Span } from '@/exercises/logic/highlight';
import { useWritingDraft } from '@/state/hooks';
import { getLastReport } from './reportStore';
import { useWritingTask } from './useWritingTask';

const CRITERION_KEY: Record<string, 'writing.criteria.task' | 'writing.criteria.organisation' | 'writing.criteria.grammar' | 'writing.criteria.vocabulary' | 'writing.criteria.cohesion'> = {
  task: 'writing.criteria.task',
  organisation: 'writing.criteria.organisation',
  grammar: 'writing.criteria.grammar',
  vocabulary: 'writing.criteria.vocabulary',
  cohesion: 'writing.criteria.cohesion',
};

const ICON = { error: 'close-circle', warn: 'warning', tip: 'bulb' } as const;
/** Each issue row is filled with its severity's container; its icon and fix line use the container's ink. */
const ROW = {
  error: { bg: 'dangerContainer', ink: 'onDangerContainer' },
  warn: { bg: 'warningContainer', ink: 'onWarningContainer' },
  tip: { bg: 'infoContainer', ink: 'onInfoContainer' },
} as const;

/** Full feedback: score ring, criteria bars, issues with highlighting, self checklist, model answer, Revise / Submit. */
export default function ReportScreen() {
  const theme = useTheme();
  const router = useRouter();
  const toast = useToast();
  const { exerciseId, from } = useLocalSearchParams<{ exerciseId: string; from?: string }>();
  const { exercise, lang } = useWritingTask(exerciseId);
  const rec = useWritingDraft(exerciseId ?? '');
  const stored = exerciseId ? getLastReport(exerciseId) : undefined;
  const text = stored?.text ?? rec.draft ?? '';
  const [report, setReport] = useState<WritingReport | null>(stored?.report ?? null);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const [ticked, setTicked] = useState<Record<number, boolean>>({});
  const [showModel, setShowModel] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (report || !exercise || text.trim() === '') return;
    let alive = true;
    getGrader()
      .grade(taskFromExercise(exercise, lang), text)
      .then((r) => alive && setReport(r))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [report, exercise, lang, text]);

  const spans: Span[] = useMemo(() => (report?.issues ?? []).flatMap((is: WritingIssue, i) => (is.span ? [{ id: i, start: is.span[0], end: is.span[1], severity: is.severity }] : [])), [report]);
  const segments = useMemo(() => segmentText(text, spans), [text, spans]);

  const back = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };
  const leave = () => {
    if (router.canDismiss()) router.dismiss(2);
    else back();
  };

  if (!exercise) {
    return (
      <Screen appBar={<AppBar title={t('writing.feedback.title')} onBack={back} />}>
        <EmptyState icon="essay" title={copy.notReady.title} actionLabel={copy.notReady.back} onAction={back} />
      </Screen>
    );
  }

  const submit = () => {
    if (!report || submitted) return;
    setSubmitted(true);
    rec.submit(report.score);
    toast.show({ message: copy.writing.submitted(report.score), tone: 'success' });
    leave();
  };

  const highlight = (seg: { ids: number[] }) => {
    if (seg.ids.length === 0) return undefined;
    const isActive = active !== null && seg.ids.includes(active);
    const sev = topSeverity(seg.ids, spans);
    return {
      backgroundColor: isActive ? theme.colors.primaryContainer : sev === 'error' ? theme.colors.dangerContainer : sev === 'warn' ? theme.colors.warningContainer : theme.colors.infoContainer,
      textDecorationLine: 'underline' as const,
      fontFamily: isActive ? theme.fonts.bodyBold : undefined,
    };
  };

  return (
    <Screen
      appBar={<AppBar title={t('writing.feedback.title')} onBack={back} backLabel="Back to your text" />}
      footer={
        report ? (
          <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
            <Button label="Revise" variant="secondary" icon="edit" onPress={back} style={{ flex: 1 }} />
            <Button label={t('writing.submit')} icon="check" onPress={submit} disabled={submitted} style={{ flex: 1 }} />
          </View>
        ) : undefined
      }
      gap={theme.spacing.xl}
    >
      {failed ? <Banner tone="danger" message={t('writing.gradingFailed')} /> : null}
      {!report && !failed ? (
        text.trim() === '' ? (
          <EmptyState icon="essay" title={copy.writing.noDraft} actionLabel="Back to the studio" onAction={back} />
        ) : (
          <View style={{ gap: 12 }} accessibilityLabel={t('writing.grading')}>
            <Skeleton width="100%" height={120} />
            <Skeleton width="100%" height={80} />
          </View>
        )
      ) : null}

      {report ? (
        <>
          <View style={{ alignItems: 'center', gap: theme.spacing.md }}>
            <ProgressRing value={report.score / 100} size={140} tone={report.score >= 60 ? 'success' : 'warning'} label={t('writing.feedback.score', { score: report.score })}>
              <View style={{ alignItems: 'center' }}>
                <Text variant="statLg">{`${report.score}`}</Text>
                <Text variant="caption" color="textMuted">
                  out of 100
                </Text>
              </View>
            </ProgressRing>
            <Text variant="h2" accessibilityRole="header">
              {report.band}
            </Text>
          </View>

          <View style={{ gap: theme.spacing.md }}>
            {report.criteria.map((c) => (
              <View key={c.id} style={{ gap: 6 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                  <Text variant="title" style={{ flex: 1 }}>
                    {CRITERION_KEY[c.id] ? t(CRITERION_KEY[c.id]!) : c.label}
                  </Text>
                  <Text variant="statSm">{`${c.score}/${c.max}`}</Text>
                </View>
                <ProgressBar value={c.max === 0 ? 0 : c.score / c.max} tone={c.score / c.max >= 0.7 ? 'success' : c.score / c.max >= 0.4 ? 'warning' : 'danger'} height={10} label={c.label} />
                {c.comments.map((m, i) => (
                  <Text key={i} variant="bodySm" color="textMuted">
                    {m}
                  </Text>
                ))}
              </View>
            ))}
          </View>

          <View style={{ gap: theme.spacing.md }}>
            <Text variant="h3" accessibilityRole="header">
              Your text
            </Text>
            <Card variant="outlined" tint="listening">
              <RNText style={[theme.type.body, { color: theme.colors.text }]}>
                {segments.map((seg) => (
                  <RNText key={seg.start} style={highlight(seg)}>
                    {seg.text}
                  </RNText>
                ))}
              </RNText>
            </Card>
            <Text variant="h3" accessibilityRole="header">
              {report.issues.length === 0 ? t('writing.feedback.good') : `Things to look at (${report.issues.length})`}
            </Text>
            {report.issues.map((is, i) => {
              const on = active === i;
              return (
                <PressableScale
                  key={i}
                  accessibilityRole="button"
                  accessibilityLabel={`${is.severity === 'error' ? 'Mistake' : is.severity === 'warn' ? 'Check' : 'Tip'}: ${is.message}`}
                  accessibilityState={{ selected: on }}
                  disabled={!is.span}
                  onPress={() => setActive(on ? null : i)}
                  style={{ flexDirection: 'row', gap: 10, padding: 12, minHeight: 48, borderRadius: theme.radius.md, borderWidth: on ? 2 : 1, borderColor: on ? theme.colors.primary : theme.colors[ROW[is.severity].bg], backgroundColor: theme.colors[ROW[is.severity].bg] }}
                >
                  <Icon name={ICON[is.severity]} size={20} color={ROW[is.severity].ink} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text variant="bodySm">{is.message}</Text>
                    {is.suggestion ? (
                      <Text variant="bodySm" color={ROW[is.severity].ink}>
                        {`${t('writing.feedback.fix')}: ${is.suggestion}`}
                      </Text>
                    ) : null}
                  </View>
                </PressableScale>
              );
            })}
          </View>

          <View style={{ gap: theme.spacing.sm }}>
            <Text variant="h3" accessibilityRole="header">
              {copy.writing.checklist}
            </Text>
            {exercise.checklist.map((c, i) => (
              <PressableScale
                key={i}
                accessibilityRole="checkbox"
                accessibilityLabel={c}
                accessibilityState={{ checked: !!ticked[i] }}
                onPress={() => setTicked({ ...ticked, [i]: !ticked[i] })}
                style={{ flexDirection: 'row', gap: 10, alignItems: 'center', minHeight: 48 }}
              >
                <Icon name={ticked[i] ? 'check-circle' : 'circle'} size={24} color={ticked[i] ? 'success' : 'textMuted'} />
                <Text variant="body" style={{ flex: 1 }}>
                  {c}
                </Text>
              </PressableScale>
            ))}
          </View>

          <View style={{ gap: theme.spacing.sm }}>
            <Button label={showModel ? 'Hide the model answer' : 'Show a model answer'} variant="tonal" iconRight={showModel ? 'chevron-up' : 'chevron-down'} fullWidth onPress={() => setShowModel((v) => !v)} />
            {showModel ? (
              <Card variant="filled" tint="reading">
                <Text variant="body">{exercise.modelAnswer}</Text>
              </Card>
            ) : null}
          </View>
        </>
      ) : null}
    </Screen>
  );
}
