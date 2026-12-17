import React, { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { ThemeProvider, useTheme } from '@/design/theme';
import type { Scheme, Track } from '@/design/tokens';
import {
  AppBar,
  AudioButton,
  Avatar,
  Badge,
  Banner,
  BottomSheet,
  Button,
  Card,
  Chip,
  Dialog,
  EmptyState,
  FeedbackSheet,
  IconButton,
  LessonRow,
  LevelHeader,
  ListItem,
  MicButton,
  Picture,
  ProgressBar,
  ProgressRing,
  Screen,
  SectionHeader,
  SegmentedControl,
  Skeleton,
  StatTile,
  StreakFlame,
  SwitchRow,
  Tabs,
  Text,
  TextArea,
  TextField,
  ToastProvider,
  useToast,
  type FeedbackKind,
} from '@/components';
import { Icon, ICONS, type IconName } from '@/icons/Icon';
import type { PictureTint } from '@/design/tokens';
import { emptyProgress, localDay, streakStatus, type Progress } from '@/core/engine/progress';
import { streakCalendar } from '@/core/play/calendar';
import type { QuestRow } from '@/core/play/quests';
import { StreakCalendarBody } from '@/features/play/StreakCalendarSheet';
import { QuestsView } from '@/features/play/QuestsCard';
import { ChestButton, ChestRewardSheet } from '@/features/play/ChestButton';
import { startSpeed, tapSpeed, type SpeedPair, type SpeedSide } from '@/core/play/speed';
import { SpeedBoard } from '@/features/play/SpeedBoard';
import { ToolGrid } from '@/features/play/PracticeTools';
import { practiceTools } from '@/features/play/logic';
import { familyLeague, leagueWinners, type LeagueEntry } from '@/core/play/league';
import { LeagueBoardView } from '@/features/play/LeagueScreen';
import { LeagueCardView } from '@/features/play/LeagueCard';

/** Dev-only component gallery. Open /dev/gallery in a development build. Renders nothing in release builds. */
export default function GalleryRoute() {
  if (!__DEV__) return null;
  return <GalleryHost />;
}

function GalleryHost() {
  const [track, setTrack] = useState<Track>('adult');
  const [scheme, setScheme] = useState<Scheme>('light');
  const [scale, setScale] = useState<'1' | '1.15' | '1.3'>('1');
  return (
    <ThemeProvider track={track} scheme={scheme} textScale={Number(scale)}>
      <ToastProvider>
        <GalleryBody track={track} setTrack={setTrack} scheme={scheme} setScheme={setScheme} scale={scale} setScale={setScale} />
      </ToastProvider>
    </ThemeProvider>
  );
}

interface BodyProps {
  track: Track;
  setTrack: (t: Track) => void;
  scheme: Scheme;
  setScheme: (s: Scheme) => void;
  scale: '1' | '1.15' | '1.3';
  setScale: (s: '1' | '1.15' | '1.3') => void;
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <View style={{ marginTop: theme.spacing.xl, gap: theme.spacing.md }}>
      <SectionHeader title={title} overline />
      {children}
    </View>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  const theme = useTheme();
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.md, alignItems: 'center' }}>{children}</View>;
}

const TINTS: PictureTint[] = ['violet', 'teal', 'sun', 'sky', 'grass', 'berry', 'rose', 'amber'];
const EMOJI = ['\u{1F34E}', '\u{1F431}', '\u{1F436}', '\u{1F41F}', '\u{1F98A}', '\u{1F43B}', '\u{1F33F}', '\u{2600}\u{FE0F}'];

/** Sample data for the play pieces: a 6-day streak with one frozen day, one freeze held. */
function samplePlay(): { progress: Progress; now: number } {
  const now = Date.now();
  const today = localDay(now, 0);
  const activity: Progress['activity'] = {};
  for (const d of [1, 2, 4, 5, 6]) activity[String(today - d)] = { xp: 20, lessons: 1, minutes: 6 };
  return { progress: { ...emptyProgress(), streak: { count: 6, lastDayUTC: today - 1 }, freezes: 1, frozenDays: [today - 3], bestStreak: 9, activity }, now };
}

const SAMPLE_QUESTS: QuestRow[] = [
  { kind: 'lessons', target: 2, value: 2, done: true },
  { kind: 'spell', target: 5, value: 3, done: false },
  { kind: 'perfect', target: 1, value: 0, done: false },
];

