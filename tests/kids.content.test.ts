import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALL_PACKS, getCourse, validatePack, hasPicture, getPicture, flattenLessons, placementBankFor, isEmojiSupported } from '../src/core';
import type { Exercise, Lesson } from '../src/core';
import { phonics } from '../src/core/content/packs/en/kids/phonics';
import { UPPER_STROKES, LOWER_STROKES, ALPHABET } from '../src/core/content/packs/en/kids/strokes';
import { KIDS_STICKERS } from '../src/features/kids/stickers';
import { pathToPolylines, sampleStrokes, strokesLength, traceCoverage, densify, type Pt } from '../src/exercises/logic/traceMath';

const kids = getCourse('en-kids')!;
const lessons = flattenLessons(kids);
const kidsPack = ALL_PACKS.find((p) => p.courses.some((c) => c.id === 'en-kids'))!;

const AUDIO_LED = new Set(['listen_tap', 'sound_discrimination', 'dictation', 'listening_comprehension']);
const isAudioLed = (e: Exercise) => AUDIO_LED.has(e.type) || (e.type === 'phonics_sound' && e.mode === 'pick');
const isSpeak = (e: Exercise) => e.type === 'speak_word' || e.type === 'speak_sentence';

test('validatePack: whole pack has 0 errors and 0 warnings', () => {
  const r = validatePack(kidsPack);
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.warnings, []);
});

test('volume: about 61 lessons and 450 exercises, K1-K3 complete, K4 units 1-4 complete', () => {
  const total = lessons.length;
  const exercises = lessons.reduce((s, l) => s + l.exercises.length, 0);
  assert.ok(total >= 61, `lessons ${total}`);
  assert.ok(exercises >= 450, `exercises ${exercises}`);
  const byLevel = Object.fromEntries(kids.levels.map((l) => [l.code, l.units.flatMap((u) => u.lessons).length]));
  assert.equal(byLevel.K1, 13);
  assert.equal(byLevel.K2, 18);
  assert.equal(byLevel.K3, 18);
  assert.ok(byLevel.K4! >= 12);
  for (const level of kids.levels) assert.equal(level.status, 'available');
  const k4 = kids.levels[3]!;
  assert.deepEqual(k4.units.map((u) => u.status), ['available', 'available', 'available', 'available', 'coming_soon', 'coming_soon']);
  for (const level of kids.levels) for (const u of level.units.filter((x) => x.status === 'available')) assert.ok(u.lessons.length >= 3, u.id);
});

test('every lesson has at least one audio-led item and one speak item', () => {
  for (const l of lessons) {
    assert.ok(l.exercises.some(isAudioLed), `${l.id} audio-led`);
    assert.ok(l.exercises.some(isSpeak), `${l.id} speak`);
  }
});

test('every lesson word has a glossary entry and every picture id resolves', () => {
  const words = new Set((kids.glossary ?? []).map((g) => g.word.toLowerCase()));
  for (const l of lessons) for (const w of l.words ?? []) assert.ok(words.has(w.toLowerCase()), `${l.id}: glossary "${w}"`);
  const ids = new Set<string>();
  const add = (v: unknown) => typeof v === 'string' && ids.add(v);
  for (const l of lessons)
    for (const e of l.exercises) {
      add((e as { imageId?: string }).imageId);
      for (const o of (e as { options?: unknown[] }).options ?? []) if (typeof o === 'object' && o) add((o as { imageId: string }).imageId);
    }
  for (const g of kids.glossary ?? []) add(g.imageId);
  for (const p of phonics) add(p.anchorImage);
  for (const s of KIDS_STICKERS) add(s.imageId);
  for (const id of ids) assert.ok(hasPicture(id), `picture "${id}"`);
  assert.ok(ids.size > 100, `picture ids used: ${ids.size}`);
  for (const id of ids) {
    const p = getPicture(id)!;
    if (p.kind === 'emoji') assert.ok(isEmojiSupported(p.glyph), `${id} emoji`);
  }
});

// ------------------------------------------------------------------ phonics table

/** First sound of each anchor word (for x: the end sound of "fox"), written by hand. */
const FIRST_SOUND: Record<string, string> = {
  apple: 'æ', ball: 'b', cat: 'k', dog: 'd', egg: 'ɛ', fish: 'f', goat: 'ɡ', hat: 'h', insect: 'ɪ', jam: 'dʒ', key: 'k', lion: 'l', moon: 'm',
  nest: 'n', octopus: 'ɒ', pig: 'p', queen: 'kw', rabbit: 'r', sun: 's', tiger: 't', umbrella: 'ʌ', van: 'v', web: 'w', fox: 'ks', yarn: 'j', zebra: 'z',
  ship: 'ʃ', chip: 'tʃ', thumb: 'θ', duck: 'k',
};

