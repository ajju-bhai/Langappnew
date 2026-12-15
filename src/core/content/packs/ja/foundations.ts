import type { ExerciseDraft, Level } from '../../types';
import { buildLevel, ex, lesson, place, unit, type LessonDraft, type UnitDraft } from '../en/builders';
import { take, withImage } from '../en/kids/helpers';
import { HIRAGANA, KANJI, KATAKANA, SOUNDS, type JaKana, type JaKanji, type JaSound } from './data';

/**
 * Foundations: every Japanese learner starts here, adults included. First hiragana (the 46 basic letters, the two dots
 * and the circle, small letters), then katakana (the same sounds, used for words from other languages, with the long
 * line ー), then a first handful of picture-like kanji. Kids learn with pictures and sound; teens and adults also get
 * short explanations, listening drills and typing in kana or romaji.
 */

const KN = Object.fromEntries([...HIRAGANA, ...KATAKANA].map((k) => [k.kana, k])) as Record<string, JaKana>;
const S = Object.fromEntries(SOUNDS.map((s) => [s.grapheme, s])) as Record<string, JaSound>;
const KJ = Object.fromEntries(KANJI.map((k) => [k.kanji, k])) as Record<string, JaKanji>;
const HIRA_IMAGES = Array.from(new Set(HIRAGANA.map((k) => k.imageId)));
const KATA_IMAGES = Array.from(new Set(KATAKANA.map((k) => k.imageId)));
const SOUND_IMAGES = Array.from(new Set(SOUNDS.map((s) => s.imageId)));
const KANJI_IMAGES = Array.from(new Set(KANJI.map((k) => k.imageId)));

const isKata = (k: string) => /[\u30a0-\u30ff]/.test(k);

/** Kana that look alike, so a "which letter" question teaches the hard choice. Never two kana said the same. */
const LOOKALIKE: Record<string, [string, string]> = {
  あ: ['お', 'め'], い: ['り', 'こ'], う: ['つ', 'ら'], え: ['ん', 'そ'], お: ['あ', 'む'],
  か: ['や', 'わ'], き: ['さ', 'ち'], く: ['へ', 'し'], け: ['は', 'に'], こ: ['い', 'に'],
  さ: ['ち', 'き'], し: ['つ', 'く'], す: ['む', 'お'], せ: ['や', 'さ'], そ: ['て', 'ろ'],
  た: ['な', 'に'], ち: ['さ', 'ら'], つ: ['う', 'し'], て: ['そ', 'と'], と: ['て', 'こ'],
  な: ['た', 'は'], に: ['こ', 'た'], ぬ: ['め', 'の'], ね: ['れ', 'わ'], の: ['め', 'ぬ'],
  は: ['ほ', 'け'], ひ: ['く', 'し'], ふ: ['う', 'ら'], へ: ['く', 'し'], ほ: ['は', 'ま'],
  ま: ['ほ', 'も'], み: ['る', 'ゆ'], む: ['す', 'お'], め: ['ぬ', 'あ'], も: ['し', 'ま'],
  や: ['か', 'せ'], ゆ: ['よ', 'み'], よ: ['ゆ', 'ま'],
  ら: ['う', 'ち'], り: ['い', 'け'], る: ['ろ', 'み'], れ: ['ね', 'わ'], ろ: ['る', 'そ'],
  わ: ['ね', 'れ'], を: ['ち', 'き'], ん: ['え', 'そ'],
  ア: ['マ', 'ヤ'], イ: ['ト', 'ノ'], ウ: ['ワ', 'フ'], エ: ['ユ', 'コ'], オ: ['ホ', 'ス'],
  カ: ['ヤ', 'ケ'], キ: ['チ', 'モ'], ク: ['ケ', 'タ'], ケ: ['ク', 'ナ'], コ: ['ユ', 'ロ'],
  サ: ['セ', 'ヤ'], シ: ['ツ', 'ミ'], ス: ['ヌ', 'フ'], セ: ['サ', 'ヒ'], ソ: ['ン', 'リ'],
  タ: ['ク', 'ヌ'], チ: ['テ', 'キ'], ツ: ['シ', 'ソ'], テ: ['チ', 'ラ'], ト: ['イ', 'ヒ'],
  ナ: ['メ', 'ケ'], ニ: ['コ', 'エ'], ヌ: ['ス', 'メ'], ネ: ['ホ', 'ス'], ノ: ['ソ', 'メ'],
  ハ: ['ヘ', 'ル'], ヒ: ['セ', 'ヘ'], フ: ['ウ', 'ラ'], ヘ: ['ハ', 'ヒ'], ホ: ['ネ', 'オ'],
  マ: ['ア', 'ム'], ミ: ['シ', 'ニ'], ム: ['マ', 'ヌ'], メ: ['ヌ', 'ナ'], モ: ['キ', 'ヨ'],
  ヤ: ['セ', 'カ'], ユ: ['コ', 'エ'], ヨ: ['コ', 'モ'],
  ラ: ['テ', 'フ'], リ: ['ソ', 'ハ'], ル: ['ハ', 'レ'], レ: ['ル', 'ム'], ロ: ['コ', 'ユ'],
  ワ: ['ウ', 'フ'], ン: ['ソ', 'シ'],
};

const wordFace = (k: JaKana) => `${k.kana}  ${k.word}`;
const sameSound = (a: string, b: string) => KN[a]!.sound === KN[b]!.sound;

