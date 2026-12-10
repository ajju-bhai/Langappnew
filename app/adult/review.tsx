import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import type { Grade, SrsCard } from '@/core';
import { useCourse, useSrs } from '@/state/hooks';
import { Button } from '@/ui/components';
import { useTheme } from '@/ui/theme';
import { SpeakButton } from '@/ui/adult/kit';
import { nextIntervalLabel } from '@/ui/adult/logic/path';

const GRADES: Array<{ grade: Grade; label: string }> = [
  { grade: 'again', label: 'Again' },
  { grade: 'hard', label: 'Hard' },
  { grade: 'good', label: 'Good' },
  { grade: 'easy', label: 'Easy' },
];

/** Context (meaning/example) for a word: first exercise that mentions it in the course. */
function useWordContext() {
  const info = useCourse();
  return useMemo(() => {
    const map: Record<string, { lesson: string; example?: string }> = {};
    if (!info) return map;
    for (const u of info.units) {
      for (const l of u.lessons) {
        for (const w of l.words ?? []) {
          if (map[w]) continue;
          let example: string | undefined;
          const needle = w.toLowerCase();
          for (const e of l.exercises) {
            if (e.type === 'cloze' && e.sentenceWithBlank.replace('___', e.answer).toLowerCase().includes(needle)) example = e.sentenceWithBlank.replace('___', e.answer);
            else if (e.type === 'translate_tiles' && e.answer.join(' ').toLowerCase().includes(needle)) example = e.answer.join(' ');
            else if (e.type === 'sound_discrimination' && e.audioText.toLowerCase().includes(needle)) example = e.audioText;
            if (example) break;
          }
          map[w] = { lesson: `${u.title} / ${l.title}`, example };
        }
      }
    }
    return map;
  }, [info]);
}

export default function Review() {
  const t = useTheme();
  const router = useRouter();
  const info = useCourse();
  const { cards, review, getDue } = useSrs();
  const [flipped, setFlipped] = useState(false);
  const now = Date.now();
  // Due queue is re-read each render so graded cards disappear; "again" cards return after 10 minutes.
  const due: SrsCard[] = getDue(Date.now());
  const card = due[0];
  const ctx = useWordContext();
  const locale = info?.ttsLocale ?? 'en-US';

  const header = (
    <View style={{ marginBottom: t.spacing.md }}>
      <Text accessibilityRole="header" style={{ fontFamily: t.fonts.heading, fontSize: t.text.display - 6, color: t.colors.ink }}>Review</Text>
      <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.body, color: t.colors.inkMuted }}>{`${due.length} ${due.length === 1 ? 'card' : 'cards'} due`}</Text>
    </View>
  );

  if (!card) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: t.colors.bg }} edges={['top']}>
        <ScrollView contentContainerStyle={{ padding: t.spacing.lg, flexGrow: 1 }}>
          {header}
          <View style={{ padding: t.spacing.lg, borderRadius: t.radius.lg, backgroundColor: t.colors.surface, borderWidth: 1, borderColor: t.colors.border, alignItems: 'center', gap: 10 }}>
            <Text style={{ fontFamily: t.fonts.heading, fontSize: t.text.title, color: t.colors.ink, textAlign: 'center' }}>{cards.length === 0 ? 'No cards yet' : 'All caught up'}</Text>
            <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.body, color: t.colors.inkMuted, textAlign: 'center' }}>
              {cards.length === 0 ? 'Finish a lesson and its words appear here for spaced review.' : 'Nothing is due right now. Come back later or learn something new.'}
            </Text>
            <Button label="Go to lessons" onPress={() => router.replace('/adult')} style={{ alignSelf: 'stretch', marginTop: 8 }} />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const c = ctx[card.id];
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.colors.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: t.spacing.lg, paddingBottom: t.spacing.xl }}>
        {header}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={flipped ? 'Flashcard, showing details. Tap to hide.' : `Flashcard: ${card.id}. Tap to reveal details.`}
          onPress={() => setFlipped(!flipped)}
          style={{ minHeight: 260, padding: t.spacing.lg, borderRadius: t.radius.lg, backgroundColor: flipped ? t.colors.deep : t.colors.surface, borderWidth: 1, borderColor: flipped ? t.colors.deep : t.colors.border, alignItems: 'center', justifyContent: 'center', gap: 14 }}
        >
          <Text style={{ fontFamily: t.fonts.heading, fontSize: t.text.display, color: flipped ? t.colors.onPrimary : t.colors.ink, textAlign: 'center' }}>{card.id}</Text>
          <SpeakButton text={card.id} language={locale} size={52} onDark={flipped} />
          {flipped ? (
            <View style={{ alignItems: 'center', gap: 6 }}>
              {c?.example ? <Text style={{ fontFamily: t.fonts.bodyMedium, fontSize: t.text.body + 1, color: t.colors.onPrimary, textAlign: 'center' }}>{`"${c.example}"`}</Text> : null}
              <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.caption + 1, color: '#ddd6fe', textAlign: 'center' }}>{c ? `From: ${c.lesson}` : 'Say it aloud and recall its meaning.'}</Text>
            </View>
          ) : (
            <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.caption + 1, color: t.colors.inkMuted }}>Tap the card to reveal</Text>
          )}
        </Pressable>

        {flipped ? (
          <View style={{ marginTop: t.spacing.lg }}>
            <Text style={{ fontFamily: t.fonts.bodyMedium, fontSize: t.text.caption + 1, color: t.colors.inkMuted, marginBottom: 8, textAlign: 'center' }}>How well did you remember?</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {GRADES.map(({ grade, label }) => (
                <Pressable
                  key={grade}
                  accessibilityRole="button"
                  accessibilityLabel={`${label}. Next review in ${nextIntervalLabel(card, grade, now)}`}
                  onPress={() => {
                    review(card.id, grade);
                    setFlipped(false);
                  }}
                  style={({ pressed }) => ({ flex: 1, minHeight: 64, alignItems: 'center', justifyContent: 'center', borderRadius: t.radius.md, backgroundColor: grade === 'again' ? '#fee2e2' : grade === 'hard' ? '#fef3c7' : grade === 'good' ? t.colors.bgAlt : '#dcfce7', opacity: pressed ? 0.8 : 1 })}
                >
                  <Text style={{ fontFamily: t.fonts.bodyBold, fontSize: t.text.body - 1, color: t.colors.ink }}>{label}</Text>
                  <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.caption - 1, color: t.colors.inkMuted }}>{nextIntervalLabel(card, grade, now)}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : (
          <Button label="Show answer" onPress={() => setFlipped(true)} style={{ marginTop: t.spacing.lg }} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
