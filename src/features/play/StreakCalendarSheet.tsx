import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, useWindowDimensions, type LayoutChangeEvent } from 'react-native';
import { Banner, BottomSheet, Button, HeroSurface, IconBadge, IconButton, Text } from '@/components';
import { useTheme } from '@/design/theme';
import { Icon, type IconName } from '@/icons/Icon';
import { MAX_FREEZES, type StreakStatus } from '@/core/engine/progress';
import type { CalendarCell } from '@/core/play/calendar';
import { useStreak } from '@/state/hooks';
import { CandyBubble } from '@/features/kids/parts';
import { playCopyFor, WEEKDAY_SHORT } from './copy';
import { CALENDAR_GAP, CALENDAR_MONTHS_BACK, calendarCellLabel, calendarCellSize, monthTitle, practisedInMonth } from './logic';

/** The ring that marks today: thicker than a played day's outline and in another colour (kids: candy berry). */
function useTodayRing() {
  const theme = useTheme();
  return theme.isKids ? { borderWidth: 4, borderColor: theme.candy.berry.edge } : { borderWidth: 3, borderColor: theme.colors.primary };
}

/** Colours of one day cell, from theme roles only. Kids use candy sun (played) and sky (shield). */
function useCellLook() {
  const theme = useTheme();
  const { colors } = theme;
  const sun = theme.candy.sun;
  const sky = theme.candy.sky;
  const todayRing = useTodayRing();
  return useCallback(
    (cell: CalendarCell) => {
      const ring = cell.isToday ? todayRing : null;
      switch (cell.state) {
        case 'practised':
          return theme.isKids
            ? { bg: sun.container, border: ring ?? { borderWidth: 2, borderColor: sun.edge }, icon: 'flame' as IconName, iconColor: colors.streak }
            : { bg: colors.warningContainer, border: ring, icon: 'flame' as IconName, iconColor: colors.streak };
        case 'frozen':
          return theme.isKids
            ? { bg: sky.container, border: ring ?? { borderWidth: 2, borderColor: sky.edge }, icon: 'shield' as IconName, iconColor: sky.onContainer }
            : { bg: colors.infoContainer, border: ring, icon: 'shield' as IconName, iconColor: colors.onInfoContainer };
        case 'pending_freeze':
          return {
            bg: theme.isKids ? sky.container : colors.infoContainer,
            border: { borderWidth: 2, borderStyle: 'dashed' as const, borderColor: theme.isKids ? sky.edge : colors.info },
            icon: 'shield' as IconName,
            iconColor: theme.isKids ? sky.onContainer : colors.onInfoContainer,
          };
        case 'today':
          return { bg: colors.surface, border: todayRing, ink: colors.text, bold: true };
        case 'missed':
          return { bg: 'transparent', border: null, ink: colors.textMuted };
        case 'future':
          return { bg: 'transparent', border: null, ink: colors.textSubtle };
        default:
          return { bg: 'transparent', border: null };
      }
    },
    [theme, colors, sun, sky, todayRing],
  );
}

/** A small swatch and word for the legend under the grid. */
function LegendItem({ bg, border, icon, iconColor, label }: { bg: string; border?: object | null; icon?: IconName; iconColor?: string; label: string }) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs }}>
      <View style={[{ width: 20, height: 20, borderRadius: theme.isKids ? 10 : theme.radius.xs, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }, border ?? null]}>
        {icon ? <Icon name={icon} size={13} color={iconColor} /> : null}
      </View>
      <Text variant="caption" color="textMuted">
        {label}
      </Text>
    </View>
  );
}

export interface StreakCalendarBodyProps {
  status: StreakStatus;
  weeks: CalendarCell[][];
  year: number;
  month0: number;
  /** Months back from this one (0 = this month). */
  offset: number;
  onOffset: (offset: number) => void;
}