/** Two look-alike kana for `kana` that do not appear in `word`, so a "which letter" question has one answer. */
function kanaNotIn(kana: string, word: string, seed: number): string[] {
  const own = LOOKALIKE[kana]!.filter((c) => !word.includes(c) && !sameSound(c, kana));
  if (own.length >= 2) return own;
  const pool = (isKata(kana) ? KATAKANA : HIRAGANA).map((k) => k.kana).filter((c) => c !== kana && !own.includes(c) && !word.includes(c) && !sameSound(c, kana));
  return [...own, ...take(pool, 2 - own.length, seed)];
}

// ------------------------------------------------------------------ kids: hiragana and katakana (K1, K2)

interface KidsUnitSpec {
  title: string;
  description: string;
  imageId: string;
  groups: string[][];
}

const KIDS_HIRAGANA_UNITS: KidsUnitSpec[] = [
  { title: 'あ to こ', description: 'Meet あ, い, う, え, お and the か row. Hear each one and find its picture.', imageId: 'rain', groups: [['あ', 'い'], ['う', 'え', 'お'], ['か', 'き'], ['く', 'け', 'こ']] },
  { title: 'さ to と', description: 'The さ row and the た row: さ, し, す, せ, そ, た, ち, つ, て, と.', imageId: 'fish', groups: [['さ', 'し'], ['す', 'せ', 'そ'], ['た', 'ち'], ['つ', 'て', 'と']] },
  { title: 'な to ほ', description: 'The な row and the は row: な, に, ぬ, ね, の, は, ひ, ふ, へ, ほ.', imageId: 'cat', groups: [['な', 'に'], ['ぬ', 'ね', 'の'], ['は', 'ひ'], ['ふ', 'へ', 'ほ']] },
  { title: 'ま to よ', description: 'The ま row and や, ゆ, よ.', imageId: 'mountain', groups: [['ま', 'み'], ['む', 'め', 'も'], ['や', 'ゆ', 'よ']] },
  { title: 'ら to ん', description: 'The ら row, わ, を and ん.', imageId: 'lion', groups: [['ら', 'り'], ['る', 'れ', 'ろ'], ['わ', 'を', 'ん']] },
];

const KIDS_KATAKANA_UNITS: KidsUnitSpec[] = [
  { title: 'ア to コ', description: 'The same sounds in katakana, the letters for words from other languages: アイスクリーム, ケーキ.', imageId: 'ice_cream', groups: [['ア', 'イ', 'ウ'], ['エ', 'オ'], ['カ', 'キ', 'ク'], ['ケ', 'コ']] },
  { title: 'サ to ト', description: 'サ, シ, ス, セ, ソ, タ, チ, ツ, テ, ト.', imageId: 'taxi', groups: [['サ', 'シ', 'ス'], ['セ', 'ソ'], ['タ', 'チ', 'ツ'], ['テ', 'ト']] },
  { title: 'ナ to ホ', description: 'ナ, ニ, ヌ, ネ, ノ, ハ, ヒ, フ, ヘ, ホ.', imageId: 'banana', groups: [['ナ', 'ニ', 'ヌ'], ['ネ', 'ノ'], ['ハ', 'ヒ', 'フ'], ['ヘ', 'ホ']] },
  { title: 'マ to ン', description: 'マ to ヨ, the ラ row, ワ and ン.', imageId: 'robot', groups: [['マ', 'ミ', 'ム'], ['メ', 'モ'], ['ヤ', 'ユ', 'ヨ'], ['ラ', 'リ', 'ル'], ['レ', 'ロ'], ['ワ', 'ン']] },
];

function kidsKanaLesson(group: string[], n: number, taught: string[]): LessonDraft {
  const letters = group.map((g) => KN[g]!);
  const images = isKata(group[0]!) ? KATA_IMAGES : HIRA_IMAGES;
  const exs: ExerciseDraft[] = [];
  letters.forEach((l, i) => {
    exs.push(ex.phonicsLearn(l.kana));
    if ((n + i) % 2 === 0) exs.push(ex.pictureMatch(l.word, l.imageId, take(images, 2, n * 3 + i, [l.imageId]), (n + i) % 3));
    else exs.push(ex.listenTap(l.word, l.imageId, take(images, 2, n * 3 + i + 5, [l.imageId]), (n + i) % 3));
  });
  // Pick the letter you hear: once against its partners (the hard one), once against letters from earlier lessons.
  letters.slice(0, 2).forEach((l, i) => {
    const pool = (i === 0 ? group.filter((g) => g !== l.kana) : taught.filter((t) => !group.includes(t))).filter((x) => !sameSound(x, l.kana));
    const extra = LOOKALIKE[l.kana]!.filter((c) => !pool.includes(c) && !sameSound(c, l.kana));
    const others = take(pool.length >= 2 ? pool : [...pool, ...extra], 2, n + i, [l.kana]);
    exs.push({ ...ex.phonicsPick(l.kana, place(l.kana, others, (n + i) % 3).list), explanation: `That is ${l.kana} (${l.roman}), as in ${l.word}.` });
  });
  const say = letters[n % letters.length]!;
  exs.push(ex.speakWord(say.word, { display: wordFace(say), imageId: say.imageId, acceptAlso: [say.wordRoman] }));
  return lesson({ title: group.join(' and '), objectives: [`Hear and say ${group.join(', ')}`, 'Match each letter to a picture word'], skill: 'phonics', words: letters.map((l) => l.word) }, exs);
}

