import type { ContentPack, Course, Level } from '../../types';
import { buildLevel, comingSoonUnit, levelStub } from '../en/builders';
import { ANIMALS, BODY, COLOURS, DAYS, FAMILY, FOOD, GREETINGS, NATURE, NUMBERS, NUMBERS_TEEN, THINGS, TRAVEL } from './data';
import { kidsLettersLevel, kidsSignsLevel, proScriptLevel } from './foundations';
import { kidsPhonics, proPhonics } from './phonics';
import { adultBank, kidsBank, teenBank } from './placement';
import { kidsSentenceUnits, proSentenceUnits } from './phrases';
import { glossaryFor, kidsWordUnit, proWordUnit } from './words';

/**
 * Tamil for every age. Nobody is assumed to read Tamil script, so every course starts with the letters (உயிர் and
 * மெய்) and the vowel signs (உயிர்மெய்) before first words and first sentences. Typed answers accept Tamil script or
 * English letters. The kids course teaches with pictures and sound; teens and adults also read, spell and type.
 */

const KIDS_WORDS = [NUMBERS, COLOURS, ANIMALS, FOOD, FAMILY, BODY, THINGS, NATURE];
const TEEN_WORDS = [GREETINGS, NUMBERS, NUMBERS_TEEN, COLOURS, FAMILY, ANIMALS, FOOD, BODY, THINGS, DAYS];
const ADULT_WORDS = [GREETINGS, NUMBERS, NUMBERS_TEEN, COLOURS, FAMILY, FOOD, TRAVEL, THINGS, DAYS, BODY];

// ------------------------------------------------------------------ kids

const kidsWordsLevel = (id: string): Level =>
  buildLevel(id, { code: 'K3', cefr: 'PRE_A1', title: 'முதல் சொற்கள்', description: 'First words with pictures: numbers, colours, animals, food, family and more.', canDo: ['I can count to ten in Tamil', 'I can name colours, animals and food', 'I can say words for my family'] }, KIDS_WORDS.map((s, i) => kidsWordUnit(s, i * 3)));

const kidsSentencesLevel = (id: string): Level =>
  buildLevel(id, { code: 'K4', cefr: 'A1', title: 'சிறிய வாக்கியங்கள்', description: 'Little sentences: hello, my name is, this is a cat, I like, how are you.', canDo: ['I can say hello and my name', 'I can say what something is with இது ...', 'I can say what I like and how I feel'] }, kidsSentenceUnits());

export const tamilKidsCourse: Course = {
  id: 'ta-kids',
  title: 'Tamil for Kids',
  track: 'kids',
  sourceLang: 'en',
  targetLang: 'ta',
  levels: [kidsLettersLevel('ta-kids'), kidsSignsLevel('ta-kids'), kidsWordsLevel('ta-kids'), kidsSentencesLevel('ta-kids')],
  glossary: glossaryFor(KIDS_WORDS),
  phonics: kidsPhonics,
  placementBankId: kidsBank.id,
};

// ------------------------------------------------------------------ teens

export const tamilTeenCourse: Course = {
  id: 'ta-teen',
  title: 'Tamil for Teens',
  track: 'teen',
  sourceLang: 'en',
  targetLang: 'ta',
  levels: [
    proScriptLevel('ta-teen', 'T1', false),
    buildLevel('ta-teen', { code: 'T2', cefr: 'PRE_A1', title: 'First words', description: 'Greetings, numbers to twenty, colours, family, animals, food and the days of the week.', canDo: ['I can greet people and say goodbye', 'I can count to twenty', 'I can say what is mine with என்'] }, TEEN_WORDS.map((s, i) => proWordUnit(s, i * 2, false))),
    buildLevel('ta-teen', { code: 'T3', cefr: 'A1', title: 'First conversations', description: 'Introduce yourself, who and where, என்னிடம், likes, saying no, everyday verbs, questions, free time and ordering a snack.', canDo: ['I can introduce myself and ask about others', 'I can say what I like and do not like', 'I can ask simple questions'] }, proSentenceUnits(false)),
    levelStub('ta-teen', { code: 'T4', cefr: 'A2', title: 'Out and about', description: 'Past tense, plans and stories. Coming soon.', canDo: ['I can talk about what I did', 'I can make plans with friends'] }),
  ],
  glossary: glossaryFor(TEEN_WORDS),
  phonics: proPhonics,
  placementBankId: teenBank.id,
};

// ------------------------------------------------------------------ adults

export const tamilAdultCourse: Course = {
  id: 'ta-adult',
  title: 'Tamil for Adults',
  track: 'adult',
  sourceLang: 'en',
  targetLang: 'ta',
  levels: [
    proScriptLevel('ta-adult', 'H1', true),
    buildLevel('ta-adult', { code: 'H2', cefr: 'PRE_A1', title: 'First words', description: 'Greetings, numbers, colours, family, food, travel words, things and the days of the week.', canDo: ['I can greet people politely', 'I can count to twenty', 'I can say what is mine with என்'] }, ADULT_WORDS.map((s, i) => proWordUnit(s, i * 2 + 1, true))),
    buildLevel('ta-adult', { code: 'A1', cefr: 'A1', title: 'First conversations', description: 'Introduce yourself, who and where, என்னிடம், likes, saying no, everyday verbs, questions, ordering food, directions and the time.', canDo: ['I can introduce myself politely with நீங்கள்', 'I can order food and ask the way', 'I can ask and tell the time'] }, proSentenceUnits(true)),
    buildLevel('ta-adult', { code: 'A2', cefr: 'A2', title: 'Everyday Tamil', description: 'The past tense, shopping, work and travel plans. Coming soon.', canDo: ['I can talk about my last weekend', 'I can handle shops and appointments'], status: 'coming_soon' }, [comingSoonUnit({ title: 'The past: நான் சாப்பிட்டேன்', description: 'நான் போனேன், நான் பார்த்தேன்.', objectives: ['Talk about the past'] }), comingSoonUnit({ title: 'Shopping and appointments', description: 'The market, the doctor and the bank.', objectives: ['Handle everyday errands'] })]),
  ],
  glossary: glossaryFor(ADULT_WORDS),
  phonics: proPhonics,
  placementBankId: adultBank.id,
};

export const tamilPack: ContentPack = {
  manifest: { id: 'ta', version: 1, title: 'Tamil' },
  languages: [{ code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', ttsLocale: 'ta-IN' }],
  courses: [tamilKidsCourse, tamilTeenCourse, tamilAdultCourse],
  placementBanks: [kidsBank, teenBank, adultBank],
};
