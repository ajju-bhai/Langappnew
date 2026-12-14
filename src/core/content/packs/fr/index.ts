import type { ContentPack, Course, Level } from '../../types';
import { buildLevel, comingSoonUnit, levelStub } from '../en/builders';
import { ANIMALS, BODY, COLOURS, DAYS, FAMILY, FOOD, GREETINGS, NATURE, NUMBERS, NUMBERS_TEEN, THINGS, TRAVEL } from './data';
import { kidsLettersLevel, kidsSoundsLevel, proSoundsLevel } from './foundations';
import { kidsPhonics, proPhonics } from './phonics';
import { adultBank, kidsBank, teenBank } from './placement';
import { kidsSentenceUnits, proSentenceUnits } from './phrases';
import { glossaryFor, kidsWordUnit, proWordUnit } from './words';

/**
 * French for every age. Nobody is assumed to know any French, so every course starts with the alphabet and French
 * sounds (accents, letter teams, nasal vowels, silent letters, liaison) before first words and first sentences.
 * The kids course teaches with pictures and sound; teens and adults also read, spell and type.
 */

const KIDS_WORDS = [NUMBERS, COLOURS, ANIMALS, FOOD, FAMILY, BODY, THINGS, NATURE];
const TEEN_WORDS = [GREETINGS, NUMBERS, NUMBERS_TEEN, COLOURS, FAMILY, ANIMALS, FOOD, BODY, THINGS, DAYS];
const ADULT_WORDS = [GREETINGS, NUMBERS, NUMBERS_TEEN, COLOURS, FAMILY, FOOD, TRAVEL, THINGS, DAYS, BODY];

// ------------------------------------------------------------------ kids

const kidsWordsLevel = (id: string): Level =>
  buildLevel(id, { code: 'K3', cefr: 'PRE_A1', title: 'Premiers mots', description: 'First words with pictures: numbers, colours, animals, food, family and more.', canDo: ['I can count to ten in French', 'I can name colours, animals and food', 'I can say words for my family'] }, KIDS_WORDS.map((s, i) => kidsWordUnit(s, i * 3)));

const kidsSentencesLevel = (id: string): Level =>
  buildLevel(id, { code: 'K4', cefr: 'A1', title: 'Petites phrases', description: 'Little sentences: hello, my name is, it is a cat, I like, how are you.', canDo: ['I can say hello and my name', "I can say what something is with c'est", 'I can say what I like and how I feel'] }, kidsSentenceUnits());

export const frenchKidsCourse: Course = {
  id: 'fr-kids',
  title: 'French for Kids',
  track: 'kids',
  sourceLang: 'en',
  targetLang: 'fr',
  levels: [kidsLettersLevel('fr-kids'), kidsSoundsLevel('fr-kids'), kidsWordsLevel('fr-kids'), kidsSentencesLevel('fr-kids')],
  glossary: glossaryFor(KIDS_WORDS),
  phonics: kidsPhonics,
  placementBankId: kidsBank.id,
};

// ------------------------------------------------------------------ teens

export const frenchTeenCourse: Course = {
  id: 'fr-teen',
  title: 'French for Teens',
  track: 'teen',
  sourceLang: 'en',
  targetLang: 'fr',
  levels: [
    proSoundsLevel('fr-teen', 'T1', false),
    buildLevel('fr-teen', { code: 'T2', cefr: 'PRE_A1', title: 'First words', description: 'Greetings, numbers to twenty, colours, family, animals, food and the days of the week.', canDo: ['I can greet people and say goodbye', 'I can count to twenty', 'I can name everyday things with le, la, un and une'] }, TEEN_WORDS.map((s, i) => proWordUnit(s, i * 2, false))),
    buildLevel('fr-teen', { code: 'T3', cefr: 'A1', title: 'First conversations', description: 'Introduce yourself, être and avoir, likes, saying no, -er verbs, questions, free time and ordering a snack.', canDo: ['I can introduce myself and ask about others', 'I can say what I like and do not like', 'I can ask simple questions'] }, proSentenceUnits(false)),
    levelStub('fr-teen', { code: 'T4', cefr: 'A2', title: 'Out and about', description: 'Past tense, plans and stories. Coming soon.', canDo: ['I can talk about what I did', 'I can make plans with friends'] }),
  ],
  glossary: glossaryFor(TEEN_WORDS),
  phonics: proPhonics,
  placementBankId: teenBank.id,
};

// ------------------------------------------------------------------ adults

export const frenchAdultCourse: Course = {
  id: 'fr-adult',
  title: 'French for Adults',
  track: 'adult',
  sourceLang: 'en',
  targetLang: 'fr',
  levels: [
    proSoundsLevel('fr-adult', 'F1', true),
    buildLevel('fr-adult', { code: 'F2', cefr: 'PRE_A1', title: 'First words', description: 'Greetings, numbers, colours, family, food, travel words, things and the days of the week.', canDo: ['I can greet people politely', 'I can count to twenty', 'I can name everyday things with le, la, un and une'] }, ADULT_WORDS.map((s, i) => proWordUnit(s, i * 2 + 1, true))),
    buildLevel('fr-adult', { code: 'A1', cefr: 'A1', title: 'First conversations', description: 'Introduce yourself, être and avoir, likes, saying no, -er verbs, questions, the café, directions and the time.', canDo: ['I can introduce myself politely', 'I can order at a café and ask the way', 'I can ask and tell the time'] }, proSentenceUnits(true)),
    buildLevel('fr-adult', { code: 'A2', cefr: 'A2', title: 'Everyday French', description: 'The past tense, shopping, work and travel plans. Coming soon.', canDo: ['I can talk about my last weekend', 'I can handle shops and appointments'], status: 'coming_soon' }, [comingSoonUnit({ title: 'The past: passé composé', description: "J'ai mangé, je suis allé.", objectives: ['Talk about the past'] }), comingSoonUnit({ title: 'Shopping and appointments', description: 'Shops, the doctor and the bank.', objectives: ['Handle everyday errands'] })]),
  ],
  glossary: glossaryFor(ADULT_WORDS),
  phonics: proPhonics,
  placementBankId: adultBank.id,
};

export const frenchPack: ContentPack = {
  manifest: { id: 'fr', version: 1, title: 'French' },
  languages: [{ code: 'fr', name: 'French', nativeName: 'Français', ttsLocale: 'fr-FR' }],
  courses: [frenchKidsCourse, frenchTeenCourse, frenchAdultCourse],
  placementBanks: [kidsBank, teenBank, adultBank],
};
