import React, { useEffect } from 'react';
import { View } from 'react-native';
import { answer } from '@/core';
import type { GrammarNoteExercise } from '@/core';
import { Card, Text } from '@/components';
import { useTheme } from '@/design/theme';
import { parseMarkdown, type Inline, type MdBlock } from './logic/markdown';
import { copy } from './copy';
import { Caption } from './parts';
import type { ExerciseViewProps } from './types';

function Inlines({ parts, variant, color }: { parts: Inline[]; variant: 'body' | 'bodySm'; color?: 'text' | 'primaryText' | 'onPrimary' }) {
  const theme = useTheme();
  return (
    <>
      {parts.map((p, i) => (
        <Text key={i} variant={variant} color={color} style={{ fontFamily: p.bold ? theme.fonts.bodyBold : undefined, fontStyle: p.italic ? 'italic' : 'normal' }}>
          {p.text}
        </Text>
      ))}
    </>
  );
}

/** Renders the small markdown subset used by grammar notes (headings, bold/italic, bullets, tables). */
export function MarkdownView({ markdown }: { markdown: string }) {
  const theme = useTheme();
  const blocks: MdBlock[] = parseMarkdown(markdown);
  return (
    <View style={{ gap: theme.spacing.md }}>
      {blocks.map((b, i) => {
        switch (b.kind) {
          case 'heading':
            return (
              <Text key={i} variant="h3" color="primaryText" accessibilityRole="header">
                {b.inlines.map((p) => p.text).join('')}
              </Text>
            );
          case 'paragraph':
            return (
              <Text key={i}>
                <Inlines parts={b.inlines} variant="body" />
              </Text>
            );
          case 'bullets':
            return (
              <View key={i} style={{ gap: 6 }}>
                {b.items.map((it, j) => (
                  <View key={j} style={{ flexDirection: 'row', gap: 10 }}>
                    <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: theme.colors.primary, marginTop: 10 }} />
                    <Text style={{ flex: 1 }}>
                      <Inlines parts={it} variant="body" />
                    </Text>
                  </View>
                ))}
              </View>
            );
          case 'table':
            return (
              <View key={i} style={{ borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius.sm, overflow: 'hidden' }}>
                <View style={{ flexDirection: 'row', backgroundColor: theme.colors.primary }}>
                  {b.header.map((c, j) => (
                    <View key={j} style={{ flex: 1, padding: 8 }}>
                      <Text>
                        <Inlines parts={c.map((p) => ({ ...p, bold: true }))} variant="bodySm" color="onPrimary" />
                      </Text>
                    </View>
                  ))}
                </View>
                {b.rows.map((r, ri) => (
                  <View key={ri} style={{ flexDirection: 'row', borderTopWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.surface }}>
                    {r.map((c, ci) => (
                      <View key={ci} style={{ flex: 1, padding: 8 }}>
                        <Text>
                          <Inlines parts={c} variant="bodySm" />
                        </Text>
                      </View>
                    ))}
                  </View>
                ))}
              </View>
            );
        }
      })}
    </View>
  );
}

export function GrammarNoteView({ exercise, onAnswer }: ExerciseViewProps<GrammarNoteExercise>) {
  const theme = useTheme();
  useEffect(() => {
    onAnswer(answer.ack());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <View style={{ gap: 12 }}>
      <View>
        <Caption>{copy.prompts.grammar}</Caption>
        <Text variant="h1" accessibilityRole="header">
          {exercise.title}
        </Text>
      </View>
      <Card variant="outlined" tint={theme.isKids ? undefined : 'primary'} padding="lg">
        <MarkdownView markdown={exercise.markdown} />
      </Card>
    </View>
  );
}