function kidsKanaReview(letters: string[], n: number): LessonDraft {
  const exs: ExerciseDraft[] = [];
  letters.slice(0, 4).forEach((g, i) => exs.push(ex.phonicsPick(g, place(g, take(letters, 2, i + 1, [g, ...letters.filter((x) => x !== g && sameSound(x, g))]), (i + n) % 3).list)));
  letters.slice(-4).forEach((g, i) => {
    const l = KN[g]!;
    const pool = Array.from(new Set(letters.map((x) => KN[x]!.imageId)));
    exs.push(ex.listenTap(l.word, l.imageId, take(pool, 2, i + n, [l.imageId]), (i + n) % 3));
  });
  const s = KN[letters[n % letters.length]!]!;
  exs.push(ex.speakWord(s.word, { display: wordFace(s), imageId: s.imageId, acceptAlso: [s.wordRoman] }));
  return lesson({ title: 'Letter party', objectives: ['Hear a letter and find it', 'Hear a word and find its picture'], skill: 'listening' }, exs);
}

function kidsKanaUnits(specs: KidsUnitSpec[], start: number): UnitDraft[] {
  const taught: string[] = [];
  let n = start;
  return specs.map((u) => {
    const lessons = u.groups.map((g) => {
      taught.push(...g);
      return kidsKanaLesson(g, n++, [...taught]);
    });
    lessons.push(kidsKanaReview(u.groups.flat(), n++));
    return unit({ title: u.title, description: u.description, objectives: [`Hear and say ${u.groups.flat().join(', ')}`, 'Match each letter to a picture word'], skills: ['phonics', 'listening', 'speaking'], imageId: u.imageId }, lessons);
  });
}

// Two dots, the circle and small letters: kids lessons with three sounds each.

function kidsSoundLesson(gs: string[], title: string, n: number): LessonDraft {
  const sounds = gs.map((g) => S[g]!);
  const exs: ExerciseDraft[] = [];
  sounds.forEach((s, i) => {
    exs.push(ex.phonicsLearn(s.grapheme));
    if (i % 2 === 0) exs.push(ex.listenTap(s.word, s.imageId, take(SOUND_IMAGES, 2, n + i, [s.imageId]), (n + i) % 3));
    else exs.push(ex.pictureMatch(s.word, s.imageId, take(SOUND_IMAGES, 2, n + i + 4, [s.imageId]), (n + i) % 3));
  });
  const [a, c] = [sounds[0]!, sounds[sounds.length - 1]!];
  const pool = SOUNDS.map((s) => s.grapheme).filter((g) => g !== 'っ' && g !== 'ー');
  if (a.grapheme !== 'っ' && a.grapheme !== 'ー') exs.push({ ...ex.phonicsPick(a.grapheme, place(a.grapheme, take(pool, 2, n * 3 + 1, [a.grapheme]), n % 3).list), explanation: `${a.grapheme} as in ${a.word}.` });
  exs.push(ex.speakWord(a.word, { display: a.word, imageId: a.imageId, acceptAlso: [a.wordRoman] }));
  exs.push(ex.speakWord(c.word, { display: c.word, imageId: c.imageId, acceptAlso: [c.wordRoman] }));
  return lesson({ title, objectives: [`Hear and say ${gs.join(', ')}`, 'Find each one in a picture word'], skill: 'phonics', words: sounds.map((s) => s.word) }, exs);
}

/** Little words a child can now read in hiragana. */
const LITTLE_WORDS: Array<[string, string, string]> = [
  ['いぬ', 'dog', 'inu'], ['ねこ', 'cat', 'neko'], ['さかな', 'fish', 'sakana'], ['りんご', 'apple', 'ringo'], ['くるま', 'car', 'kuruma'], ['ほし', 'star', 'hoshi'],
];

function kidsLittleWords(): LessonDraft {
  const ids = LITTLE_WORDS.map(([, img]) => img);
  return lesson({ title: 'I can read!', objectives: ['Read little words in hiragana', 'Hear a word and find its picture'], skill: 'reading', words: LITTLE_WORDS.map(([w]) => w) }, [
    withImage(ex.grammarNote('Letters make words', 'Put letters together and you can read words!\n\n- **い + ぬ = いぬ** (dog)\n- **ね + こ = ねこ** (cat)\n- **さ + か + な = さかな** (fish)\n\nEach letter is one beat. Clap them: さ-か-な!'), 'cat'),
    ...LITTLE_WORDS.map(([word, img], i) => ex.pictureMatch(word, img, take(ids, 2, i + 1, [img]), i % 3)),
    ex.speakWord('いぬ', { display: 'いぬ', imageId: 'dog', acceptAlso: ['inu', '犬'] }),
    ex.speakWord('さかな', { display: 'さかな', imageId: 'fish', acceptAlso: ['sakana', '魚'] }),
  ]);
}

function kidsSoundsReview(): LessonDraft {
  const gs = ['が', 'ぞ', 'で', 'ぶ', 'ぱ', 'しゃ'];
  return lesson({ title: 'Dots party', objectives: ['Hear a sound and find it', 'Say picture words'], skill: 'listening' }, [
    ...gs.slice(0, 4).map((g, i) => ex.phonicsPick(g, place(g, take(gs, 2, i + 1, [g]), i % 3).list)),
    ...gs.slice(2).map((g, i) => {
      const s = S[g]!;
      return ex.listenTap(s.word, s.imageId, take(SOUND_IMAGES, 2, i + 2, [s.imageId]), (i + 1) % 3);
    }),
    ex.speakWord(S['ぶ']!.word, { display: S['ぶ']!.word, imageId: S['ぶ']!.imageId, acceptAlso: [S['ぶ']!.wordRoman] }),
  ]);
}

