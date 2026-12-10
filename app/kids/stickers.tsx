import React from 'react';
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { STICKERS } from '@/core';
import { useProgress } from '@/state/hooks';
import { Illustration } from '@/ui/illustrations';
import { useTheme } from '@/ui/theme';
import { BottomNav } from '@/ui/kids/BottomNav';
import { LockIcon } from '@/ui/kids/icons';
import { useKidsSpeech } from '@/ui/kids/useKidsSpeech';

/** Sticker book: earned stickers in colour, the rest as locked silhouettes. */
export default function KidsStickers() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { progress } = useProgress();
  const { say } = useKidsSpeech();
  const gap = t.spacing.md;
  const cols = width >= 520 ? 4 : 3;
  const cell = Math.floor((width - t.spacing.md * 2 - gap * (cols - 1)) / cols);
  const owned = STICKERS.filter((s) => progress.stickers.includes(s.id)).length;

  return (
    <View style={{ flex: 1, backgroundColor: '#ede9fe' }}>
      <View style={{ paddingTop: insets.top + 12, paddingHorizontal: t.spacing.md, paddingBottom: t.spacing.md, alignItems: 'center', gap: 4 }}>
        <Text accessibilityRole="header" style={{ fontFamily: t.fonts.headingBold, fontSize: t.text.display - 8, color: t.colors.secondary }}>
          My stickers
        </Text>
        <Text accessibilityLabel={`${owned} of ${STICKERS.length} stickers`} style={{ fontFamily: t.fonts.bodyBold, fontSize: t.text.title - 6, color: t.colors.inkMuted }}>
          {owned} / {STICKERS.length}
        </Text>
      </View>
      <ScrollView contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap, padding: t.spacing.md, paddingBottom: t.spacing.xl }}>
        {STICKERS.map((s) => {
          const has = progress.stickers.includes(s.id);
          return (
            <Pressable
              key={s.id}
              accessibilityRole="button"
              accessibilityLabel={has ? s.label : 'Locked sticker'}
              onPress={() => say(has ? s.label : 'Keep playing to get this sticker!')}
              style={{ width: cell, height: cell, borderRadius: cell / 2, borderWidth: 4, borderStyle: 'dashed', borderColor: has ? t.colors.secondary : '#c4b5fd', backgroundColor: has ? t.colors.surface : '#ddd6fe', alignItems: 'center', justifyContent: 'center' }}
            >
              {has ? (
                <Illustration id={s.imageId} size={cell * 0.72} />
              ) : (
                <>
                  {/* Silhouette: the real art tinted away behind a lock. */}
                  <View style={{ opacity: 0.12 }}>
                    <Illustration id={s.imageId} size={cell * 0.7} />
                  </View>
                  <View style={{ position: 'absolute' }}>
                    <LockIcon size={cell * 0.3} color="#8b5cf6" />
                  </View>
                </>
              )}
            </Pressable>
          );
        })}
      </ScrollView>
      <BottomNav active="stickers" />
    </View>
  );
}
