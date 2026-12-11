import React, { useCallback, useMemo, useRef, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  buildTestOut,
  findLevel,
  findUnit,
  scoreTestOut,
  testOutQuiz,
  type SessionSummary,
  type TestOutPlan,
} from '@/core';
import { AppBar, Banner, Button, EmptyState, Screen, Text } from '@/components';
import { LessonPlayer, ResultsView } from '@/exercises';
import { copy } from '@/exercises/copy';
import { mistakeIds, toPercent } from '@/exercises/logic/flow';
import { describeExercise } from '@/exercises/logic/flow';
import type { FinishInfo } from '@/exercises/types';
import { useCourse, useTestOuts } from '@/state/hooks';

type Phase = { name: 'intro' } | { name: 'quiz' } | { name: 'done'; summary: SessionSummary; passed: boolean; score: number; unlocked: string[] };

/** Unit or level test-out: intro, quiz-mode player, then a result with the units that were marked done. */
export default function TestOutRoute() {
  const router = useRouter();
  const { scopeId } = useLocalSearchParams<{ scopeId: string }>();
  const info = useCourse();
  const { recordTestOut, availability } = useTestOuts();
  const [phase, setPhase] = useState<Phase>({ name: 'intro' });
  const recorded = useRef(false);
  const seed = useRef(Math.floor(Math.random() * 2 ** 31));

  const scope = useMemo(() => {
    if (!info || !scopeId) return undefined;
    const unit = findUnit(info.course, scopeId);
    if (unit) return { kind: 'unit' as const, unitId: unit.id, title: unit.title };
    const level = findLevel(info.course, scopeId);
    if (level) return { kind: 'level' as const, levelId: level.id, title: `${level.code} ${level.title}` };
    return undefined;
  }, [info, scopeId]);

  const plan: TestOutPlan | undefined = useMemo(() => {
    if (!info || !scope) return undefined;
    return buildTestOut(scope.kind === 'unit' ? { kind: 'unit', unitId: scope.unitId } : { kind: 'level', levelId: scope.levelId }, info.course, seed.current);
  }, [info, scope]);

  const back = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/learn');
  }, [router]);

  const onFinish = useCallback(
    (summary: SessionSummary, _fin: FinishInfo) => {
      if (!plan || !info) return;
      const { score, passed } = scoreTestOut(plan, summary);
      const unlocked = passed ? plan.unitIds.map((id) => findUnit(info.course, id)?.title).filter((x): x is string => !!x) : [];
      if (!recorded.current) {
        recorded.current = true;
        recordTestOut(plan.scopeId, score, passed, plan.kind === 'level' ? plan.unitIds : undefined);
      }
      setPhase({ name: 'done', summary, passed, score, unlocked });
    },
    [plan, info, recordTestOut],
  );

  if (!info || !scope || !plan) {
    return (
      <Screen appBar={<AppBar title="Test" onBack={back} />}>
        <EmptyState icon="help" title={copy.testout.unknown} actionLabel={copy.notReady.back} onAction={back} />
      </Screen>
    );
  }

  if (phase.name === 'intro') {
    const gate = availability(plan.scopeId);
    const minutes = Math.ceil(gate.remainingMs / 60_000);
    return (
      <Screen
        appBar={<AppBar title={scope.title} subtitle="Skip ahead" onBack={back} />}
        footer={<Button label={copy.testout.start} fullWidth size="lg" disabled={!gate.allowed || plan.items.length === 0} onPress={() => setPhase({ name: 'quiz' })} />}
        gap={16}
      >
        <Text variant="body">{copy.testout.intro(plan.kind)}</Text>
        <Text variant="body" color="textMuted">
          {copy.testout.passMark(Math.round(plan.passMark * 100))}
        </Text>
        <Text variant="body" color="textMuted">{`${plan.items.length} questions`}</Text>
        {!gate.allowed ? <Banner tone="warning" message={copy.testout.cooldown(minutes)} /> : null}
        {plan.items.length === 0 ? <Banner tone="info" message={copy.testout.empty} /> : null}
      </Screen>
    );
  }

  if (phase.name === 'quiz') {
    return <LessonPlayer key={plan.scopeId} lesson={testOutQuiz(plan)} mode="quiz" onFinish={onFinish} onClose={back} />;
  }

  const { summary, passed, score, unlocked } = phase;
  const mistakes = mistakeIds(summary.entries)
    .map((id) => {
      const ex = plan.items.find((e) => e.id === id);
      return ex ? { id, ...describeExercise(ex) } : undefined;
    })
    .filter((m): m is { id: string; prompt: string; answer: string } => !!m);
  const cooldownMinutes = 10;
  return (
    <ResultsView
      title={scope.title}
      accuracy={score}
      stars={summary.stars}
      correct={summary.correct}
      total={summary.total}
      mistakes={mistakes}
      unlocked={unlocked}
      banner={passed ? { tone: 'success', title: copy.testout.score(toPercent(score)), message: copy.testout.passed } : { tone: 'warning', title: copy.testout.failedTitle, message: copy.testout.failed(cooldownMinutes) }}
      primary={{ label: copy.results.back, onPress: back }}
    />
  );
}
