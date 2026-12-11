/**
 * Copy used by the exercise renderers, the players and the writing studio.
 * Plain wording. Kids strings are short and encouraging. Shared keys live in src/i18n/ui.en.ts.
 */
import { t } from '@/i18n/ui.en';

export const copy = {
  check: t('learn.check'),
  continue: t('common.continue'),
  finish: 'Finish',
  dontKnow: t('placement.dontKnow'),

  leave: { title: 'Leave this lesson?', body: 'Your answers in this lesson will not be saved.', stay: 'Keep going', go: 'Leave' },
  leaveKids: { title: 'Stop playing?', body: '', stay: 'Keep playing', go: 'Leave' },
  leaveTest: { title: 'Leave this test?', body: 'Your answers will not be saved.', stay: 'Keep going', go: 'Leave' },
  closeLesson: 'Close lesson',

  prompts: {
    fillBlank: 'Fill in the blank',
    typeAnswer: 'Type your answer',
    translate: 'Translate this sentence',
    buildSentence: 'Put the words in order',
    tapWords: 'Tap the words to build the sentence',
    tapLetters: 'Tap the letters to spell the word',
    listenTap: 'Listen, then tap the picture',
    listenPick: 'Listen, then choose the word',
    chooseSound: 'Which letter makes this sound?',
    findMistake: 'Tap the word that is wrong',
    matchSynonym: 'Match the words with a similar meaning',
    matchAntonym: 'Match the opposites',
    pairHelp: 'Tap a word on the left, then its partner on the right.',
    tense: 'Rewrite the sentence',
    dictation: 'Listen and type what you hear',
    reading: 'Read the text, then answer',
    listening: 'Listen, then answer',
    writing: 'Writing task',
    conversation: 'Conversation',
    grammar: 'Grammar',
    chooseReply: 'Choose your reply',
    tapPicture: 'Tap the picture',
    traceIt: 'Trace the letter with your finger',
  },

  trace: { hear: 'Hear it', clear: 'Clear', keepGoing: 'Keep going. Follow the dots.', skipHint: 'Tracing is hard to do here. Mark it as done.', markDone: 'Mark as traced' },

  audio: { play: 'Play', slow: 'Play slowly', hear: 'Hear it', hearAnswer: 'Hear the answer', playAgain: 'Play again', playing: 'Playing' },

  pairs: { paired: 'paired with', unpaired: 'not paired yet' },

  error: { correction: 'It should be', tapHint: 'Tap one word.' },

  dictation: { yourAnswer: 'Your answer', check: 'Compare with the text', missing: 'missing', extra: 'extra', mistakes: (n: number) => (n === 1 ? '1 word to fix' : `${n} words to fix`), perfect: 'Every word is right', placeholder: 'Type what you hear' },

  comprehension: { question: (i: number, n: number) => `Question ${i} of ${n}`, transcript: 'Transcript', playScript: 'Play the recording', replay: 'Play again', readAloud: 'Read aloud' },

  writing: {
    open: 'Open the writing studio',
    resume: 'Continue writing',
    draftWords: (n: number) => (n === 1 ? '1 word in your draft' : `${n} words in your draft`),
    noDraft: 'You have not written anything yet.',
    needDraft: 'Write your text in the studio, then come back and press Check.',
    range: (min: number, max: number) => `${min} to ${max} words`,
    paragraphs: (min: number, max: number) => (min === max ? `${min} paragraphs` : `${min} to ${max} paragraphs`),
    checklist: 'Before you finish',
    submitted: (score: number) => `Submitted: ${score} out of 100`,
  },

  speak: {
    say: 'Say it',
    tapMic: 'Tap the microphone and say it',
    tapMicKids: 'Tap the microphone and say it',
    listening: t('speaking.listening'),
    tryAgain: t('speaking.tryAgain'),
    heard: (text: string) => t('speaking.heard', { text }),
    playSlow: t('speaking.playSlow'),
    attempt: (n: number, max: number) => `Try ${n} of ${max}`,
    syllables: 'Say it slowly',
    saidIt: 'I said it',
    skip: 'Skip',
    noMic: t('speaking.noMic'),
    noMicHint: t('speaking.noMic.hint'),
    denied: 'Microphone access is off. You can still practise: say it out loud, then tell us how it went.',
    selfListen: 'Listen to the model, then say it out loud.',
    selfRate: 'How did it go?',
    selfNeedMore: t('speaking.selfAssess.again'),
    passed: 'Well said!',
    passedKids: 'Super! I heard you.',
    missKids: 'Nice try! Listen and say it again.',
    miss: 'Not quite yet. Listen and try again.',
    nothing: 'We did not hear anything. Make sure the microphone is allowed, then try again.',
    tapToSpeak: 'Tap to speak',
    listeningNow: 'Listening... speak now',
    listenBtn: 'Listen',
    slowBtn: 'Slow',
    openSettings: 'Open settings',
    deniedTitle: 'Microphone is blocked',
    deniedHelp: 'To speak to the app, open Settings, tap Permissions, then Microphone, and choose Allow. Or practise without it: say it out loud, then tap I said it.',
    unavailableHelp: 'Speech recognition is not working on this phone right now. You can still practise: say it out loud, then tap I said it.',
    scoreLabel: (pct: number) => `Pronunciation score ${pct} out of 100`,
    wordOk: 'clear',
    wordClose: 'almost',
    wordMissed: 'needs practice',
    wordExtra: 'extra word',
    tapCheck: 'Tap Check to move on.',
  },

  results: {
    title: t('learn.result.title'),
    titleKids: 'You did it!',
    accuracy: (pct: number) => t('learn.result.accuracy', { pct }),
    xp: (n: number) => t('learn.result.xp', { n }),
    mistakes: 'Words to review',
    noMistakes: 'No mistakes. Nicely done.',
    yourAnswer: 'Answer',
    next: 'Next lesson',
    back: 'Back to the course',
    backKids: 'Back to the map',
    retry: 'Practise again',
    stars: (n: number) => (n === 1 ? '1 star' : `${n} stars`),
    newSticker: 'New sticker',
    cheer: ['Good try! Let us play it again.', 'Nice work!', 'Well done! Two stars!', 'Amazing! Three stars!'],
  },

  testout: {
    intro: (kind: 'unit' | 'level') => (kind === 'unit' ? t('testout.unit') : t('testout.level')),
    passMark: (pct: number) => t('testout.passMark', { pct }),
    start: 'Start the test',
    passed: t('testout.passed'),
    failedTitle: 'Not this time',
    failed: (minutes: number) => t('testout.failed', { minutes }),
    cooldown: (minutes: number) => t('testout.cooldown', { minutes }),
    unlocked: 'Marked as done',
    empty: 'There are no test questions for this part yet.',
    score: (pct: number) => `Your score: ${pct}%`,
    unknown: 'We could not find this part of the course.',
    review: t('learn.quiz.review'),
  },

  notReady: { title: 'This lesson is not ready yet', body: 'Please pick another one.', back: 'Go back' },
  unsupported: 'This exercise is not supported in this version of the app.',
} as const;

/** Human readable tense names for tense_transform. */
export function tenseLabel(tense: string): string {
  const s = tense.replace(/_/g, ' ');
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Human readable genre names for the writing studio. */
export function genreLabel(genre: string): string {
  const map: Record<string, string> = {
    paragraph: 'Paragraph',
    narrative: 'Story',
    descriptive: 'Description',
    persuasive: 'Persuasive essay',
    opinion: 'Opinion essay',
    expository: 'Explanatory essay',
    email_informal: 'Informal email',
    email_formal: 'Formal email',
    formal_letter: 'Formal letter',
    report: 'Report',
  };
  return map[genre] ?? genre.replace(/_/g, ' ');
}
