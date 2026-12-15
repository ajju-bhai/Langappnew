import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getLang, hasLang, normalizeText, numeralsToWords, phoneticKey, scorePronunciation } from '../src/core';
import { kanaToRomaji } from '../src/core/lang/ja';
import { letterFace } from '../src/exercises/logic/letterFace';

test('Japanese language data is registered', () => {
  assert.ok(hasLang('ja'));
  assert.equal(getLang('ja-JP').code, 'ja');
});

test('Japanese answers drop spaces and punctuation and fold romaji spellings', () => {
  assert.equal(normalizeText('わたしは がくせいです。', 'ja'), normalizeText('わたしはがくせいです', 'ja'));
  assert.equal(normalizeText('watashi ha gakusei desu', 'ja'), normalizeText('watashiwa gakuseidesu', 'ja'));
  assert.equal(normalizeText('arigatō', 'ja'), normalizeText('arigatou', 'ja'));
  assert.equal(normalizeText('Tōkyō', 'ja'), normalizeText('tokyo', 'ja'));
  assert.equal(normalizeText('hon wo yomimasu', 'ja'), normalizeText('hon o yomimasu', 'ja'));
  assert.equal(normalizeText('sushi', 'ja'), normalizeText('susi', 'ja'));
  assert.equal(normalizeText('５', 'ja'), '5');
  assert.equal(numeralsToWords('5', 'ja'), 'ご');
  assert.notEqual(normalizeText('か', 'ja'), normalizeText('が', 'ja'), 'the two dots matter in kana');
  assert.notEqual(normalizeText('おばさん', 'ja'), normalizeText('おばあさん', 'ja'), 'long vowels matter in kana');
});

test('kana read as romaji', () => {
  assert.equal(kanaToRomaji('とうきょう'), 'toukyou');
  assert.equal(kanaToRomaji('きって'), 'kitte');
  assert.equal(kanaToRomaji('でんしゃ'), 'densha');
  assert.equal(kanaToRomaji('おちゃ'), 'ocha');
  assert.equal(kanaToRomaji('マッチ'), 'matchi');
  assert.equal(kanaToRomaji('ケーキ'), 'keeki');
  assert.equal(kanaToRomaji('ぎゅうにゅう'), 'gyuunyuu');
});

test('the Japanese phonetic key matches kana, katakana and romaji', () => {
  assert.equal(phoneticKey('ありがとう', 'ja'), phoneticKey('arigato', 'ja'));
  assert.equal(phoneticKey('せんせい', 'ja'), phoneticKey('sensee', 'ja'));
  assert.equal(phoneticKey('ケーキ', 'ja'), phoneticKey('けえき', 'ja'));
  assert.equal(phoneticKey('えんぴつ', 'ja'), phoneticKey('empitsu', 'ja'));
  assert.notEqual(phoneticKey('かさ', 'ja'), phoneticKey('がさ', 'ja'));
  assert.notEqual(phoneticKey('ねこ', 'ja'), '');
});

test('Japanese speech is scored on the whole phrase', () => {
  const ok = scorePronunciation('わたしは がくせいです。', ['わたしはがくせいです'], { lang: 'ja', track: 'teen' });
  assert.ok(ok.passed);
  const kanji = scorePronunciation('わたしは がくせいです。', ['私は学生です'], { lang: 'ja', track: 'teen', acceptAlso: ['私は学生です'] });
  assert.ok(kanji.passed);
  const close = scorePronunciation('わたしは がくせいです。', ['わたしはがくせいでした'], { lang: 'ja', track: 'kids' });
  assert.ok(close.passed, 'one small slip still passes for kids');
  const wrong = scorePronunciation('わたしは がくせいです。', ['こんにちは'], { lang: 'ja', track: 'teen' });
  assert.equal(wrong.passed, false);
  const word = scorePronunciation('ねこ', ['いぬ'], { lang: 'ja', track: 'kids' });
  assert.equal(word.passed, false);
  assert.ok(scorePronunciation('ねこ', ['猫'], { lang: 'ja', track: 'kids', acceptAlso: ['猫'] }).passed);
});

test('Japanese letter cards show the letter as it is', () => {
  assert.equal(letterFace('あ'), 'あ');
  assert.equal(letterFace('しゃ'), 'しゃ');
  assert.equal(letterFace('山'), '山');
});
