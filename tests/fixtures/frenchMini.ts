import type { ContentPack } from '../../src/core';
import { buildLevel, ex, lesson, unit } from '../../src/core/content/packs/en/builders';

/**
 * A tiny French pack. It uses the same exercise types and builders as English; the only language-specific
 * code involved is core/lang/fr.ts (elisions, number words, phonetic key).
 */
const level = buildLevel('fr-adult', { code: 'A1', cefr: 'A1', title: 'Les bases', description: 'Premiers mots.', canDo: ['I can greet someone in French.'] }, [
  unit({ title: 'Se présenter', description: 'Dire bonjour et son nom.', objectives: ['Greet people', 'Say your name'], skills: ['vocabulary', 'speaking'] }, [
    lesson({ title: 'Bonjour', objectives: ['Say hello'], skill: 'vocabulary', words: ['bonjour'] }, [
      ex.mc('Comment dit-on "hello" ?', ['Bonjour', 'Merci', 'Au revoir'], 0),
      ex.cloze("J'___ un chat.", 'ai', ['ai', 'es', 'suis']),
      ex.typeAnswer('Écrivez : "I have a dog" (je ... un chien)', ["j'ai un chien", 'je ai un chien']),
      ex.typeAnswer('Écrivez "été" (summer).', ['été']),
      ex.dictation("C'est l'été", ["C'est l'été"]),
      ex.speakSentence("Je m'appelle Anna", { acceptAlso: ['je mappelle anna'] }),
      ex.speakWord('cinq'),
      ex.tiles('I am a student', ['Je', 'suis', 'étudiant'], ['es']),
    ]),
  ]),
]);

export const frenchPack: ContentPack = {
  manifest: { id: 'fr-mini', version: 1, title: 'French mini' },
  languages: [{ code: 'fr', name: 'French', nativeName: 'Français', ttsLocale: 'fr-FR' }],
  courses: [{ id: 'fr-adult', title: 'French for Adults', track: 'adult', sourceLang: 'en', targetLang: 'fr', levels: [level], glossary: [{ word: 'bonjour', pos: 'interjection', meaning: 'hello', example: 'Bonjour, Anna !' }] }],
};
