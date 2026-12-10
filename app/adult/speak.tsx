import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useCoursePath } from '@/state/hooks';
import { useTheme } from '@/ui/theme';
import { IconBadge, RowCard } from '@/ui/adult/kit';
import { ChevronRight, LockIcon, SpeakIcon } from '@/ui/adult/icons';
import { conversationScenarios } from '@/ui/adult/logic/path';

export default function Speak() {
  const t = useTheme();
  const router = useRouter();
  const path = useCoursePath();
  const scenarios = path ? conversationScenarios(path.units) : [];
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.colors.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: t.spacing.lg }}>
        <Text accessibilityRole="header" style={{ fontFamily: t.fonts.heading, fontSize: t.text.display - 6, color: t.colors.ink }}>Speak</Text>
        <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.body, color: t.colors.inkMuted, marginBottom: t.spacing.md }}>Practise real conversations. Listen, then reply.</Text>
        <View style={{ padding: 12, borderRadius: t.radius.md, backgroundColor: t.colors.bgAlt, marginBottom: t.spacing.md }}>
          <Text style={{ fontFamily: t.fonts.bodyMedium, fontSize: t.text.caption + 1, color: t.colors.deep }}>Pronunciation scoring arrives in v2. For now you choose replies and can read them aloud.</Text>
        </View>
        {scenarios.length === 0 ? <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.body, color: t.colors.inkMuted }}>This course has no conversations yet.</Text> : null}
        {scenarios.map((s) => {
          const open = path?.unlockedFlags[s.unitIndex] ?? false;
          return (
            <RowCard
              key={`${s.lessonId}-${s.scenarioTitle}`}
              title={s.scenarioTitle}
              subtitle={`${s.unitTitle} / ${s.lessonTitle}${open ? '' : ' (locked)'}`}
              left={<IconBadge>{open ? <SpeakIcon size={22} color={t.colors.primary} /> : <LockIcon size={22} color={t.colors.inkMuted} />}</IconBadge>}
              right={open ? <ChevronRight size={20} color={t.colors.inkMuted} /> : undefined}
              disabled={!open}
              onPress={() => router.push(`/adult/lesson/${encodeURIComponent(s.lessonId)}`)}
            />
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
