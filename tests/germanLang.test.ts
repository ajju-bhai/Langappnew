import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getLang, hasLang, normalizeText, numeralsToWords, phoneticKey } from '../src/core';

test('German language data is registered', () => {
  assert.ok(hasLang('de'));
  assert.equal(getLang('de-DE').code, 'de');
});

test('German answers fold umlauts and ß, and spell out numbers', () => {
  assert.equal(normalizeText('Fuß', 'de'), normalizeText('Fuss', 'de'));
  assert.equal(normalizeText('schön', 'de'), normalizeText('schoen', 'de'));
  assert.equal(normalizeText('Tschüss!', 'de'), normalizeText('tschuess', 'de'));
  assert.equal(normalizeText("Wie geht's?", 'de'), normalizeText('wie geht es', 'de'));
  assert.notEqual(normalizeText('schon', 'de'), normalizeText('schön', 'de'), 'schon and schön stay different words');
  assert.equal(numeralsToWords('5', 'de'), 'fuenf');
});

test('the German phonetic key forgives spellings that sound the same', () => {
  assert.equal(phoneticKey('Hund', 'de'), phoneticKey('hunt', 'de'));
  assert.equal(phoneticKey('Kuh', 'de'), phoneticKey('ku', 'de'));
  assert.equal(phoneticKey('Bett', 'de'), phoneticKey('bet', 'de'));
  assert.notEqual(phoneticKey('Wein', 'de'), phoneticKey('Wien', 'de'));
  assert.notEqual(phoneticKey('Hund', 'de'), '');
});
