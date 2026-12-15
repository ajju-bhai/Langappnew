import type { ContentPack, Course, Level } from '../../types';
import { buildLevel, comingSoonUnit, levelStub } from '../en/builders';
import { ANIMALS, BODY, COLOURS, DAYS, FAMILY, FOOD, GREETINGS, NATURE, NUMBERS, NUMBERS_TEEN, THINGS, TRAVEL } from './data';
import { kidsHiraganaLevel, kidsKanjiLevel, kidsKatakanaLevel, proHiraganaLevel, proKatakanaKanjiLevel } from './foundations';
import { kidsPhonics, proPhonics } from './phonics';
import { adultBank, kidsBank, teenBank } from './placement';
import { kidsSentenceUnits, proSentenceUnits } from './phrases';
import { glossaryFor, kidsWordUnit, proWordUnit } from './words';

/**
 * Japanese for every age. Nobody is assumed to read Japanese, so every course starts with hiragana, then katakana,
 * then a first handful of kanji, before first words and first sentences. Typed answers accept kana, kanji or romaji.
 * The kids course teaches with pictures and sound; teens and adults also read, spell and type.
 */

const KIDS_WORDS = [NUMBERS, COLOURS, ANIMALS, FOOD, FAMILY, BODY, THINGS, NATURE];
const TEEN_WORDS = [GREETINGS, NUMBERS, NUMBERS_TEEN, COLOURS, FAMILY, ANIMALS, FOOD, BODY, THINGS, DAYS];
const ADULT_WORDS = [GREETINGS, NUMBERS, NUMBERS_TEEN, COLOURS, FAMILY, FOOD, TRAVEL, THINGS, DAYS, BODY];

// ------------------------------------------------------------------ kids

const kidsWordsLevel = (id: string): Level =>
  buildLevel(id, { code: 'K3', cefr: 'PRE_A1', title: 'はじめての ことば', description: 'First words with pictures: numbers, colours, animals, food, family and more.', canDo: ['I can count to ten in Japanese', 'I can name colours, animals and food', 'I can say words for my family'] }, KIDS_WORDS.map((s, i) => kidsWordUnit(s, i * 3)));

const kidsSentencesLevel = (id: string): Level =>
  buildLevel(id, { code: 'K4', cefr: 'A1', title: 'みじかい ぶん', description: 'Little sentences: hello, my name is, this is a cat, I like, how are you.', canDo: ['I can say hello and my name', 'I can say what something is with これは ... です', 'I can say what I like and how I feel'] }, kidsSentenceUnits());

export const japaneseKidsCourse: Course = {
  id: 'ja-kids',
  title: 'Japanese for Kids',
  track: 'kids',
  sourceLang: 'en',
  targetLang: 'ja',
  levels: [kidsHiraganaLevel('ja-kids'), kidsKatakanaLevel('ja-kids'), kidsWordsLevel('ja-kids'), kidsSentencesLevel('ja-kids'), kidsKanjiLevel('ja-kids')],
  glossary: glossaryFor(KIDS_WORDS),
  phonics: kidsPhonics,
  placementBankId: kidsBank.id,
};

// ------------------------------------------------------------------ teens

export const japaneseTeenCourse: Course = {
  id: 'ja-teen',
  title: 'Japanese for Teens',
  track: 'teen',
  sourceLang: 'en',
  targetLang: 'ja',
  levels: [
    proHiraganaLevel('ja-teen', 'T1', false),
    proKatakanaKanjiLevel('ja-teen', 'T2', false),
    buildLevel('ja-teen', { code: 'T3', cefr: 'PRE_A1', title: 'First words', description: 'Greetings, numbers to twenty, colours, family, animals, food and the days of the week.', canDo: ['I can greet people and say goodbye', 'I can count to twenty', 'I can say what is mine with わたしの'] }, TEEN_WORDS.map((s, i) => proWordUnit(s, i * 2, false))),
    buildLevel('ja-teen', { code: 'T4', cefr: 'A1', title: 'First conversations', description: 'Introduce yourself, where you are from, likes, everyday verbs, questions, free time and buying a snack.', canDo: ['I can introduce myself and ask about others', 'I can say what I like and do not like', 'I can ask simple questions'] }, proSentenceUnits(false)),
    levelStub('ja-teen', { code: 'T5', cefr: 'A2', title: 'Out and about', description: 'The past with ました, plans and more kanji. Coming soon.', canDo: ['I can talk about what I did', 'I can make plans with friends'] }),
  ],
  glossary: glossaryFor(TEEN_WORDS),
  phonics: proPhonics,
  placementBankId: teenBank.id,
};

// ------------------------------------------------------------------ adults

export const japaneseAdultCourse: Course = {
  id: 'ja-adult',
  title: 'Japanese for Adults',
  track: 'adult',
  sourceLang: 'en',
  targetLang: 'ja',
  levels: [
    proHiraganaLevel('ja-adult', 'H1', true),
    proKatakanaKanjiLevel('ja-adult', 'H2', true),
    buildLevel('ja-adult', { code: 'H3', cefr: 'PRE_A1', title: 'First words', description: 'Greetings, numbers, colours, family, food, travel words, things and the days of the week.', canDo: ['I can greet people politely', 'I can count to twenty', 'I can say what is mine with わたしの'] }, ADULT_WORDS.map((s, i) => proWordUnit(s, i * 2 + 1, true))),
    buildLevel('ja-adult', { code: 'A1', cefr: 'A1', title: 'First conversations', description: 'Introduce yourself politely, where you are from, likes, everyday verbs, questions, ordering, directions and the time.', canDo: ['I can introduce myself politely', 'I can order in a café and ask the way', 'I can ask and tell the time'] }, proSentenceUnits(true)),
    buildLevel('ja-adult', { code: 'A2', cefr: 'A2', title: 'Everyday Japanese', description: 'The past tense, shopping, work and travel plans. Coming soon.', canDo: ['I can talk about my last weekend', 'I can handle shops and appointments'], status: 'coming_soon' }, [comingSoonUnit({ title: 'The past: たべました', description: 'いきました, みました, たのしかったです.', objectives: ['Talk about the past'] }), comingSoonUnit({ title: 'Shopping and appointments', description: 'The station, the doctor and the bank.', objectives: ['Handle everyday errands'] })]),
  ],
  glossary: glossaryFor(ADULT_WORDS),
  phonics: proPhonics,
  placementBankId: adultBank.id,
};

export const japanesePack: ContentPack = {
  manifest: { id: 'ja', version: 1, title: 'Japanese' },
  languages: [{ code: 'ja', name: 'Japanese', nativeName: '日本語', ttsLocale: 'ja-JP' }],
  courses: [japaneseKidsCourse, japaneseTeenCourse, japaneseAdultCourse],
  placementBanks: [kidsBank, teenBank, adultBank],
};
