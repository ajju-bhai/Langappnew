import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Linking, View } from 'react-native';
import { answer, scorePronunciation, type PronunciationResult, type ScoredWord } from '@/core';
import type { Answer, GradeResult } from '@/core';
import { AudioButton, Banner, Button, Card, MicButton, ProgressRing, Text } from '@/components';
import { Icon, type IconName } from '@/icons/Icon';
import { useTheme } from '@/design/theme';
import { useGradeContext, usePrefs, usePronunciation } from '@/state/hooks';
import { useHaptics } from '@/exercises/feedback';
import { copy } from '@/exercises/copy';
import { MAX_ATTEMPTS, effectiveRate, ladderAfter, usesSelfAssess } from '@/exercises/logic/speak';
import { missedSyllableText } from '@/exercises/logic/syllables';
import { PictureById } from '@/exercises/pictures';
import type { Variant } from '@/exercises/types';
import { useSpeechRecognizer } from './recognizer';
import { useTts } from './tts';

export interface SpeakPanelProps {
  target: string;
  /** What to show if different from `target`. */
  display?: string;
  ipa?: string;
  imageId?: string;
  acceptAlso?: string[];
  minScore?: number;
  /** Key for pronunciation stats (the exercise id). */
  itemKey: string;
  locale: string;
  variant: Variant;
  /** Play the model once on mount (when autoplay is on). */
  audioFirst?: boolean;
  locked: boolean;
  onAnswer: (a: Answer | null) => void;
  result?: GradeResult | null;
}

const STATUS_ICON: Record<ScoredWord['status'], IconName> = { ok: 'check-circle', close: 'bulb', missed: 'close-circle', extra: 'plus' };