export function kidsHiraganaLevel(courseId: string): Level {
  const units = kidsKanaUnits(KIDS_HIRAGANA_UNITS, 0);
  units.push(
    unit({ title: 'てんてん and まる', description: 'Two little dots and a little circle change the sound: か becomes が, は becomes ぱ. Then small letters.', objectives: ['Hear the two dots and the circle', 'Read small っ, ゃ, ゅ and ょ'], skills: ['phonics', 'listening', 'speaking'], imageId: 'school' }, [
      kidsSoundLesson(['が', 'ぞ', 'で'], 'が, ぞ, で', 0),
      kidsSoundLesson(['ぶ', 'ぱ', 'ぽ'], 'ぶ, ぱ, ぽ', 1),
      kidsLittleWords(),
      kidsSoundLesson(['しゃ', 'ちゃ', 'っ'], 'Little letters: しゃ, ちゃ, っ', 2),
      kidsSoundLesson(['きょ', 'ぎゅ', 'ー'], 'きょ, ぎゅ and the long line', 3),
      kidsSoundsReview(),
    ]),
  );
  return buildLevel(courseId, { code: 'K1', cefr: 'PRE_A1', title: 'ひらがな', description: 'Hiragana from あ to ん, with first picture words, then the two dots, the circle and small letters.', canDo: ['I can say every hiragana letter', 'I can match a letter to a picture word', 'I can read little words like いぬ and ねこ'] }, units);
}

export function kidsKatakanaLevel(courseId: string): Level {
  return buildLevel(courseId, { code: 'K2', cefr: 'PRE_A1', title: 'カタカナ', description: 'Katakana from ア to ン: the same sounds, written for words like ケーキ, パン and ロボット.', canDo: ['I can say every katakana letter', 'I can read words like ケーキ and パン', 'I know the long line ー'] }, kidsKanaUnits(KIDS_KATAKANA_UNITS, 40));
}

// ------------------------------------------------------------------ kids: first kanji (K5)

const KIDS_KANJI_GROUPS: Array<{ title: string; kanji: string[] }> = [
  { title: '一, 二, 三', kanji: ['一', '二', '三'] },
  { title: '日, 月, 山', kanji: ['日', '月', '山'] },
  { title: '木, 火, 水', kanji: ['木', '火', '水'] },
  { title: '人, 口, 目, 手', kanji: ['人', '口', '目', '手'] },
];

function kidsKanjiLesson(group: string[], title: string, n: number): LessonDraft {
  const ks = group.map((g) => KJ[g]!);
  const exs: ExerciseDraft[] = [withImage(ex.grammarNote('Picture letters', `Kanji are letters that started as little pictures.\n\n${ks.map((k) => `- **${k.kanji}** (${k.reading}): ${k.kidsHint}`).join('\n')}`), ks[0]!.imageId)];
  ks.forEach((k, i) => {
    exs.push(ex.phonicsLearn(k.kanji));
    exs.push(ex.pictureMatch(k.kanji, k.imageId, take(KANJI_IMAGES, 2, n * 4 + i, [k.imageId]), (n + i) % 3, k.reading));
  });
  const first = ks[0]!;
  exs.push({ ...ex.phonicsPick(first.kanji, place(first.kanji, group.filter((g) => g !== first.kanji).slice(0, 2), n % 3).list), explanation: `${first.kanji} is ${first.reading}, ${first.meaning}.` });
  const s = ks[ks.length - 1]!;
  exs.push(ex.speakWord(s.reading, { display: `${s.kanji}  ${s.reading}`, imageId: s.imageId, acceptAlso: [s.kanji, s.roman] }));
  return lesson({ title, objectives: [`Read ${group.join(', ')}`, 'Match each kanji to its picture'], skill: 'reading', words: ks.map((k) => k.reading) }, exs);
}

function kidsKanjiReview(): LessonDraft {
  const all = ['一', '二', '三', '日', '月', '山', '木', '火', '水', '人', '口', '目'];
  const exs: ExerciseDraft[] = [];
  ['山', '月', '木', '三', '目'].forEach((g, i) => {
    const k = KJ[g]!;
    exs.push(withImage(ex.mcAnswer('Which kanji goes with the picture?', k.kanji, take(all, 2, i + 3, [k.kanji, ...all.filter((x) => KJ[x]!.imageId === k.imageId)]), i % 3), k.imageId));
  });
  ['日', '火', '口'].forEach((g, i) => {
    const k = KJ[g]!;
    exs.push(ex.listenTap(k.reading, k.imageId, take(KANJI_IMAGES, 2, i + 9, [k.imageId]), (i + 1) % 3));
  });
  exs.push(ex.speakWord('やま', { display: '山  やま', imageId: 'mountain', acceptAlso: ['山', 'yama'] }));
  return lesson({ title: 'Kanji party', objectives: ['Remember your first kanji'], skill: 'reading' }, exs);
}

export function kidsKanjiLevel(courseId: string): Level {
  const lessons = KIDS_KANJI_GROUPS.map((g, i) => kidsKanjiLesson(g.kanji, g.title, i));
  return buildLevel(courseId, { code: 'K5', cefr: 'A1', title: 'はじめての かんじ', description: 'First kanji: picture letters like 山 (mountain), 日 (sun) and 木 (tree).', canDo: ['I can read 一, 二 and 三', 'I can read 山, 日, 月 and 木', 'I can find the picture for a kanji'] }, [
    unit({ title: 'Numbers and nature', description: '一, 二, 三, and the sun, the moon and a mountain.', objectives: ['Read number kanji', 'Read nature kanji'], skills: ['reading', 'listening'], imageId: 'mountain' }, [lessons[0]!, lessons[1]!]),
    unit({ title: 'Trees, fire and me', description: '木, 火, 水, and a person, a mouth, an eye and a hand.', objectives: ['Read more picture kanji'], skills: ['reading', 'speaking'], imageId: 'tree' }, [lessons[2]!, lessons[3]!, kidsKanjiReview()]),
  ]);
}

