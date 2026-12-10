import React from 'react';
import { Text, View } from 'react-native';
import type { GrammarNoteExercise } from '../../../core';
import { useTheme } from '../../theme';
import { parseMarkdown, type Inline, type MdBlock } from '../logic/markdown';
import { Prompt } from './common';
import type { ExerciseProps } from './types';

function Inlines({ parts, size, color }: { parts: Inline[]; size: number; color?: string }) {
  const t = useTheme();
  return (
    <>
      {parts.map((p, i) => (
        <Text
          key={i}
          style={{
            fontFamily: p.bold ? t.fonts.bodyBold : t.fonts.body,
            fontStyle: p.italic ? 'italic' : 'normal',
            fontSize: size,
            color: color ?? t.colors.ink,
          }}
        >
          {p.text}
        </Text>
      ))}
    </>
  );
}

export function MarkdownView({ markdown }: { markdown: string }) {
  const t = useTheme();
  const blocks: MdBlock[] = parseMarkdown(markdown);
  const size = t.text.body;
  return (
    <View style={{ gap: t.spacing.md }}>
      {blocks.map((b, i) => {
        switch (b.kind) {
          case 'heading':
            return (
              <Text key={i} accessibilityRole="header" style={{ fontFamily: t.fonts.heading, fontSize: b.level <= 2 ? t.text.title - 2 : t.text.body + 2, color: t.colors.deep }}>
                {b.inlines.map((p) => p.text).join('')}
              </Text>
            );
          case 'paragraph':
            return (
              <Text key={i} style={{ lineHeight: size * 1.5 }}>
                <Inlines parts={b.inlines} size={size} />
              </Text>
            );
          case 'bullets':
            return (
              <View key={i} style={{ gap: 6 }}>
                {b.items.map((it, j) => (
                  <View key={j} style={{ flexDirection: 'row', gap: 10 }}>
                    <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: t.colors.primary, marginTop: size * 0.7 }} />
                    <Text style={{ flex: 1, lineHeight: size * 1.5 }}>
                      <Inlines parts={it} size={size} />
                    </Text>
                  </View>
                ))}
              </View>
            );
          case 'table':
            return (
              <View key={i} style={{ borderWidth: 1, borderColor: t.colors.border, borderRadius: t.radius.sm, overflow: 'hidden' }}>
                <View style={{ flexDirection: 'row', backgroundColor: t.colors.bgAlt }}>
                  {b.header.map((c, j) => (
                    <View key={j} style={{ flex: 1, padding: 8 }}>
                      <Text><Inlines parts={c.map((p) => ({ ...p, bold: true }))} size={size - 1} color={t.colors.deep} /></Text>
                    </View>
                  ))}
                </View>
                {b.rows.map((r, ri) => (
                  <View key={ri} style={{ flexDirection: 'row', borderTopWidth: 1, borderColor: t.colors.border, backgroundColor: t.colors.surface }}>
                    {r.map((c, ci) => (
                      <View key={ci} style={{ flex: 1, padding: 8 }}>
                        <Text><Inlines parts={c} size={size - 1} /></Text>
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

export function GrammarNote({ exercise }: ExerciseProps<GrammarNoteExercise>) {
  const t = useTheme();
  return (
    <View>
      <Prompt caption="Grammar">{exercise.title}</Prompt>
      <View style={{ padding: t.spacing.md, borderRadius: t.radius.lg, backgroundColor: t.colors.surface, borderWidth: 1, borderColor: t.colors.border }}>
        <MarkdownView markdown={exercise.markdown} />
      </View>
    </View>
  );
}