function WordChip({ w, kids }: { w: ScoredWord; kids: boolean }) {
  const theme = useTheme();
  const { colors } = theme;
  // Kids never see red: a missed word is a "try again" hint in the warm colour.
  const status = kids && w.status === 'missed' ? 'close' : w.status;
  const bg = status === 'ok' ? colors.successContainer : status === 'close' ? colors.warningContainer : status === 'extra' ? colors.surfaceAlt : colors.dangerContainer;
  const fg = status === 'ok' ? colors.onSuccessContainer : status === 'close' ? colors.onWarningContainer : status === 'extra' ? colors.text : colors.onDangerContainer;
  const word = w.status === 'extra' ? (w.heard ?? '') : w.target;
  const label = w.status === 'ok' ? copy.speak.wordOk : w.status === 'close' ? copy.speak.wordClose : w.status === 'extra' ? copy.speak.wordExtra : copy.speak.wordMissed;
  return (
    <View accessible accessibilityLabel={`${word}, ${label}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: theme.radius.md, backgroundColor: bg }}>
      <Icon name={status === 'missed' ? 'close-circle' : STATUS_ICON[status]} size={kids ? 24 : 18} color={fg} />
      <Text variant={kids ? 'h3' : 'label'} color={fg} style={w.status === 'extra' ? { textDecorationLine: 'line-through' } : undefined}>
        {word}
      </Text>
    </View>
  );
}

/** Model audio, microphone, per-word feedback, retry ladder and self-assess fallback for speak_word / speak_sentence. */
export function SpeakPanel({ target, display, ipa, imageId, acceptAlso, minScore, itemKey, locale, variant, audioFirst, locked, onAnswer }: SpeakPanelProps) {
  const kids = variant === 'kids';
  const { prefs } = usePrefs();
  const ctx = useGradeContext();
  const h = useHaptics();
  const tts = useTts(locale);
  const rec = useSpeechRecognizer(locale);
  const { record } = usePronunciation();
  const [fails, setFails] = useState(0);
  const [last, setLast] = useState<PronunciationResult | null>(null);
  const [passed, setPassed] = useState(false);
  const [done, setDone] = useState<null | 'said' | 'skipped'>(null);
  const [heardNothing, setHeardNothing] = useState(false);
  const lastAlts = useRef<string[]>([]);
  const handled = useRef<unknown>(null);

  const selfMode = usesSelfAssess(prefs.speakingMode, rec.availability);
  const step = ladderAfter(fails);
  const slowRate = effectiveRate(prefs.speechRate, true);

  useEffect(() => {
    if (audioFirst && prefs.autoplay) tts.speak(target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFinal = useCallback(
    (alts: string[]) => {
      lastAlts.current = alts;
      setHeardNothing(alts.length === 0);
      const r = scorePronunciation(target, alts, { lang: ctx.lang, track: ctx.track, acceptAlso, minScore });
      setLast(r);
      if (alts.length > 0) record(itemKey, r.score, false);
      if (r.passed) {
        h.success();
        setPassed(true);
        onAnswer(answer.speech(alts));
        return;
      }
      h.warning();
      const n = fails + 1;
      setFails(n);
      onAnswer(null);
      if (ladderAfter(n).autoSlow) tts.speakSlow(target);
    },
    [target, ctx.lang, ctx.track, acceptAlso, minScore, record, itemKey, h, onAnswer, fails, tts],
  );

  useEffect(() => {
    const r = rec.result;
    if (!r || !r.isFinal || handled.current === r) return;
    handled.current = r;
    handleFinal(r.alternatives);
  }, [rec.result, handleFinal]);

  useEffect(() => {
    if (rec.error === 'no-speech' || rec.error === 'speech-timeout') {
      handled.current = rec.error + String(fails);
      handleFinal([]);
      rec.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rec.error]);

  const onMic = () => {
    if (locked || passed || done) return;
    if (rec.listening) {
      rec.stop();
      return;
    }
    h.tap();
    void rec.start(target);
  };

  const saidIt = () => {
    h.success();
    setDone('said');
    onAnswer(answer.speech([], true));
  };
  const skip = () => {
    setDone('skipped');
    onAnswer(answer.speech(lastAlts.current.length > 0 ? lastAlts.current : ['']));
  };

  const shown = display ?? target;
  const finished = locked || passed || done !== null;
  const ringTone = !last ? 'primary' : last.passed ? 'success' : kids ? 'warning' : 'danger';
  const pct = last ? Math.round(last.score * 100) : 0;
  // Syllable help: only after the 2nd failed attempt, only for words that were heard wrongly.
  const syllables = step.showSyllables && !selfMode && last && !heardNothing ? missedSyllableText(last.words) : '';
  const openSettings = () => {
    Linking.openSettings().catch(() => undefined);
  };

  return (
    <View style={{ gap: 20, alignItems: 'center' }}>
      <PictureById id={imageId} size={kids ? 128 : 88} label={shown} />
      <View style={{ alignItems: 'center', gap: 4 }}>
        <Text variant={kids ? 'display' : 'h1'} align="center" accessibilityRole="header">
          {shown}
        </Text>
        {ipa ? (
          <Text variant="body" color="textMuted">
            {`/${ipa.replace(/^\/|\/$/g, '')}/`}
          </Text>
        ) : null}
        {syllables ? (
          <Text variant={kids ? 'h2' : 'h3'} color="primaryText" accessibilityLabel={`${copy.speak.syllables}: ${syllables.replace(/·/g, ' ')}`}>
            {syllables}
          </Text>
        ) : null}
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'center', gap: 24 }}>
        <View style={{ alignItems: 'center', gap: 4 }}>
          <AudioButton text={target} lang={locale} rate={effectiveRate(prefs.speechRate)} size={kids ? 'lg' : 'md'} label="Play model" />
          <Text variant={kids ? 'body' : 'label'} color="textMuted">
            {copy.speak.listenBtn}
          </Text>
        </View>
        <View style={{ alignItems: 'center', gap: 4 }}>
          <AudioButton text={target} lang={locale} rate={slowRate} slow size={kids ? 'lg' : 'md'} variant="tonal" label={copy.speak.playSlow} />
          <Text variant={kids ? 'body' : 'label'} color="textMuted">
            {copy.speak.slowBtn}
          </Text>
        </View>
      </View>

      {selfMode ? (
        <View style={{ alignSelf: 'stretch', gap: 12 }}>
          {!kids && prefs.speakingMode !== 'self' ? (
            rec.availability === 'denied' ? (
              <Banner tone="warning" title={copy.speak.deniedTitle} message={copy.speak.deniedHelp} actionLabel={copy.speak.openSettings} onAction={openSettings} />
            ) : (
              <Banner tone="info" message={rec.availability === 'no-native' || rec.availability === 'unavailable' ? copy.speak.unavailableHelp : `${copy.speak.noMic} ${copy.speak.noMicHint}`} />
            )
          ) : null}
          <Text variant={kids ? 'h3' : 'body'} align="center" color="textMuted">
            {copy.speak.selfListen}
          </Text>
          <Button label={copy.speak.saidIt} icon="check" variant="primary" size={kids ? 'lg' : 'md'} fullWidth disabled={finished} onPress={saidIt} />
          <Button label={copy.speak.listenBtn} icon="volume" variant="ghost" fullWidth disabled={finished} onPress={() => tts.speak(target)} />
          {rec.availability === 'denied' && kids ? <Button label={copy.speak.openSettings} icon="settings" variant="ghost" fullWidth onPress={openSettings} /> : null}
        </View>
      ) : (
        <>
          <View style={{ alignItems: 'center', gap: 4 }}>
            <MicButton listening={rec.listening} disabled={finished || rec.availability === 'checking'} onPress={onMic} size={kids ? 88 : 80} label={rec.listening ? 'Stop listening' : 'Start speaking'} />
            {finished ? null : (
              <Text variant={kids ? 'h3' : 'title'} color={rec.listening ? 'danger' : 'primaryText'} align="center" accessibilityLiveRegion="polite">
                {rec.listening ? copy.speak.listeningNow : copy.speak.tapToSpeak}
              </Text>
            )}
          </View>

          {last ? (
            <Card variant="outlined" style={{ alignSelf: 'stretch', gap: 12 }} accessibilityLabel={copy.speak.scoreLabel(pct)}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
                <ProgressRing value={last.score} size={72} tone={ringTone} label={copy.speak.scoreLabel(pct)}>
                  <Text variant="statSm">{`${pct}`}</Text>
                </ProgressRing>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text variant={kids ? 'h3' : 'title'}>{last.passed ? (kids ? copy.speak.passedKids : copy.speak.passed) : heardNothing ? copy.speak.nothing : kids ? copy.speak.missKids : copy.speak.miss}</Text>
                  {!heardNothing && last.best ? (
                    <Text variant="bodySm" color="textMuted">
                      {copy.speak.heard(last.best)}
                    </Text>
                  ) : null}
                </View>
              </View>
              {last.words.length > 0 && !heardNothing ? (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {last.words.map((w, i) => (
                    <WordChip key={`${w.target}-${i}`} w={w} kids={kids} />
                  ))}
                </View>
              ) : null}
              {!last.passed && last.hint ? (
                <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
                  <Icon name="bulb" size={20} color="primaryText" />
                  <Text variant="bodySm" style={{ flex: 1 }}>
                    {last.hint}
                  </Text>
                </View>
              ) : null}
            </Card>
          ) : null}

          {!finished && fails > 0 && step.canRetry ? (
            <Text variant="caption" color="textMuted">
              {copy.speak.attempt(Math.min(fails + 1, MAX_ATTEMPTS), MAX_ATTEMPTS)}
            </Text>
          ) : null}

          {!finished && fails > 0 ? (
            <View style={{ alignSelf: 'stretch', gap: 8 }}>
              {step.canRetry ? <Button label={copy.speak.tryAgain} icon="mic" variant="secondary" fullWidth disabled={rec.listening} onPress={onMic} /> : null}
              <Button label={copy.speak.saidIt} icon="check" variant="primary" fullWidth onPress={saidIt} />
              {step.offerEscape ? <Button label={copy.speak.skip} icon="skip" variant="ghost" fullWidth onPress={skip} /> : null}
            </View>
          ) : null}
          {done !== null ? (
            <Text variant="bodySm" color="textMuted">
              {copy.speak.tapCheck}
            </Text>
          ) : null}
        </>
      )}
    </View>
  );
}