const SAMPLE_PAIRS: SpeedPair[] = [
  { word: 'la pomme', match: 'apple', kind: 'text' },
  { word: 'le fromage', match: 'cheese', kind: 'text' },
  { word: "l'orange", match: 'orange (the fruit)', kind: 'text' },
  { word: 'le pain', match: 'bread', kind: 'text' },
  { word: 'la fraise', match: 'strawberry', kind: 'text' },
  { word: 'le gâteau', match: 'cake, a sweet baked dessert', kind: 'text' },
  { word: 'le lait', match: 'milk', kind: 'text' },
  { word: 'le riz', match: 'rice', kind: 'text' },
];
const SAMPLE_PICTURES = ['apple', 'cheese', 'orange', 'bread', 'strawberry', 'cake', 'milk', 'rice'];

/** Quick match board (one tile picked) and the Practice tools grid with a locked speed round. */
function MatchBlock() {
  const theme = useTheme();
  const kids = theme.isKids;
  const deck = React.useMemo<SpeedPair[]>(() => (kids ? SAMPLE_PAIRS.map((p, i) => ({ word: p.word, match: SAMPLE_PICTURES[i]!, kind: 'picture' as const })) : SAMPLE_PAIRS), [kids]);
  const [game, setGame] = useState(() => startSpeed(deck, { boardSize: kids ? 4 : 5, durationMs: 60_000, seed: 3, now: 0 }));
  React.useEffect(() => setGame(startSpeed(deck, { boardSize: kids ? 4 : 5, durationMs: 60_000, seed: 3, now: 0 })), [deck, kids]);
  const tiles = practiceTools({ spelling: { due: 2, known: 18, total: 40 }, speed: { ready: false, need: 3, best: 0 }, words: { count: 26, weak: 4 }, mistakes: 7 });
  return (
    <>
      {!kids ? (
        <Block title="Practice tools">
          <ToolGrid tiles={tiles} onPress={() => undefined} />
        </Block>
      ) : null}
      <Block title={kids ? 'Quick match board' : 'Speed round board'}>
        <View style={{ height: kids ? 380 : 360 }}>
          <SpeedBoard state={game} onTap={(side: SpeedSide, slot: number) => setGame((g) => tapSpeed(g, side, slot, 1))} />
        </View>
      </Block>
    </>
  );
}

function PlayBlock() {
  const theme = useTheme();
  const [offset, setOffset] = useState(0);
  const [opened, setOpened] = useState(false);
  const { progress, now } = React.useMemo(samplePlay, []);
  const d = new Date(now);
  const m = d.getUTCFullYear() * 12 + d.getUTCMonth() - offset;
  const year = Math.floor(m / 12);
  const month0 = m % 12;
  const kids = theme.isKids;
  return (
    <>
      <Block title="Streak calendar">
        <StreakCalendarBody status={streakStatus(progress, now, 0)} weeks={streakCalendar(progress, year, month0, now, 0)} year={year} month0={month0} offset={offset} onOffset={setOffset} />
      </Block>
      <Block title="Daily quests and chest">
        <QuestsView rows={SAMPLE_QUESTS} doneCount={1} chest="locked" reward={{ freeze: true, bonusXp: 0, ...(kids ? { stickerId: 'sticker-sun' } : {}) }} onOpenChest={() => undefined} />
        <ChestButton state="ready" reward={{ freeze: false, bonusXp: 20 }} onOpen={() => setOpened(true)} />
        <ChestButton state="claimed" reward={{ freeze: false, bonusXp: 20 }} onOpen={() => undefined} />
        <ChestRewardSheet reward={opened ? { freeze: true, bonusXp: 0, ...(kids ? { stickerId: 'sticker-sun' } : {}) } : null} onClose={() => setOpened(false)} />
      </Block>
    </>
  );
}

/** A family of four with a long name: this week, last week and one learner on their own. */
function sampleLeague(): { entries: LeagueEntry[]; now: number } {
  const now = Date.now();
  const today = localDay(now, 0);
  const days = (xps: number[]): Progress => {
    const activity: Progress['activity'] = {};
    xps.forEach((xp, i) => {
      if (xp > 0) activity[String(today - i)] = { xp, lessons: 1, minutes: 6 };
    });
    return { ...emptyProgress(), activity };
  };
  const p = (id: string, name: string, track: Track, avatar: string, xps: number[]): LeagueEntry => ({ profile: { id, name, track, avatar }, progress: days(xps) });
  return {
    now,
    entries: [
      p('g-1', 'Ajaai', 'adult', 'initial', [40, 60, 0, 30, 0, 0, 0, 120, 80]),
      p('g-2', 'Meenakshi Sundaram Ramaswamy', 'teen', 'initial', [80, 0, 50, 0, 0, 0, 0, 30]),
      p('g-3', 'Chinnu', 'kids', '\u{1F431}', [10, 10, 10, 0, 0, 0, 0, 10, 10]),
      p('g-4', 'Minnu', 'kids', '\u{1F98A}', [0, 0, 0, 0, 0, 0, 0, 20]),
    ],
  };
}