// ------------------------------------------------------------------ teens and adults: kana

const PRO_HIRAGANA: Array<{ title: string; letters: string[]; note: string }> = [
  { title: 'Vowels: あ い う え お', letters: ['あ', 'い', 'う', 'え', 'お'], note: 'Japanese has five vowels, always said the same way: a (father), i (see), u (food, lips relaxed), e (pet), o (hot). Every other hiragana is a consonant plus one of them.' },
  { title: 'The か row: か き く け こ', letters: ['か', 'き', 'く', 'け', 'こ'], note: 'Each row is one consonant with the five vowels in the same order: ka ki ku ke ko. Learn the rows and you have learned the whole chart.' },
  { title: 'The さ row: さ し す せ そ', letters: ['さ', 'し', 'す', 'せ', 'そ'], note: 'One sound breaks the pattern: し is "shi", not "si". At the end of です and ます the u of す is almost silent.' },
  { title: 'The た row: た ち つ て と', letters: ['た', 'ち', 'つ', 'て', 'と'], note: 'Two sounds break the pattern: ち is "chi" and つ is "tsu".' },
  { title: 'The な row: な に ぬ ね の', letters: ['な', 'に', 'ぬ', 'ね', 'の'], note: 'Watch the look-alikes: ぬ (nu) has a loop at the end and め (me) does not; ね (ne) ends in a loop, れ (re) kicks out and わ (wa) curves.' },
  { title: 'The は row: は ひ ふ へ ほ', letters: ['は', 'ひ', 'ふ', 'へ', 'ほ'], note: 'ふ is a soft "fu", between f and h: blow gently with your lips apart. は is said "wa" when it marks the topic (わたしは), and へ is said "e" when it means "to" a place.' },
  { title: 'The ま row: ま み む め も', letters: ['ま', 'み', 'む', 'め', 'も'], note: 'A row with no surprises: ma mi mu me mo.' },
  { title: 'や ゆ よ, わ を ん', letters: ['や', 'ゆ', 'よ', 'わ', 'を', 'ん'], note: 'The や row has only three letters and the わ row two. を is said "o" and is only used as the little word for the thing you act on. ん is a beat of its own and never starts a word.' },
  { title: 'The ら row: ら り る れ ろ', letters: ['ら', 'り', 'る', 'れ', 'ろ'], note: 'The Japanese r is a quick tap of the tongue behind the top teeth, between an English r, l and d.' },
];

const PRO_KATAKANA: Array<{ title: string; letters: string[]; note: string }> = [
  { title: 'Katakana: ア イ ウ エ オ', letters: ['ア', 'イ', 'ウ', 'エ', 'オ'], note: 'Katakana has the same sounds as hiragana, in sharper shapes. It is used for words from other languages (コーヒー, coffee), names of foreign places and people, and for emphasis, like italics.' },
  { title: 'カ キ ク ケ コ', letters: ['カ', 'キ', 'ク', 'ケ', 'コ'], note: 'Some katakana look like their hiragana: カ and か, キ and き, ヘ and へ. Others do not, so learn them by sight.' },
  { title: 'サ シ ス セ ソ', letters: ['サ', 'シ', 'ス', 'セ', 'ソ'], note: 'The famous look-alikes: シ (shi) and ツ (tsu), ソ (so) and ン (n). In シ and ン the long stroke sweeps up from the bottom left; in ツ and ソ it sweeps down from the top.' },
  { title: 'タ チ ツ テ ト', letters: ['タ', 'チ', 'ツ', 'テ', 'ト'], note: 'タ (ta) has an extra line inside that ク (ku) does not.' },
  { title: 'ナ ニ ヌ ネ ノ', letters: ['ナ', 'ニ', 'ヌ', 'ネ', 'ノ'], note: 'ノ is a single stroke. ヌ looks like ス with an extra stroke.' },
  { title: 'ハ ヒ フ ヘ ホ', letters: ['ハ', 'ヒ', 'フ', 'ヘ', 'ホ'], note: 'Words borrowed from English that start with h or f often use this row: ハンバーガー (hamburger), フォーク (fork).' },
  { title: 'マ ミ ム メ モ', letters: ['マ', 'ミ', 'ム', 'メ', 'モ'], note: 'ミ is three little strokes, like ミルク (milk) pouring.' },
  { title: 'ヤ ユ ヨ, ワ ン', letters: ['ヤ', 'ユ', 'ヨ', 'ワ', 'ン'], note: 'ヲ exists but is almost never used. ン ends many borrowed words: パン (bread), レストラン (restaurant).' },
  { title: 'ラ リ ル レ ロ', letters: ['ラ', 'リ', 'ル', 'レ', 'ロ'], note: 'English l and r both become this row: ライオン (lion), レモン (lemon), ロボット (robot).' },
];

function kanaNote(title: string, letters: string[], note: string, adult: boolean, kata: boolean): ExerciseDraft {
  const lines = letters.map((g) => `- **${g}** (${KN[g]!.roman}): *${KN[g]!.word}* (${KN[g]!.wordRoman}) means ${KN[g]!.meaning}.`);
  const intro = kata
    ? adult
      ? 'Japanese is written with three scripts at once: hiragana for grammar and native words, katakana for borrowed words, and kanji for the meaning-carrying parts. You now know hiragana; katakana uses the very same sound chart.'
      : 'Katakana is the second kana: the same sounds as hiragana, used for words from other languages.'
    : adult
      ? 'Japanese starts with hiragana: 46 letters, each one a beat (a vowel, or a consonant and a vowel). With hiragana you can write every Japanese word, so it comes first. You can type answers in hiragana or in romaji (English letters).'
      : 'Hiragana is the first Japanese script: 46 letters, each one a beat. Learn them and you can read and write any Japanese word.';
  return ex.grammarNote(title, `${intro}\n\n${note}\n\n${lines.join('\n')}`);
}

