import type { ContentPack, Course, Level } from '../../types';
import { buildLevel, comingSoonUnit, levelStub } from '../en/builders';
import { ANIMALS, BODY, COLOURS, DAYS, FAMILY, FOOD, GREETINGS, NATURE, NUMBERS, NUMBERS_TEEN, THINGS, TRAVEL } from './data';
import { kidsLettersLevel, kidsSignsLevel, proScriptLevel } from './foundations';
import { kidsPhonics, proPhonics } from './phonics';
import { adultBank, kidsBank, teenBank } from './placement';
import { kidsSentenceUnits, proSentenceUnits } from './phrases';
import { glossaryFor, kidsWordUnit, proWordUnit } from './words';

/**
 * Hindi for every age. Nobody is assumed to read Devanagari, so every course starts with the letters (स्वर and
 * व्यंजन) and the vowel signs (मात्राएँ) before first words and first sentences. Typed answers accept Devanagari or
 * English letters. The kids course teaches with pictures and sound; teens and adults also read, spell and type.
 */

const KIDS_WORDS = [NUMBERS, COLOURS, ANIMALS, FOOD, FAMILY, BODY, THINGS, NATURE];
const TEEN_WORDS = [GREETINGS, NUMBERS, NUMBERS_TEEN, COLOURS, FAMILY, ANIMALS, FOOD, BODY, THINGS, DAYS];
const ADULT_WORDS = [GREETINGS, NUMBERS, NUMBERS_TEEN, COLOURS, FAMILY, FOOD, TRAVEL, THINGS, DAYS, BODY];

// ------------------------------------------------------------------ kids

const kidsWordsLevel = (id: string): Level =>
  buildLevel(id, { code: 'K3', cefr: 'PRE_A1', title: 'पहले शब्द', description: 'First words with pictures: numbers, colours, animals, food, family and more.', canDo: ['I can count to ten in Hindi', 'I can name colours, animals and food', 'I can say words for my family'] }, KIDS_WORDS.map((s, i) => kidsWordUnit(s, i * 3)));

const kidsSentencesLevel = (id: string): Level =>
  buildLevel(id, { code: 'K4', cefr: 'A1', title: 'छोटे वाक्य', description: 'Little sentences: hello, my name is, this is a cat, I like, how are you.', canDo: ['I can say hello and my name', 'I can say what something is with यह ... है', 'I can say what I like and how I feel'] }, kidsSentenceUnits());

export const hindiKidsCourse: Course = {
  id: 'hi-kids',
  title: 'Hindi for Kids',
  track: 'kids',
  sourceLang: 'en',
  targetLang: 'hi',
  levels: [kidsLettersLevel('hi-kids'), kidsSignsLevel('hi-kids'), kidsWordsLevel('hi-kids'), kidsSentencesLevel('hi-kids')],
  glossary: glossaryFor(KIDS_WORDS),
  phonics: kidsPhonics,
  placementBankId: kidsBank.id,
};

// ------------------------------------------------------------------ teens

export const hindiTeenCourse: Course = {
  id: 'hi-teen',
  title: 'Hindi for Teens',
  track: 'teen',
  sourceLang: 'en',
  targetLang: 'hi',
  levels: [
    proScriptLevel('hi-teen', 'T1', false),
    buildLevel('hi-teen', { code: 'T2', cefr: 'PRE_A1', title: 'First words', description: 'Greetings, numbers to twenty, colours, family, animals, food and the days of the week.', canDo: ['I can greet people and say goodbye', 'I can count to twenty', 'I can use मेरा and मेरी with everyday things'] }, TEEN_WORDS.map((s, i) => proWordUnit(s, i * 2, false))),
    buildLevel('hi-teen', { code: 'T3', cefr: 'A1', title: 'First conversations', description: 'Introduce yourself, होना, मेरे पास, likes, saying no, everyday verbs, questions, free time and ordering a snack.', canDo: ['I can introduce myself and ask about others', 'I can say what I like and do not like', 'I can ask simple questions'] }, proSentenceUnits(false)),
    levelStub('hi-teen', { code: 'T4', cefr: 'A2', title: 'Out and about', description: 'Past tense, plans and stories. Coming soon.', canDo: ['I can talk about what I did', 'I can make plans with friends'] }),
  ],
  glossary: glossaryFor(TEEN_WORDS),
  phonics: proPhonics,
  placementBankId: teenBank.id,
};

// ------------------------------------------------------------------ adults

export const hindiAdultCourse: Course = {
  id: 'hi-adult',
  title: 'Hindi for Adults',
  track: 'adult',
  sourceLang: 'en',
  targetLang: 'hi',
  levels: [
    proScriptLevel('hi-adult', 'H1', true),
    buildLevel('hi-adult', { code: 'H2', cefr: 'PRE_A1', title: 'First words', description: 'Greetings, numbers, colours, family, food, travel words, things and the days of the week.', canDo: ['I can greet people politely', 'I can count to twenty', 'I can use मेरा and मेरी with everyday things'] }, ADULT_WORDS.map((s, i) => proWordUnit(s, i * 2 + 1, true))),
    buildLevel('hi-adult', { code: 'A1', cefr: 'A1', title: 'First conversations', description: 'Introduce yourself, होना, मेरे पास, likes, saying no, everyday verbs, questions, ordering food, directions and the time.', canDo: ['I can introduce myself politely with आप', 'I can order food and ask the way', 'I can ask and tell the time'] }, proSentenceUnits(true)),
    buildLevel('hi-adult', { code: 'A2', cefr: 'A2', title: 'Everyday Hindi', description: 'The past tense, shopping, work and travel plans. Coming soon.', canDo: ['I can talk about my last weekend', 'I can handle shops and appointments'], status: 'coming_soon' }, [comingSoonUnit({ title: 'The past: मैंने खाया', description: 'मैं गया, मैंने देखा.', objectives: ['Talk about the past'] }), comingSoonUnit({ title: 'Shopping and appointments', description: 'The market, the doctor and the bank.', objectives: ['Handle everyday errands'] })]),
  ],
  glossary: glossaryFor(ADULT_WORDS),
  phonics: proPhonics,
  placementBankId: adultBank.id,
};

export const hindiPack: ContentPack = {
  manifest: { id: 'hi', version: 1, title: 'Hindi' },
  languages: [{ code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', ttsLocale: 'hi-IN' }],
  courses: [hindiKidsCourse, hindiTeenCourse, hindiAdultCourse],
  placementBanks: [kidsBank, teenBank, adultBank],
};
