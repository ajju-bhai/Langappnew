import type { ContentPack, Course, Level } from '../../types';
import { buildLevel, comingSoonUnit, levelStub } from '../en/builders';
import { ANIMALS, BODY, COLOURS, DAYS, FAMILY, FOOD, GREETINGS, NATURE, NUMBERS, NUMBERS_TEEN, THINGS, TRAVEL } from './data';
import { kidsLettersLevel, kidsSoundsLevel, proSoundsLevel } from './foundations';
import { kidsPhonics, proPhonics } from './phonics';
import { adultBank, kidsBank, teenBank } from './placement';
import { kidsSentenceUnits, proSentenceUnits } from './phrases';
import { glossaryFor, kidsWordUnit, proWordUnit } from './words';

/**
 * German for every age. Every course starts with the alphabet and the sounds German spells its own way (ä, ö, ü, ß,
 * ei, ie, sch, sp, st) before first words with der, die and das, and first sentences. Typed answers also accept
 * ae, oe, ue and ss for ä, ö, ü and ß, for keyboards without them.
 */

const KIDS_WORDS = [NUMBERS, COLOURS, ANIMALS, FOOD, FAMILY, BODY, THINGS, NATURE];
const TEEN_WORDS = [GREETINGS, NUMBERS, NUMBERS_TEEN, COLOURS, FAMILY, ANIMALS, FOOD, BODY, THINGS, DAYS];
const ADULT_WORDS = [GREETINGS, NUMBERS, NUMBERS_TEEN, COLOURS, FAMILY, FOOD, TRAVEL, THINGS, DAYS, BODY];

// ------------------------------------------------------------------ kids

const kidsWordsLevel = (id: string): Level =>
  buildLevel(id, { code: 'K3', cefr: 'PRE_A1', title: 'Erste Wörter', description: 'First words with pictures: numbers, colours, animals, food, family and more.', canDo: ['I can count to ten in German', 'I can name colours, animals and food', 'I can say words for my family'] }, KIDS_WORDS.map((s, i) => kidsWordUnit(s, i * 3)));

const kidsSentencesLevel = (id: string): Level =>
  buildLevel(id, { code: 'K4', cefr: 'A1', title: 'Kleine Sätze', description: 'Little sentences: hello, my name is, this is a cat, I like, how are you.', canDo: ['I can say hello and my name', 'I can say what something is with das ist...', 'I can say what I like and how I feel'] }, kidsSentenceUnits());

export const germanKidsCourse: Course = {
  id: 'de-kids',
  title: 'German for Kids',
  track: 'kids',
  sourceLang: 'en',
  targetLang: 'de',
  levels: [kidsLettersLevel('de-kids'), kidsSoundsLevel('de-kids'), kidsWordsLevel('de-kids'), kidsSentencesLevel('de-kids')],
  glossary: glossaryFor(KIDS_WORDS),
  phonics: kidsPhonics,
  placementBankId: kidsBank.id,
};

// ------------------------------------------------------------------ teens

export const germanTeenCourse: Course = {
  id: 'de-teen',
  title: 'German for Teens',
  track: 'teen',
  sourceLang: 'en',
  targetLang: 'de',
  levels: [
    proSoundsLevel('de-teen', 'T1', false),
    buildLevel('de-teen', { code: 'T2', cefr: 'PRE_A1', title: 'First words', description: 'Greetings, numbers to twenty, colours, family, animals, food and the days of the week, with der, die and das.', canDo: ['I can greet people and say goodbye', 'I can count to twenty', 'I can use der, die and das'] }, TEEN_WORDS.map((s, i) => proWordUnit(s, i * 2, false))),
    buildLevel('de-teen', { code: 'T3', cefr: 'A1', title: 'First conversations', description: 'Introduce yourself, sein and haben, likes, nicht and kein, everyday verbs, questions, free time and ordering a snack.', canDo: ['I can introduce myself and ask about others', 'I can say what I like and do not like', 'I can ask simple questions'] }, proSentenceUnits(false)),
    levelStub('de-teen', { code: 'T4', cefr: 'A2', title: 'Out and about', description: 'Past tense, plans and stories. Coming soon.', canDo: ['I can talk about what I did', 'I can make plans with friends'] }),
  ],
  glossary: glossaryFor(TEEN_WORDS),
  phonics: proPhonics,
  placementBankId: teenBank.id,
};

// ------------------------------------------------------------------ adults

export const germanAdultCourse: Course = {
  id: 'de-adult',
  title: 'German for Adults',
  track: 'adult',
  sourceLang: 'en',
  targetLang: 'de',
  levels: [
    proSoundsLevel('de-adult', 'G1', true),
    buildLevel('de-adult', { code: 'G2', cefr: 'PRE_A1', title: 'First words', description: 'Greetings, numbers, colours, family, food, travel words, things and the days of the week, with der, die and das.', canDo: ['I can greet people politely', 'I can count to twenty', 'I can use der, die and das'] }, ADULT_WORDS.map((s, i) => proWordUnit(s, i * 2 + 1, true))),
    buildLevel('de-adult', { code: 'A1', cefr: 'A1', title: 'First conversations', description: 'Introduce yourself with Sie, sein and haben, likes, nicht and kein, everyday verbs, questions, the café, directions and the time.', canDo: ['I can introduce myself politely with Sie', 'I can order in a café and ask the way', 'I can ask and tell the time'] }, proSentenceUnits(true)),
    buildLevel('de-adult', { code: 'A2', cefr: 'A2', title: 'Everyday German', description: 'The past tense, shopping, work and travel plans. Coming soon.', canDo: ['I can talk about my last weekend', 'I can handle shops and appointments'], status: 'coming_soon' }, [comingSoonUnit({ title: 'The past: ich habe gemacht', description: 'Ich habe gespielt, ich bin gefahren.', objectives: ['Talk about the past'] }), comingSoonUnit({ title: 'Shopping and appointments', description: 'The market, the doctor and the bank.', objectives: ['Handle everyday errands'] })]),
  ],
  glossary: glossaryFor(ADULT_WORDS),
  phonics: proPhonics,
  placementBankId: adultBank.id,
};

export const germanPack: ContentPack = {
  manifest: { id: 'de', version: 1, title: 'German' },
  languages: [{ code: 'de', name: 'German', nativeName: 'Deutsch', ttsLocale: 'de-DE' }],
  courses: [germanKidsCourse, germanTeenCourse, germanAdultCourse],
  placementBanks: [kidsBank, teenBank, adultBank],
};