function proKanaLesson(group: { title: string; letters: string[]; note: string }, n: number, adult: boolean): LessonDraft {
  const letters = group.letters;
  const kata = isKata(letters[0]!);
  const exercises: ExerciseDraft[] = [kanaNote(group.title, letters, group.note, adult, kata)];
  letters.forEach((g, i) => {
    exercises.push(ex.phonicsLearn(g));
    if (i % 2 === 0 || i === letters.length - 1) {
      exercises.push({ ...ex.soundPick(g, place(g, LOOKALIKE[g]!, (i + n) % 3).list, 'Which letter do you hear?'), explanation: `That is ${g} (${KN[g]!.roman}), as in ${KN[g]!.word}.` });
    }
  });
  const named = KN[letters[(n + 1) % letters.length]!]!;
  const starts = named.word.startsWith(named.kana);
  exercises.push(ex.mcAnswer(`Which letter ${starts ? 'starts' : 'do you see in'} "${named.word}" (${named.wordRoman}, ${named.meaning})?`, named.kana, kanaNotIn(named.kana, named.word, n), n % 3));
  const spoken = KN[letters[(n + 2) % letters.length]!]!;
  exercises.push(ex.speakWord(spoken.word, { display: spoken.word, imageId: spoken.imageId, translation: spoken.meaning, acceptAlso: [spoken.wordRoman] }));
  const dict = KN[letters[(n + 3) % letters.length]!]!;
  exercises.push(ex.dictation(dict.word, [dict.word, dict.wordRoman]));
  return lesson({ title: group.title, objectives: [`Read and say ${letters.join(', ')}`, 'Recognise each letter by ear'], skill: 'phonics', words: letters.map((g) => KN[g]!.word) }, exercises);
}

function proDakutenLesson(adult: boolean): LessonDraft {
  return lesson({ title: 'Two dots and a circle', objectives: ['Read てんてん and まる', 'Hear voiced sounds'], skill: 'phonics', words: ['がっこう', 'ぞう', 'ぶどう'] }, [
    ex.grammarNote('てんてん and まる', `Two little dots (**゛**, called てんてん) make a sound voiced, and a little circle (**゜**, まる) turns h into p:\n\n- **か → が** (ka → ga): がっこう, school\n- **さ → ざ** (sa → za), and **し → じ** (shi → ji): ぞう, elephant\n- **た → だ** (ta → da): でんしゃ, train\n- **は → ば** (ha → ba) and **は → ぱ** (ha → pa): ぶどう, grapes; ぱんだ, panda\n\nThat is 25 new sounds with nothing new to memorise.${adult ? ' ぢ and づ exist but are rare; ji and zu are nearly always じ and ず.' : ''}`),
    ex.phonicsLearn('が'),
    ex.phonicsLearn('ぞ'),
    ex.phonicsLearn('で'),
    ex.phonicsLearn('ぶ'),
    ex.phonicsLearn('ぱ'),
    ex.soundPick('が', ['か', 'が', 'こ'], 'Which do you hear?'),
    ex.soundPick('ぶ', ['ふ', 'ぷ', 'ぶ'], 'Which do you hear? Two dots or a circle?'),
    ex.mcAnswer('What do the two dots do to か?', 'make it が (ga)', ['make it long', 'make it silent'], 0),
    ex.mcAnswer('How do you read "ぱんだ"?', 'panda', ['banda', 'handa'], 1),
    ex.typeAnswer('Write "elephant" in Japanese (hiragana or romaji).', ['ぞう', 'zou', 'zoo', '象']),
    ex.dictation('ぶどう', ['ぶどう', 'budou', 'budo']),
    ex.speakWord('がっこう', { display: 'がっこう', translation: 'school', imageId: 'school', acceptAlso: ['gakkou', '学校'] }),
  ]);
}

function proSmallLesson(adult: boolean): LessonDraft {
  return lesson({ title: 'Small letters: っ, ゃ, ゅ, ょ', objectives: ['Read the small っ', 'Read joined sounds like きょ and しゃ'], skill: 'phonics', words: ['きって', 'でんしゃ', 'とうきょう'] }, [
    ex.grammarNote('Small letters', `Some letters are written small, and that changes how you read them:\n\n- A small **っ** is a tiny pause that doubles the next sound: **きて** (kite, come) but **きって** (kitte, stamp); **がっこう** (gakkou, school).\n- A small **ゃ ゅ ょ** after an i-letter joins with it into one beat: **し + ゃ = しゃ** (sha), **き + ょ = きょ** (kyo), **ぎ + ゅ = ぎゅ** (gyu).\n- **でんしゃ** (densha, train), **おちゃ** (ocha, green tea), **とうきょう** (toukyou, Tokyo).${adult ? '\n\nBig or small changes the word: びよういん (biyouin) is a hair salon, びょういん (byouin) is a hospital.' : ''}`),
    ex.phonicsLearn('っ'),
    ex.phonicsLearn('しゃ'),
    ex.phonicsLearn('ちゃ'),
    ex.phonicsLearn('きょ'),
    ex.phonicsLearn('ぎゅ'),
    ex.soundPick('きって', ['きて', 'きって', 'きいて'], 'Which do you hear? Listen for the little pause.'),
    ex.soundPick('しゃ', ['しや', 'しゃ', 'さ'], 'One beat or two? Which do you hear?'),
    ex.mcAnswer('What does a small っ do?', 'adds a tiny pause and doubles the next sound', ['makes the vowel long', 'is said "tsu"'], 0),
    ex.mcAnswer('How do you read "でんしゃ" (train)?', 'densha', ['denshiya', 'densa'], 2),
    ex.typeAnswer('Write "Tokyo" in hiragana (or romaji).', ['とうきょう', 'toukyou', 'tokyo', '東京']),
    ex.dictation('きって', ['きって', 'kitte', '切手']),
    ex.speakWord('でんしゃ', { display: 'でんしゃ', translation: 'train', imageId: 'train', acceptAlso: ['densha', '電車'] }),
  ]);
}

