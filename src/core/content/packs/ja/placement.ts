import type { AgeTrack, Exercise, ExerciseDraft, PlacementBank, PlacementItem, Skill } from '../../types';
import { ex } from '../en/builders';

/**
 * Placement banks for the Japanese courses, easiest stage first. Kids items are all heard or seen, so a child who
 * cannot read yet can answer. The last level of the teen and adult courses is "coming soon" and has no stage.
 */
type Row = [skill: Skill, draft: ExerciseDraft];

function stage(courseId: string, code: string, rows: Row[]) {
  const level = code.toLowerCase();
  return {
    levelCode: code,
    items: rows.map(([skill, draft], i): PlacementItem => {
      const id = `${courseId}.placement.${level}.i${i + 1}`;
      return { id, levelCode: code, skill, exercise: { ...draft, id: `${id}.e1` } as Exercise };
    }),
  };
}

export const kidsBank: PlacementBank = {
  id: 'ja-kids-placement',
  track: 'kids',
  stages: [
    stage('ja-kids', 'K1', [
      ['phonics', ex.phonicsPick('あ', ['お', 'あ', 'め'])],
      ['phonics', ex.phonicsPick('ね', ['ね', 'れ', 'わ'])],
      ['phonics', ex.listenTap('いぬ', 'dog', ['cat', 'fish'], 1)],
      ['phonics', ex.listenTap('つき', 'moon', ['star', 'sun'], 0)],
      ['phonics', ex.pictureMatch('りんご', 'apple', ['lemon', 'orange'], 2)],
      ['phonics', ex.listenTap('ぞう', 'elephant', ['lion', 'panda'], 1)],
    ]),
    stage('ja-kids', 'K2', [
      ['phonics', ex.phonicsPick('ア', ['ア', 'マ', 'ヤ'])],
      ['phonics', ex.phonicsPick('シ', ['ツ', 'シ', 'ミ'])],
      ['phonics', ex.phonicsPick('ン', ['ソ', 'リ', 'ン'])],
      ['listening', ex.listenTap('パン', 'bread', ['cake', 'milk'], 0)],
      ['listening', ex.listenTap('ロボット', 'robot', ['rocket', 'teddy'], 2)],
      ['listening', ex.listenTap('ケーキ', 'cake', ['cookie', 'ice_cream'], 1)],
    ]),
    stage('ja-kids', 'K3', [
      ['vocabulary', ex.listenTap('あか', 'red', ['blue', 'green'], 0)],
      ['vocabulary', ex.listenTap('さん', 'num3', ['num5', 'num8'], 1)],
      ['vocabulary', ex.pictureMatch('ねこ', 'cat', ['dog', 'horse'], 2)],
      ['vocabulary', ex.listenTap('バナナ', 'banana', ['apple', 'egg'], 1)],
      ['vocabulary', ex.listenTap('おとうさん', 'dad', ['mum', 'baby'], 0)],
      ['vocabulary', ex.pictureMatch('さる', 'monkey', ['rabbit', 'cow'], 1)],
    ]),
    stage('ja-kids', 'K4', [
      ['listening', ex.listenTap('これは いぬです。', 'dog', ['cat', 'bird'], 0)],
      ['listening', ex.listenTap('バナナが すき!', 'banana', ['grapes', 'cake'], 2)],
      ['listening', ex.listenTap('これは いえです。', 'house', ['flower', 'fish'], 1)],
      ['listening', ex.soundPick('バイバイ!', ['こんにちは!', 'バイバイ!', 'ありがとう!'], 'What do you hear?')],
      ['listening', ex.listenTap('ぎゅうにゅうが すき!', 'milk', ['bread', 'egg'], 1)],
      ['listening', ex.soundPick('うん、げんき!', ['ありがとう!', 'こんにちは!', 'うん、げんき!'], 'What do you hear?')],
    ]),
    stage('ja-kids', 'K5', [
      ['vocabulary', ex.pictureMatch('山', 'mountain', ['tree', 'water'], 0, 'やま')],
      ['vocabulary', ex.pictureMatch('木', 'tree', ['fire', 'sun'], 1, 'き')],
      ['vocabulary', ex.pictureMatch('日', 'sun', ['moon', 'eye'], 2, 'ひ')],
      ['vocabulary', ex.pictureMatch('三', 'num3', ['num1', 'num2'], 1, 'さん')],
      ['vocabulary', ex.pictureMatch('目', 'eye', ['mouth', 'hand'], 0, 'め')],
      ['vocabulary', ex.pictureMatch('火', 'fire', ['water', 'tree'], 2, 'ひ')],
    ]),
  ],
};

