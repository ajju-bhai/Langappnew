import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/ui/theme';
import { BookIcon, GrownUpIcon, MapIcon } from './icons';

export type KidsTab = 'map' | 'stickers' | 'grownups';

const TABS: { id: KidsTab; label: string; href: string; Icon: typeof MapIcon }[] = [
  { id: 'map', label: 'Map', href: '/kids', Icon: MapIcon },
  { id: 'stickers', label: 'Stickers', href: '/kids/stickers', Icon: BookIcon },
  { id: 'grownups', label: 'Grown-ups', href: '/kids/parent', Icon: GrownUpIcon },
];

/** Bottom navigation for the kids area: Map, Sticker book, Grown-ups (parent gate). */
export function BottomNav({ active }: { active: KidsTab }) {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: t.colors.surface,
        borderTopWidth: 3,
        borderColor: t.colors.border,
        paddingBottom: insets.bottom,
        paddingTop: 6,
        paddingHorizontal: 8,
      }}
    >
      {TABS.map(({ id, label, href, Icon }) => {
        const on = id === active;
        return (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityState={{ selected: on }}
            onPress={() => {
              if (!on) router.replace(href);
            }}
            style={{ flex: 1, minHeight: t.minTouch, alignItems: 'center', justifyContent: 'center', borderRadius: t.radius.md, backgroundColor: on ? '#ffedd5' : 'transparent', marginHorizontal: 4 }}
          >
            <Icon size={30} color={on ? t.colors.primaryShadow : t.colors.inkMuted} />
            <Text style={{ fontFamily: t.fonts.bodyBold, fontSize: 14, color: on ? t.colors.primaryShadow : t.colors.inkMuted }}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
