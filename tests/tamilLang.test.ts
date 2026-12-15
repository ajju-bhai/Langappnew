import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getLang, hasLang, normalizeText, numeralsToWords, phoneticKey } from '../src/core';
import { letterFace } from '../src/exercises/logic/letterFace';

test('Tamil language data is registered', () => {
  assert.ok(hasLang('ta'));
  assert.equal(getLang('ta-IN').code, 'ta');
});

test('Tamil answers fold two-part vowel signs and Tamil digits', () => {
  const parts = 'கொடி'; // the e sign and the aa sign typed one after the other
  assert.equal(normalizeText(parts, 'ta'), normalizeText('கொடி', 'ta'));
  assert.equal(normalizeText('௫', 'ta'), '5');
  assert.equal(numeralsToWords('5', 'ta'), 'ஐந்து');
});

test('the Tamil phonetic key matches Tamil script and English letters', () => {
  assert.equal(phoneticKey('வணக்கம்', 'ta'), phoneticKey('vanakkam', 'ta'));
  assert.equal(phoneticKey('வணக்கம்', 'ta'), phoneticKey('vanakam', 'ta'));
  assert.equal(phoneticKey('பிடிக்கும்', 'ta'), phoneticKey('pidikkum', 'ta'), 'one Tamil letter for t and d');
  assert.equal(phoneticKey('தமிழ்', 'ta'), phoneticKey('tamizh', 'ta'));
  assert.equal(phoneticKey('நன்றி', 'ta'), phoneticKey('nandri', 'ta'));
  assert.notEqual(phoneticKey('பால்', 'ta'), phoneticKey('மால்', 'ta'));
  assert.notEqual(phoneticKey('வணக்கம்', 'ta'), '');
});

test('Tamil letter cards show the letter as it is', () => {
  assert.equal(letterFace('க'), 'க');
  assert.equal(letterFace('கொ'), 'கொ');
});