/** The sheet's content: streak and freezes summary, a month of days (Monday first) with arrows, and a legend. */
export function StreakCalendarBody({ status, weeks, year, month0, offset, onOffset }: StreakCalendarBodyProps) {
  const theme = useTheme();
  const { colors } = theme;
  const kids = theme.isKids;
  const c = playCopyFor(kids);
  const look = useCellLook();
  const { width: winW } = useWindowDimensions();
  const [gridW, setGridW] = useState<number | null>(null);
  const cell = gridW ? Math.max(28, Math.floor((gridW - CALENDAR_GAP * 6) / 7)) : calendarCellSize(winW, theme.layout.gutter);
  const onGrid = (e: LayoutChangeEvent) => setGridW(e.nativeEvent.layout.width);
  const iconSize = Math.round(cell * 0.5);
  const count = practisedInMonth(weeks);
  const title = monthTitle(year, month0);
  const sky = theme.candy.sky;
  const todayRing = useTodayRing();

  // With no shields held, one dim shield stands beside "No shields" (not a row of empty ones).
  const shields = status.freezes > 0 ? Array.from({ length: MAX_FREEZES }, (_, i) => i < status.freezes) : [];
  return (
    <View style={{ gap: theme.spacing.base, paddingBottom: theme.spacing.md }}>
      {kids ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: theme.spacing.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm, flexGrow: 1, flexBasis: 150 }}>
            {kids ? (
              <CandyBubble candy={theme.candy.rose} size={52}>
                <Icon name="flame" size={30} color={status.days > 0 ? colors.streak : colors.textSubtle} />
              </CandyBubble>
            ) : (
              <IconBadge icon="flame" tone={status.days > 0 ? 'streak' : 'neutral'} size={48} />
            )}
            <View style={{ flex: 1 }}>
              <Text variant={kids ? 'h3' : 'title'}>{c.streakDays(status.days)}</Text>
              <Text variant="caption" color="textMuted">
                {c.best(status.best)}
              </Text>
            </View>
          </View>
          <View accessible accessibilityLabel={c.freezeOf(status.freezes, MAX_FREEZES)} style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs, flexShrink: 1 }}>
            {shields.length === 0 ? <Icon name="shield" size={kids ? 24 : 20} color={colors.textSubtle} /> : null}
            {shields.map((on, i) =>
              kids ? (
                <CandyBubble key={i} candy={sky} size={40} dim={!on}>
                  <Icon name="shield" size={22} color={on ? sky.onContainer : colors.textSubtle} />
                </CandyBubble>
              ) : (
                <View key={i} style={{ width: 32, height: 32, borderRadius: theme.radius.sm, backgroundColor: on ? colors.infoContainer : colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="shield" size={18} color={on ? colors.onInfoContainer : colors.textSubtle} />
                </View>
              ),
            )}
            <Text variant="label" color="textMuted" style={{ flexShrink: 1 }}>
              {status.freezes === 0 ? c.freezesNone : c.freezes(status.freezes)}
            </Text>
          </View>
        </View>
      ) : (
        <HeroSurface radius={theme.radius.lg} padding={theme.spacing.md} testID="streak-hero">
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: theme.spacing.md }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm, flexGrow: 1, flexBasis: 150 }}>
              <View style={{ width: 48, height: 48, borderRadius: theme.radius.md, backgroundColor: theme.hero.glass, borderWidth: 1, borderColor: theme.hero.glassBorder, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="flame" size={28} color={status.days > 0 ? colors.star : theme.hero.onMuted} />
              </View>
              <View style={{ flex: 1 }}>
                <Text variant="h3" color={theme.hero.on}>
                  {c.streakDays(status.days)}
                </Text>
                <Text variant="caption" color={theme.hero.onMuted}>
                  {c.best(status.best)}
                </Text>
              </View>
            </View>
            <View accessible accessibilityLabel={c.freezeOf(status.freezes, MAX_FREEZES)} style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs, flexShrink: 1 }}>
              {(shields.length === 0 ? [false] : shields).map((on, i) => (
                <View key={i} style={{ width: 32, height: 32, borderRadius: theme.radius.sm, backgroundColor: on ? theme.hero.glass : 'transparent', borderWidth: 1, borderColor: theme.hero.glassBorder, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="shield" size={18} color={on ? theme.hero.on : theme.hero.onMuted} />
                </View>
              ))}
              <Text variant="label" color={theme.hero.on} style={{ flexShrink: 1 }}>
                {status.freezes === 0 ? c.freezesNone : c.freezes(status.freezes)}
              </Text>
            </View>
          </View>
        </HeroSurface>
      )}

      {status.usingFreezes > 0 && !status.practisedToday ? <Banner tone="info" title={c.pendingTitle} message={c.pending(status.usingFreezes)} /> : null}

      <View style={{ gap: theme.spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs }}>
          <IconButton icon="chevron-left" label={c.prevMonth} disabled={offset >= CALENDAR_MONTHS_BACK} onPress={() => onOffset(Math.min(CALENDAR_MONTHS_BACK, offset + 1))} testID="streak-prev-month" />
          <View style={{ flex: 1 }}>
            <Text variant="h3" align="center" accessibilityRole="header" accessibilityLiveRegion="polite">
              {title}
            </Text>
            <Text variant="caption" color="textMuted" align="center">
              {c.monthCount(count)}
            </Text>
          </View>
          <IconButton icon="chevron" label={c.nextMonth} disabled={offset <= 0} onPress={() => onOffset(Math.max(0, offset - 1))} testID="streak-next-month" />
        </View>

        <View onLayout={onGrid} style={{ gap: CALENDAR_GAP }}>
          <View style={{ flexDirection: 'row', gap: CALENDAR_GAP }} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
            {WEEKDAY_SHORT.map((d, i) => (
              <Text key={i} variant="caption" color="textMuted" align="center" style={{ width: cell }}>
                {d}
              </Text>
            ))}
          </View>
          {weeks.map((week) => (
            <View key={week[0]!.day} style={{ flexDirection: 'row', gap: CALENDAR_GAP }}>
              {week.map((d) => {
                const l = look(d);
                const label = calendarCellLabel(d, kids);
                return (
                  <View
                    key={d.day}
                    accessible={label !== undefined}
                    accessibilityLabel={label}
                    importantForAccessibility={label === undefined ? 'no' : 'yes'}
                    testID={`streak-day-${d.date}-${d.state}`}
                    style={[
                      { width: cell, height: cell, borderRadius: kids ? cell / 2 : theme.radius.sm, backgroundColor: l.bg, alignItems: 'center', justifyContent: 'center' },
                      l.border ?? null,
                    ]}
                  >
                    {d.state === 'outside' ? null : 'icon' in l && l.icon ? (
                      <Icon name={l.icon} size={iconSize} color={l.iconColor} />
                    ) : (
                      <Text variant="caption" color={'ink' in l ? l.ink : undefined} style={'bold' in l && l.bold ? { fontWeight: '800' } : undefined} maxFontSizeMultiplier={1.3}>
                        {d.date}
                      </Text>
                    )}
                  </View>
                );
              })}
            </View>
          ))}
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: theme.spacing.base, rowGap: theme.spacing.xs }}>
          <LegendItem {...look({ day: 0, date: 1, state: 'practised', isToday: false })} label={c.legendPractised} />
          <LegendItem {...look({ day: 0, date: 1, state: 'frozen', isToday: false })} label={c.legendFrozen} />
          <LegendItem bg={colors.surface} border={{ ...todayRing, borderWidth: Math.min(3, todayRing.borderWidth) }} label={c.legendToday} />
        </View>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: theme.spacing.sm }}>
        <Icon name="shield" size={20} color={kids ? sky.onContainer : colors.info} />
        <Text variant="bodySm" color="textMuted" style={{ flex: 1 }}>
          {c.howToEarn(MAX_FREEZES)}
        </Text>
      </View>
    </View>
  );
}

/** The streak calendar in a bottom sheet, for the active learner. Starts on this month each time it opens. */
export function StreakCalendarSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const theme = useTheme();
  const c = playCopyFor(theme.isKids);
  const { status, calendar, month } = useStreak();
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    if (visible) setOffset(0);
  }, [visible]);
  const { year, month0 } = month(offset);
  const weeks = useMemo(() => (visible ? calendar(year, month0) : []), [visible, calendar, year, month0]);
  return (
    <BottomSheet visible={visible} onClose={onClose} title={c.calendarTitle} scroll testID="streak-calendar" footer={<Button label={c.close} fullWidth onPress={onClose} testID="streak-calendar-close" />}>
      {visible ? <StreakCalendarBody status={status} weeks={weeks} year={year} month0={month0} offset={offset} onOffset={setOffset} /> : null}
    </BottomSheet>
  );
}

/** `open()` shows the streak calendar; render `ui` once in the screen. */
export function useStreakCalendar(): { open: () => void; ui: React.ReactNode } {
  const [visible, setVisible] = useState(false);
  const open = useCallback(() => setVisible(true), []);
  const close = useCallback(() => setVisible(false), []);
  return { open, ui: <StreakCalendarSheet visible={visible} onClose={close} /> };
}
