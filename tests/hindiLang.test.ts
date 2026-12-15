import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getLang, hasLang, normalizeText, numeralsToWords, phoneticKey } from '../src/core';
import { letterFace } from '../src/exercises/logic/letterFace';

test('Hindi language data is registered', () => {
  assert.ok(hasLang('hi'));
  assert.equal(getLang('hi-IN').code, 'hi');
});

test('Hindi answers fold danda, nukta, chandrabindu and Devanagari digits', () => {
  assert.equal(normalizeText('मैं ठीक हूँ।', 'hi'), normalizeText('मैं ठीक हूं', 'hi'));
  assert.equal(normalizeText('ज़रूर', 'hi'), normalizeText('जरूर', 'hi'));
  assert.equal(normalizeText('५', 'hi'), '5');
  assert.equal(numeralsToWords('5', 'hi'), 'पाँच');
});

test('the Hindi phonetic key matches Devanagari and English letters', () => {
  assert.equal(phoneticKey('पानी', 'hi'), phoneticKey('pani', 'hi'));
  assert.equal(phoneticKey('पानी', 'hi'), phoneticKey('paani', 'hi'));
  assert.equal(phoneticKey('खाना', 'hi'), phoneticKey('kana', 'hi'));
  assert.equal(phoneticKey('पेड़', 'hi'), phoneticKey('per', 'hi'), 'ड़ is a flap, written r');
  assert.notEqual(phoneticKey('पानी', 'hi'), phoneticKey('मानी', 'hi'));
  assert.notEqual(phoneticKey('नमस्ते', 'hi'), '');
});

test('letter cards show capitals only for scripts that have them', () => {
  assert.equal(letterFace('b'), 'Bb');
  assert.equal(letterFace('é'), 'Éé');
  assert.equal(letterFace('क'), 'क');
  assert.equal(letterFace('ou'), 'ou');
  assert.equal(letterFace('का'), 'का');
});