function proLongLesson(adult: boolean): LessonDraft {
  return lesson({ title: 'Long sounds and little words', objectives: ['Hear long vowels', 'Read は, を and へ as little words'], skill: 'phonics', words: ['おかあさん', 'わたしは', 'ほんを'] }, [
    ex.grammarNote('Long vowels and three special readings', `- A vowel can be held twice as long, and it changes the word: **おばさん** (obasan, aunt), **おばあさん** (obaasan, grandmother). In hiragana you write the extra vowel; long o is usually written with う: **とうきょう**.\n- Three letters are read differently when they are little grammar words:\n  - **は** is said "wa" after the topic: **わたしは** (watashi wa), as for me\n  - **を** is said "o" after the thing you act on: **ほんを よみます**, I read a book\n  - **へ** is said "e" for "to" a place: **がっこうへ いきます**, I go to school${adult ? '\n\nWhile you learn, sentences here have a space between words, as in children\'s books. Real Japanese has no spaces.' : ''}`),
    ex.soundPick('おばあさん', ['おばさん', 'おばあさん'], 'Short or long? Which do you hear?'),
    ex.soundPick('おじいさん', ['おじさん', 'おじいさん'], 'Short or long? Which do you hear?'),
    ex.mcAnswer('In "わたしは がくせいです", the は is said...', 'wa', ['ha', 'ho'], 1),
    ex.mcAnswer('"を" is used...', 'after the thing you act on', ['to start a word', 'for long sounds'], 0),
    ex.mcAnswer('How do you read "おかあさん" (mother)?', 'okaasan', ['okasan', 'okaaasan'], 2),
    ex.typeAnswer('Write "grandmother" in hiragana (or romaji).', ['おばあさん', 'obaasan', 'obasan']),
    ex.dictation('わたしは', ['わたしは', 'watashi wa', 'watashiwa', '私は']),
    ex.speakWord('おかあさん', { display: 'おかあさん', translation: 'mother', imageId: 'mum', acceptAlso: ['okaasan', 'お母さん'] }),
  ]);
}

function proChoonLesson(adult: boolean): LessonDraft {
  return lesson({ title: 'The long line ー and borrowed words', objectives: ['Read the long line ー', 'Read borrowed words'], skill: 'reading', words: ['コーヒー', 'ケーキ', 'スプーン'] }, [
    ex.grammarNote('ー and katakana words', `- In katakana, the line **ー** makes the sound before it long: **ケーキ** (keeki, cake), **コーヒー** (koohii, coffee).\n- Small letters work as in hiragana: **クッキー** (kukkii, cookie), **シャツ** (shatsu, shirt).\n- Borrowed words follow Japanese sounds, with a vowel after almost every consonant: "milk" becomes **ミルク** (miruku).${adult ? ' Read them aloud and many will sound familiar: ホテル, タクシー, レストラン.' : ''}`),
    ex.phonicsLearn('ー'),
    ex.mcAnswer('What does ー do in "ケーキ"?', 'makes the e long', ['adds a pause', 'makes it silent'], 0),
    ex.mcAnswer('"コーヒー" means...', 'coffee', ['cookie', 'copy'], 1),
    ex.mcAnswer('"ミルク" means...', 'milk', ['mirror', 'music'], 2),
    ex.soundPick('ケーキ', ['ケキ', 'ケーキ', 'ケイキ'], 'Which do you hear?'),
    ex.mcAnswer('Which word is "hotel"?', 'ホテル', ['ホール', 'テレビ'], 0),
    ex.typeAnswer('Write "coffee" in katakana (or romaji).', ['コーヒー', 'koohii', 'kohi', 'kouhii']),
    ex.dictation('タクシー', ['タクシー', 'takushii', 'takushi']),
    ex.speakWord('ケーキ', { display: 'ケーキ', translation: 'cake', imageId: 'cake', acceptAlso: ['keeki', 'keki'] }),
  ]);
}

// ------------------------------------------------------------------ teens and adults: first kanji

