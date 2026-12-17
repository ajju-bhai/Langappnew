import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { countWords, getGrader, taskFromExercise, type WritingReport } from '@/core';
import { AppBar, Banner, Button, Card, Chip, EmptyState, ProgressRing, Screen, Tabs, TextArea, Text } from '@/components';
import { Icon } from '@/icons/Icon';
import { useTheme } from '@/design/theme';
import { t } from '@/i18n/ui.en';
import { copy, genreLabel } from '@/exercises/copy';
import { countParagraphs, lengthState } from '@/exercises/logic/highlight';
import { useWritingDraft } from '@/state/hooks';
import { setLastReport } from './reportStore';
import { useWritingTask } from './useWritingTask';

type TabKey = 'plan' | 'write' | 'check';

const AUTOSAVE_MS = 2000;

/** Writing studio: Plan, Write and Check tabs with live counts and a 2 second autosave. */
export default function WritingStudioScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { exerciseId, from } = useLocalSearchParams<{ exerciseId: string; from?: string }>();
  const { exercise, lang } = useWritingTask(exerciseId);
  const rec = useWritingDraft(exerciseId ?? '');
  const [tab, setTab] = useState<TabKey>('plan');
  const [text, setText] = useState(rec.draft ?? '');
  const [report, setReport] = useState<WritingReport | null>(null);
  const [checking, setChecking] = useState(false);
  const [failed, setFailed] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const textRef = useRef(text);
  const dirty = useRef(false);
  const touched = useRef(false);
  const { saveDraft } = rec;

  // The stored draft may arrive after the first render (hydration).
  useEffect(() => {
    if (!touched.current && rec.draft && text === '') {
      setText(rec.draft);
      textRef.current = rec.draft;
    }
  }, [rec.draft, text]);

  useEffect(() => {
    const flush = () => {
      if (!dirty.current) return;
      dirty.current = false;
      saveDraft(textRef.current);
      setSavedAt(Date.now());
    };
    const id = setInterval(flush, AUTOSAVE_MS);
    return () => {
      clearInterval(id);
      if (dirty.current) saveDraft(textRef.current);
    };
  }, [saveDraft]);

  const change = useCallback((v: string) => {
    touched.current = true;
    textRef.current = v;
    dirty.current = true;
    setText(v);
    setReport(null);
  }, []);

  const words = useMemo(() => countWords(text), [text]);
  const paragraphs = useMemo(() => countParagraphs(text), [text]);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  if (!exercise) {
    return (
      <Screen appBar={<AppBar title={copy.prompts.writing} onBack={goBack} />}>
        <EmptyState icon="essay" title={copy.notReady.title} message={copy.notReady.body} actionLabel={copy.notReady.back} onAction={goBack} />
      </Screen>
    );
  }

  const essay = exercise.type === 'essay';
  const state = lengthState(words, exercise.minWords, exercise.maxWords);
  const counterText = t('writing.wordsRange', { n: words, min: exercise.minWords, max: exercise.maxWords });

  const runCheck = async () => {
    dirty.current = false;
    saveDraft(text);
    setChecking(true);
    setFailed(false);
    try {
      const r = await getGrader().grade(taskFromExercise(exercise, lang), text);
      setReport(r);
      setLastReport({ exerciseId: exercise.id, text, report: r });
    } catch {
      setFailed(true);
    } finally {
      setChecking(false);
    }
  };

  const starters = exercise.type === 'guided_writing' ? exercise.starters : [];
  const outline = essay ? Array.from({ length: Math.max(1, exercise.paragraphs[1]) }, (_, i) => (i === 0 ? 'Introduce your topic and your main idea.' : i === exercise.paragraphs[1] - 1 && exercise.paragraphs[1] > 1 ? 'Finish with a conclusion.' : `Point ${i}: say it, then give a reason or example.`)) : [];
  const tips = essay ? exercise.planTips : [];

  const insertStarter = (s: string) => {
    change(text.trim() === '' ? `${s} ` : `${text.trimEnd()}\n${s} `);
    setTab('write');
  };

  return (
    <Screen
      appBar={<AppBar title={essay ? genreLabel(exercise.genre) : copy.prompts.writing} onBack={goBack} />}
      gap={theme.spacing.base}
    >
      <Text variant="h3">{exercise.prompt}</Text>
      <Tabs
        items={[
          { key: 'plan', label: 'Plan', icon: 'list', skill: 'vocabulary' },
          { key: 'write', label: 'Write', icon: 'pencil', skill: 'writing' },
          { key: 'check', label: 'Check', icon: 'check-circle', skill: 'reading' },
        ]}
        value={tab}
        onChange={(k) => setTab(k as TabKey)}
      />

      {tab === 'plan' ? (
        <View style={{ gap: theme.spacing.base }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Chip variant="status" icon="pencil" label={copy.writing.range(exercise.minWords, exercise.maxWords)} />
            {essay ? <Chip variant="status" icon="list" label={copy.writing.paragraphs(exercise.paragraphs[0], exercise.paragraphs[1])} /> : null}
          </View>
          {tips.length > 0 ? (
            <Card variant="filled" tint="phonics" style={{ gap: 8 }}>
              <Text variant="overline" color={theme.skills.phonics.fg}>
                Tips
              </Text>
              {tips.map((tip, i) => (
                <View key={i} style={{ flexDirection: 'row', gap: 8 }}>
                  <Icon name="bulb" size={18} color={theme.skills.phonics.fg} />
                  <Text variant="bodySm" style={{ flex: 1 }}>
                    {tip}
                  </Text>
                </View>
              ))}
            </Card>
          ) : null}
          {outline.length > 0 ? (
            <Card variant="outlined" tint="vocabulary" style={{ gap: 8 }}>
              <Text variant="overline" color={theme.skills.vocabulary.fg}>
                Outline
              </Text>
              {outline.map((o, i) => (
                <Text key={i} variant="bodySm">{`${i + 1}. ${o}`}</Text>
              ))}
            </Card>
          ) : null}
          {starters.length > 0 ? (
            <View style={{ gap: 8 }}>
              <Text variant="overline" color="textMuted">
                Sentence starters
              </Text>
              {starters.map((s) => (
                <Button key={s} label={s} variant="secondary" icon="plus" fullWidth onPress={() => insertStarter(s)} />
              ))}
            </View>
          ) : null}
          {exercise.type === 'guided_writing' && exercise.targetWords && exercise.targetWords.length > 0 ? (
            <View style={{ gap: 8 }}>
              <Text variant="overline" color="textMuted">
                Try to use these words
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {exercise.targetWords.map((w) => (
                  <Chip key={w} variant="status" tone="primary" label={w} />
                ))}
              </View>
            </View>
          ) : null}
          {essay && exercise.targetVocab && exercise.targetVocab.length > 0 ? (
            <View style={{ gap: 8 }}>
              <Text variant="overline" color="textMuted">
                Try to use these words
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {exercise.targetVocab.map((w) => (
                  <Chip key={w} variant="status" tone="primary" label={w} />
                ))}
              </View>
            </View>
          ) : null}
          <Button label="Start writing" icon="pencil" fullWidth onPress={() => setTab('write')} />
        </View>
      ) : null}

      {tab === 'write' ? (
        <View style={{ gap: theme.spacing.md }}>
          <TextArea
            label={t('writing.title')}
            placeholder={t('writing.placeholder')}
            value={text}
            onChangeText={change}
            minLines={10}
            autoCapitalize="sentences"
            autoCorrect
            counter={{ text: counterText, warn: state === 'over' }}
          />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <Chip variant="status" tone={state === 'ok' ? 'success' : state === 'over' ? 'warning' : 'neutral'} icon={state === 'ok' ? 'check-circle' : 'pencil'} label={t('writing.words', { n: words })} />
            <Chip variant="status" icon="list" label={`${paragraphs} ${paragraphs === 1 ? 'paragraph' : 'paragraphs'}`} />
            {savedAt ? <Chip variant="status" icon="check" label={t('writing.draftSaved')} /> : null}
          </View>
          <Button label="Check my writing" icon="check-circle" fullWidth disabled={words === 0} onPress={() => setTab('check')} />
        </View>
      ) : null}

      {tab === 'check' ? (
        <View style={{ gap: theme.spacing.base }}>
          {words === 0 ? (
            <Banner tone="info" message="Write something first, then come back to check it." />
          ) : (
            <Button label={report ? 'Check again' : 'Check my writing'} icon="check-circle" variant={report ? 'tonal' : 'primary'} fullWidth loading={checking} onPress={runCheck} />
          )}
          {checking ? <Text variant="body" color="textMuted">{t('writing.grading')}</Text> : null}
          {failed ? <Banner tone="danger" message={t('writing.gradingFailed')} /> : null}
          {report ? (
            <Card variant="outlined" tint="grammar" style={{ gap: theme.spacing.base }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.base }}>
                <ProgressRing trackColor={theme.colors.surface} value={report.score / 100} size={88} tone={report.score >= 60 ? 'success' : 'warning'} label={t('writing.feedback.score', { score: report.score })}>
                  <Text variant="stat">{`${report.score}`}</Text>
                </ProgressRing>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text variant="h3">{report.band}</Text>
                  <Text variant="bodySm" color="textMuted">
                    {report.issues.length === 0 ? t('writing.feedback.good') : `${report.issues.length} ${report.issues.length === 1 ? 'thing' : 'things'} to look at`}
                  </Text>
                </View>
              </View>
              {report.issues.slice(0, 3).map((is, i) => (
                <View key={i} style={{ flexDirection: 'row', gap: 8 }}>
                  <Icon name={is.severity === 'error' ? 'close-circle' : is.severity === 'warn' ? 'warning' : 'bulb'} size={18} color={theme.skills.grammar.fg} />
                  <Text variant="bodySm" style={{ flex: 1 }}>
                    {is.message}
                  </Text>
                </View>
              ))}
              <Button
                label="See the full report"
                icon="forward"
                fullWidth
                onPress={() => router.push({ pathname: '/write/report', params: { exerciseId: exercise.id, from: from ?? '' } })}
              />
            </Card>
          ) : null}
        </View>
      ) : null}
    </Screen>
  );
}