function kanaStage(): Row[] {
  return [
    ['phonics', ex.soundPick('ぬ', ['ぬ', 'め', 'の'], 'Which letter do you hear?')],
    ['phonics', ex.soundPick('きって', ['きて', 'きって', 'きいて'], 'Which do you hear? Listen for the little pause.')],
    ['phonics', ex.mcAnswer('Which letter is "shi"?', 'し', ['つ', 'ち'], 0)],
    ['phonics', ex.mcAnswer('The two dots on "が" make the sound...', 'ga', ['ka', 'pa'], 1)],
    ['phonics', ex.mcAnswer('How do you read "でんしゃ"?', 'densha', ['denshiya', 'tensha'], 2)],
    ['phonics', ex.mcAnswer('In "わたしは", the は is said...', 'wa', ['ha', 'ho'], 0)],
    ['phonics', ex.mcAnswer('Which word says "sakana" (fish)?', 'さかな', ['さかま', 'たかな'], 1)],
    ['phonics', ex.soundPick('おばあさん', ['おばさん', 'おばあさん'], 'Short or long? Which do you hear?')],
  ];
}

function katakanaStage(): Row[] {
  return [
    ['phonics', ex.mcAnswer('Which katakana is "tsu"?', 'ツ', ['シ', 'ソ'], 0)],
    ['phonics', ex.mcAnswer('Which katakana is "n"?', 'ン', ['ソ', 'シ'], 2)],
    ['phonics', ex.mcAnswer('"コーヒー" means...', 'coffee', ['cookie', 'copy'], 1)],
    ['phonics', ex.mcAnswer('What does ー do in "ケーキ"?', 'makes the e long', ['adds a pause', 'makes it silent'], 0)],
    ['phonics', ex.mcAnswer('Which word is "hotel"?', 'ホテル', ['ホール', 'テレビ'], 2)],
    ['vocabulary', ex.mcAnswer('What does 山 mean?', 'mountain', ['river', 'tree'], 1)],
    ['vocabulary', ex.mcAnswer('Which kanji means "person"?', '人', ['入', '八'], 0)],
    ['vocabulary', ex.mcAnswer('How do you read 三?', 'さん', ['に', 'いち'], 2)],
  ];
}

function wordsStage(): Row[] {
  return [
    ['vocabulary', ex.mcAnswer('What does "いぬ" mean?', 'dog', ['cat', 'horse'], 0)],
    ['vocabulary', ex.mcAnswer('"ありがとう" means...', 'thank you', ['please', 'hello'], 1)],
    ['vocabulary', ex.mcAnswer('How do you say "my book"?', 'わたしの ほん', ['わたしは ほん', 'ほんの わたし'], 0)],
    ['vocabulary', ex.mcAnswer('"なな" is...', '7', ['6', '9'], 2)],
    ['vocabulary', ex.listenTap('ごはん', 'rice', ['milk', 'egg'], 1)],
    ['vocabulary', ex.mcAnswer('Which word is a colour?', 'みどり', ['みみ', 'みせ'], 1)],
    ['vocabulary', ex.mcAnswer('"おかあさん" is...', 'mother', ['father', 'sister'], 0)],
    ['listening', ex.soundPick('こんばんは', ['こんにちは', 'こんばんは', 'おやすみ'], 'Which do you hear?')],
  ];
}

function sentencesStage(): Row[] {
  return [
    ['vocabulary', ex.cloze('わたしは インド___ きました。', 'から', ['から', 'を', 'が'])],
    ['vocabulary', ex.cloze('みず___ のみます。', 'を', ['を', 'が', 'へ'])],
    ['vocabulary', ex.cloze('ねこ___ すきです。', 'が', ['を', 'が', 'へ'])],
    ['vocabulary', ex.cloze('がくせい___ か。', 'です', ['です', 'は', 'を'])],
    ['vocabulary', ex.cloze('わたしは いしゃでは ___。', 'ありません', ['ありません', 'です', 'ください'])],
    ['vocabulary', ex.mcAnswer('"トイレは どこですか" means...', 'Where is the toilet?', ['When is the toilet?', 'Who is in the toilet?'], 2)],
    ['vocabulary', ex.mcAnswer('Which is right?', 'コーヒーを ください。', ['コーヒーが ください。', 'コーヒーは くださいです。'], 1)],
    ['listening', ex.soundPick('たべません', ['たべます', 'たべません'], 'Do or do not? Which do you hear?')],
  ];
}

function proBank(courseId: string, track: AgeTrack, codes: [string, string, string, string]): PlacementBank {
  return {
    id: `${courseId}-placement`,
    track,
    stages: [stage(courseId, codes[0], kanaStage()), stage(courseId, codes[1], katakanaStage()), stage(courseId, codes[2], wordsStage()), stage(courseId, codes[3], sentencesStage())],
  };
}

export const teenBank = proBank('ja-teen', 'teen', ['T1', 'T2', 'T3', 'T4']);
export const adultBank = proBank('ja-adult', 'adult', ['H1', 'H2', 'H3', 'A1']);