/** Family league card and page, the "add a family member" card, and the opted-out banner. */
function LeagueBlock() {
  const { entries, now } = React.useMemo(sampleLeague, []);
  const board = familyLeague(entries, now, 0, 'g-1');
  const last = leagueWinners(familyLeague(entries, now, 0, 'g-1', 1));
  const alone = familyLeague(entries.slice(0, 1), now, 0, 'g-1');
  return (
    <>
      <Block title="Family league card">
        <LeagueCardView board={board} lastWeekWinners={last} players={entries.length} takingPart onSeeAll={() => undefined} onAddMember={() => undefined} />
        <LeagueCardView board={alone} lastWeekWinners={[]} players={1} takingPart onSeeAll={() => undefined} onAddMember={() => undefined} />
      </Block>
      <Block title="Family league page">
        <LeagueBoardView board={board} lastWeekWinners={last} weeksWon={2} players={entries.length} takingPart onAddMember={() => undefined} />
        <LeagueBoardView board={familyLeague(entries.slice(1), now, 0, 'g-1')} lastWeekWinners={[]} weeksWon={0} players={3} takingPart={false} onJoin={() => undefined} onAddMember={() => undefined} />
      </Block>
    </>
  );
}

function GalleryBody({ track, setTrack, scheme, setScheme, scale, setScale }: BodyProps) {
  const theme = useTheme();
  const router = useRouter();
  const toast = useToast();
  const [tab, setTab] = useState('a');
  const [seg, setSeg] = useState('b1');
  const [chip, setChip] = useState(true);
  const [sw, setSw] = useState(true);
  const [text, setText] = useState('');
  const [essay, setEssay] = useState('');
  const [sheet, setSheet] = useState(false);
  const [dialog, setDialog] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackKind | null>(null);
  const [listening, setListening] = useState(false);

  return (
    <View style={{ flex: 1 }}>
    <Screen
      gap={0}
      appBar={(scrollY) => <AppBar variant="large" title="Component gallery" subtitle={`${track} / ${scheme} / x${scale}`} scrollY={scrollY} onBack={() => (router.canGoBack() ? router.back() : undefined)} actions={<IconButton icon={scheme === 'dark' ? 'sun' : 'moon'} label="Toggle colour scheme" onPress={() => setScheme(scheme === 'dark' ? 'light' : 'dark')} />} />}
    >
      <Block title="Theme controls">
        <SegmentedControl label="Track" value={track} onChange={setTrack} options={[{ value: 'adult', label: 'Adult' }, { value: 'teen', label: 'Teen' }, { value: 'kids', label: 'Kids' }]} />
        <SegmentedControl label="Text size" value={scale} onChange={setScale} options={[{ value: '1', label: '100%' }, { value: '1.15', label: '115%' }, { value: '1.3', label: '130%' }]} />
      </Block>

      <Block title="Typography">
        {(['display', 'h1', 'h2', 'h3', 'title', 'body', 'bodySm', 'label', 'caption', 'overline', 'statLg', 'stat', 'statSm'] as const).map((r) => (
          <Text key={r} variant={r}>
            {r === 'statLg' || r === 'stat' || r === 'statSm' ? '1,284 XP' : `${r} - The quick brown fox`}
          </Text>
        ))}
      </Block>

      <Block title="Buttons">
        <Row>
          {(['primary', 'secondary', 'tonal', 'ghost', 'danger'] as const).map((v) => (
            <Button key={v} label={v} variant={v} onPress={() => toast.show({ message: `${v} pressed`, tone: 'success' })} />
          ))}
        </Row>
        <Row>
          <Button label="Small" size="sm" />
          <Button label="Medium" size="md" icon="play" />
          <Button label="Large" size="lg" iconRight="forward" />
          <Button label="Loading" loading />
          <Button label="Disabled" disabled />
        </Row>
        <Button label="Full width" fullWidth />
        <Row>
          <IconButton icon="settings" label="Settings" />
          <IconButton icon="star" label="Star" variant="filled" />
          <IconButton icon="heart" label="Like" variant="tonal" />
          <IconButton icon="share" label="Share" variant="outlined" />
          <IconButton icon="bell" label="Alerts" selected />
          <IconButton icon="trash" label="Delete" disabled />
        </Row>
      </Block>

      <Block title="Icons">
        <Row>
          {(Object.keys(ICONS) as IconName[]).map((n) => (
            <View key={n} style={{ width: 28, alignItems: 'center' }}>
              <Icon name={n} size={24} color="primaryText" />
            </View>
          ))}
        </Row>
      </Block>

      <Block title="Chips, badges, avatars">
        <Row>
          <Chip label="Filter" selected={chip} onPress={() => setChip(!chip)} />
          <Chip label="Assist" variant="assist" icon="sparkles" onPress={() => toast.show('Assist chip')} />
          <Chip label="Tested out" variant="status" tone="success" />
          <Chip label="Coming soon" variant="status" />
          <Chip label="Due" variant="status" tone="warning" />
          <Chip label="Error" variant="status" tone="danger" />
        </Row>
        <Row>
          <Badge count={3} />
          <Badge count={120} />
          <Badge label="New" tone="primary" />
          <Badge dot />
          <Avatar name="Asha Rao" />
          <Avatar emoji={EMOJI[1]} tint="sun" size={56} />
        </Row>
      </Block>

      <Block title="Cards and list items">
        <Card variant="outlined">
          <Text variant="title">Outlined card</Text>
          <Text variant="bodySm" color="textMuted">Border, no shadow.</Text>
        </Card>
        <Card variant="elevated">
          <Text variant="title">Elevated card</Text>
          <Text variant="bodySm" color="textMuted">Subtle shadow (e2).</Text>
        </Card>
        <Card variant="filled" tone="primary" onPress={() => toast.show('Card pressed')}>
          <Text variant="title">Pressable filled card</Text>
          <Text variant="bodySm" color="textMuted">Tap me</Text>
        </Card>
        <Card padding="none">
          <ListItem title="Profile" subtitle="Name, level, goal" leadingIcon="user" onPress={() => undefined} divider />
          <ListItem title="Reminders" leadingIcon="bell" trailing={<Badge count={2} />} onPress={() => undefined} divider />
          <ListItem title="Selected row" leadingIcon="check-circle" selected />
        </Card>
      </Block>

      <Block title="Progress">
        <ProgressBar value={0.65} label="Unit progress" />
        <ProgressBar value={0.3} tone="success" />
        <ProgressBar value={0.9} tone="warning" />
        <Row>
          <ProgressRing value={0.72} label="Daily goal">
            <Text variant="stat">72%</Text>
          </ProgressRing>
          <ProgressRing value={0.4} size={64} tone="success" />
          <StreakFlame days={12} />
          <StreakFlame days={0} lit={false} size="sm" />
        </Row>
        <Row>
          <StatTile label="Words learned" value={248} icon="vocabulary" />
          <StatTile label="Minutes today" value={18} unit="min" icon="clock" tone="info" />
        </Row>
      </Block>

      <Block title="Tabs and segmented control">
        <Tabs value={tab} onChange={setTab} items={[{ key: 'a', label: 'Plan' }, { key: 'b', label: 'Write', icon: 'pencil' }, { key: 'c', label: 'Check', badge: 2 }]} />
        <SegmentedControl value={seg} onChange={setSeg} label="Level" options={[{ value: 'a2', label: 'A2' }, { value: 'b1', label: 'B1' }, { value: 'b2', label: 'B2' }]} />
      </Block>

      <Block title="Course rows">
        <LevelHeader code="B1" title="Confident" description="Everyday English, work and travel." progress={0.35} canDo={['Describe experiences and plans', 'Write a formal email']} onSkip={() => toast.show('Skip level')} />
        <LevelHeader code="C1" title="Advanced" comingSoon />
        <LessonRow title="Present perfect: have + past participle" skillIcon="grammar" minutes={8} state="done" score={0.92} />
        <LessonRow title="For and since" skillIcon="grammar" minutes={6} state="current" />
        <LessonRow title="Speaking: your week" skillIcon="speaking" minutes={5} state="available" />
        <LessonRow title="Past perfect" skillIcon="grammar" minutes={7} state="soft_locked" />
        <LessonRow title="Passive voice" skillIcon="grammar" minutes={7} state="locked" />
      </Block>

      <Block title="Picture, audio, mic">
        <Row>
          {TINTS.map((t, i) => (
            <Picture key={t} source={{ kind: 'emoji', glyph: EMOJI[i % EMOJI.length] as string, tint: t }} size={64} label={t} />
          ))}
          <Picture source={{ kind: 'svg', svgId: 'missing' }} size={64} />
        </Row>
        <Row>
          <AudioButton text="Hello, welcome to WordTrail" />
          <AudioButton text="Hello, welcome to WordTrail" slow label="Play slowly" variant="tonal" />
          <AudioButton text="Apple" size="lg" />
          <MicButton listening={listening} onPress={() => setListening(!listening)} />
          <MicButton unavailable />
        </Row>
      </Block>

      <Block title="Forms">
        <TextField label="Display name" value={text} onChangeText={setText} placeholder="Type your name" helper="Shown on your profile." leadingIcon="user" />
        <TextField label="With error" value="" onChangeText={() => undefined} error="This field is required." />
        <TextField label="Password" value={text} onChangeText={setText} password />
        <TextArea label="Your answer" value={essay} onChangeText={setEssay} minLines={4} counter={{ text: `${essay.trim() ? essay.trim().split(/\s+/).length : 0} / 150 words` }} />
        <SwitchRow label="Autoplay audio" description="Play the sentence when a question opens." icon="volume" value={sw} onValueChange={setSw} />
        <SwitchRow label="Disabled" value={false} onValueChange={() => undefined} disabled />
      </Block>

      <Block title="Feedback and overlays">
        <Banner tone="info" title="Offline" message="Your progress is saved on this device." />
        <Banner tone="warning" message="Microphone access is off. You can still self-check." actionLabel="Open settings" onAction={() => undefined} />
        <Banner tone="success" message="Placement saved." onDismiss={() => undefined} />
        <Banner tone="danger" message="Could not load the course." />
        <Row>
          <Button label="Correct" variant="tonal" size="sm" onPress={() => setFeedback('correct')} />
          <Button label="Incorrect" variant="tonal" size="sm" onPress={() => setFeedback('incorrect')} />
          <Button label="Near" variant="tonal" size="sm" onPress={() => setFeedback('near')} />
          <Button label="Bottom sheet" variant="secondary" size="sm" onPress={() => setSheet(true)} />
          <Button label="Dialog" variant="secondary" size="sm" onPress={() => setDialog(true)} />
          <Button label="Toast" variant="secondary" size="sm" onPress={() => toast.show({ message: 'Saved your progress', actionLabel: 'Undo', onAction: () => undefined })} />
        </Row>
      </Block>

      <PlayBlock />
      <MatchBlock />
      <LeagueBlock />

      <Block title="Loading and empty">
        <View style={{ flexDirection: 'row', gap: theme.spacing.md, alignItems: 'center' }}>
          <Skeleton circle height={48} />
          <View style={{ flex: 1, gap: theme.spacing.sm }}>
            <Skeleton width="70%" />
            <Skeleton width="45%" height={12} />
          </View>
        </View>
        <EmptyState icon="cards" title="Nothing to review" message="Finish a lesson and new words will appear here." actionLabel="Start a lesson" onAction={() => undefined} />
      </Block>

      <BottomSheet visible={sheet} onClose={() => setSheet(false)} title="Skip this level?" footer={<Button label="Take the level test" fullWidth onPress={() => setSheet(false)} />}>
        <Text variant="body" color="textMuted">Answer 20 questions. Score 75% or more to unlock the next level. Drag the handle down to close.</Text>
      </BottomSheet>
      <Dialog
        visible={dialog}
        title="Reset progress?"
        message="This removes lessons, streaks and stickers for this learner. It cannot be undone."
        onClose={() => setDialog(false)}
        actions={[
          { label: 'Cancel', onPress: () => setDialog(false) },
          { label: 'Reset', variant: 'danger', onPress: () => setDialog(false) },
        ]}
      />
    </Screen>
    {feedback ? (
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
        <FeedbackSheet kind={feedback} answer="She has gone home." explanation="Use the present perfect for finished actions with a present result." onContinue={() => setFeedback(null)} />
      </View>
    ) : null}
    </View>
  );
}