function proKanjiLesson(title: string, group: string[], n: number, adult: boolean): LessonDraft {
  const ks = group.map((g) => KJ[g]!);
  const note = ks.map((k) => `- **${k.kanji}** (${k.reading}, ${k.roman}): ${k.meaning}. ${k.hint}`).join('\n');
  const intro = adult
    ? 'Kanji carry meaning. Most have more than one reading, and the reading depends on the word; here you meet each with its most common one. You do not need kanji to type answers: kana or romaji is always fine.'
    : 'Kanji are letters that carry meaning, and many started as pictures. Here is a first handful.';
  const exs: ExerciseDraft[] = [ex.grammarNote(title, `${intro}\n\n${note}`)];
  ks.forEach((k) => exs.push(ex.phonicsLearn(k.kanji)));
  ks.slice(0, 2).forEach((k, i) => {
    const pool = KANJI.filter((x) => x.kanji !== k.kanji && x.meaning !== k.meaning).map((x) => x.meaning);
    exs.push(ex.mcAnswer(`What does ${k.kanji} mean?`, k.meaning, take(pool, 2, n * 3 + i), (n + i) % 3));
  });
  const ask = ks[ks.length - 1]!;
  exs.push(ex.mcAnswer(`Which kanji means "${ask.meaning}"?`, ask.kanji, take(KANJI.map((x) => x.kanji), 2, n + 7, [ask.kanji, ...KANJI.filter((x) => x.meaning === ask.meaning).map((x) => x.kanji)]), (n + 1) % 3));
  const read = ks[1 % ks.length]!;
  exs.push(ex.mcAnswer(`How do you read ${read.kanji}?`, read.reading, take(KANJI.map((x) => x.reading), 2, n + 11, [read.reading]), (n + 2) % 3));
  const typed = ks[0]!;
  exs.push(ex.typeAnswer(`Write "${typed.meaning.split(',')[0]}" in Japanese (kanji, kana or romaji).`, [typed.kanji, typed.reading, typed.roman]));
  const dict = ks[ks.length - 1]!;
  exs.push(ex.dictation(dict.reading, [dict.reading, dict.kanji, dict.roman]));
  exs.push(ex.speakWord(read.reading, { display: `${read.kanji}  ${read.reading}`, imageId: read.imageId, translation: read.meaning, acceptAlso: [read.kanji, read.roman] }));
  return lesson({ title, objectives: [`Read ${group.join(', ')}`, 'Know what each one means'], skill: 'reading', words: ks.map((k) => k.reading) }, exs);
}

/** Teen (T1) or adult (H1): hiragana, start to finish. */
export function proHiraganaLevel(courseId: string, code: string, adult: boolean): Level {
  const lessons = PRO_HIRAGANA.map((g, i) => proKanaLesson(g, i, adult));
  return buildLevel(courseId, { code, cefr: 'PRE_A1', title: 'Hiragana', description: 'Start at the very beginning: all 46 hiragana, the two dots and the circle, small letters and long sounds.', canDo: ['I can read and say every hiragana letter', 'I can read が, ぱ, しゃ and きって', 'I can read は, を and へ as little words'] }, [
    unit({ title: 'あ to そ', description: 'The vowels, the か row and the さ row.', objectives: ['Say the five vowels', 'Read the か and さ rows'], skills: ['phonics', 'listening'], imageId: 'rain' }, lessons.slice(0, 3)),
    unit({ title: 'た to ほ', description: 'The た, な and は rows.', objectives: ['Read the た, な and は rows', 'Tell ぬ from め'], skills: ['phonics', 'listening'], imageId: 'cat' }, lessons.slice(3, 6)),
    unit({ title: 'ま to ん', description: 'The ま, や, ら and わ rows, を and ん.', objectives: ['Read the rest of the chart'], skills: ['phonics', 'listening'], imageId: 'mountain' }, lessons.slice(6)),
    unit({ title: 'Dots, small letters and long sounds', description: 'てんてん and まる, small っ and ゃ, long vowels, and は, を and へ as little words.', objectives: ['Read voiced sounds', 'Read joined and long sounds'], skills: ['phonics', 'listening', 'speaking'], imageId: 'school' }, [proDakutenLesson(adult), proSmallLesson(adult), proLongLesson(adult)]),
  ]);
}

/** Teen (T2) or adult (H2): katakana, then first kanji. */
export function proKatakanaKanjiLevel(courseId: string, code: string, adult: boolean): Level {
  const lessons = PRO_KATAKANA.map((g, i) => proKanaLesson(g, i + 20, adult));
  return buildLevel(courseId, { code, cefr: 'PRE_A1', title: 'Katakana and first kanji', description: 'Katakana for borrowed words, the long line ー, then a first handful of kanji: numbers, nature and the body.', canDo: ['I can read and say every katakana letter', 'I can read borrowed words like コーヒー', 'I can read 一, 二, 三, 日, 月, 山, 人 and more'] }, [
    unit({ title: 'ア to ソ', description: 'The vowels, カ row and サ row in katakana.', objectives: ['Read katakana ア to ソ', 'Tell シ from ツ and ソ from ン'], skills: ['phonics', 'listening'], imageId: 'ice_cream' }, lessons.slice(0, 3)),
    unit({ title: 'タ to ホ', description: 'The タ, ナ and ハ rows.', objectives: ['Read katakana タ to ホ'], skills: ['phonics', 'listening'], imageId: 'taxi' }, lessons.slice(3, 6)),
    unit({ title: 'マ to ン', description: 'The rest of katakana and the long line ー.', objectives: ['Read the rest of katakana', 'Read borrowed words'], skills: ['phonics', 'reading'], imageId: 'robot' }, [...lessons.slice(6), proChoonLesson(adult)]),
    unit({ title: 'First kanji', description: 'Picture-like kanji: 一 二 三, 日 月 山 川, 木 火 水, 人 口 目 手.', objectives: ['Read 14 kanji', 'Know what each one means'], skills: ['reading', 'vocabulary'], imageId: 'mountain' }, [
      proKanjiLesson('Numbers: 一 二 三', ['一', '二', '三'], 0, adult),
      proKanjiLesson('Sun, moon, mountain, river', ['日', '月', '山', '川'], 1, adult),
      proKanjiLesson('Tree, fire, water', ['木', '火', '水'], 2, adult),
      proKanjiLesson('Person, mouth, eye, hand', ['人', '口', '目', '手'], 3, adult),
    ]),
  ]);
}

export { HIRAGANA, KATAKANA };