test('phonics table: 26 letters plus sh ch th ck, anchors start with the right sound', () => {
  assert.equal(phonics.length, 30);
  for (const l of ALPHABET) assert.ok(phonics.some((p) => p.grapheme === l), l);
  for (const g of ['sh', 'ch', 'th', 'ck']) assert.ok(phonics.some((p) => p.grapheme === g), g);
  for (const p of phonics) {
    assert.equal(FIRST_SOUND[p.anchor], p.ipa, `${p.grapheme}: ${p.anchor}`);
    assert.ok(p.acceptAlso.includes(p.grapheme) && p.acceptAlso.includes(p.anchor), p.grapheme);
    assert.ok(p.mouthHint.length > 10 && p.ttsSound && p.letterName);
    assert.ok(hasPicture(p.anchorImage));
    // spelling check: letters start with their letter (x ends it, c/k/q are hard sounds); digraphs start (th, sh, ch) or end (ck) with it
    if (p.grapheme === 'x' || p.grapheme === 'ck') assert.ok(p.anchor.endsWith(p.grapheme), p.grapheme);
    else assert.ok(p.anchor.startsWith(p.grapheme), p.grapheme);
  }
  assert.notEqual(phonics.find((p) => p.grapheme === 'j')!.anchor, 'juice');
  assert.equal(new Set(phonics.map((p) => p.grapheme)).size, 30);
});

// ------------------------------------------------------------------ letter tracing

test('every letter has upper and lower strokes that trace correctly inside the box', () => {
  for (const l of ALPHABET) {
    for (const [set, key] of [[LOWER_STROKES, l], [UPPER_STROKES, l.toUpperCase()]] as const) {
      const strokes = set[key];
      assert.ok(strokes && strokes.length >= 1, `strokes for ${key}`);
      assert.ok(strokes.every((s) => /^M/.test(s)));
      assert.ok(strokesLength([...strokes]) > 100, key);
      const guide = sampleStrokes([...strokes], 6);
      const drawn: Pt[] = [];
      for (const d of strokes) for (const line of pathToPolylines(d)) for (const pt of line) {
        assert.ok(pt.x >= 0 && pt.x <= 300 && pt.y >= 0 && pt.y <= 330, `${key} point inside box`);
      }
      for (const d of strokes) for (const line of pathToPolylines(d)) drawn.push(...densify(line, 4));
      assert.ok(traceCoverage(guide, drawn) >= 0.95, key);
    }
  }
  assert.equal(Object.keys(UPPER_STROKES).length, 26);
  assert.equal(Object.keys(LOWER_STROKES).length, 26);
});

test('K1 lessons trace both capital and small letters of every letter', () => {
  const traced = new Set<string>();
  for (const l of kids.levels[0]!.units.flatMap((u) => u.lessons)) for (const e of l.exercises) if (e.type === 'letter_trace') traced.add(e.letter);
  for (const a of ALPHABET) {
    assert.ok(traced.has(a), `lowercase ${a}`);
    assert.ok(traced.has(a.toUpperCase()), `uppercase ${a}`);
  }
});

// ------------------------------------------------------------------ placement

test('kids placement bank: 24 items, 6 per level, audio/picture only, no lesson duplicates', () => {
  const bank = placementBankFor(kids)!;
  assert.deepEqual(bank.stages.map((s) => s.levelCode), ['K1', 'K2', 'K3', 'K4']);
  for (const s of bank.stages) assert.equal(s.items.length, 6, s.levelCode);
  const allowed = new Set(['listen_tap', 'sound_discrimination', 'picture_match', 'phonics_sound']);
  const strip = (e: Exercise) => JSON.stringify({ ...e, id: undefined });
  const lessonKeys = new Set(lessons.flatMap((l: Lesson) => l.exercises.map(strip)));
  for (const s of bank.stages)
    for (const item of s.items) {
      assert.ok(allowed.has(item.exercise.type), `${item.id} type ${item.exercise.type}`);
      assert.ok(!lessonKeys.has(strip(item.exercise)), `${item.id} duplicates a lesson exercise`);
    }
});

// ------------------------------------------------------------------ stickers

test('40 unique stickers whose pictures exist', () => {
  assert.equal(KIDS_STICKERS.length, 40);
  assert.equal(new Set(KIDS_STICKERS.map((s) => s.id)).size, 40);
  for (const s of KIDS_STICKERS) assert.ok(hasPicture(s.imageId), s.imageId);
});
