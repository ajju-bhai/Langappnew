import { test } from 'node:test';
import assert from 'node:assert/strict';
import { engineLanguage, missingVoiceCopy, pickVoice, voiceLanguageName, type VoiceInfo } from '../src/exercises/logic/voice';

const v = (identifier: string, language: string, quality = 'Default'): VoiceInfo => ({ identifier, name: identifier, language, quality });

test('engineLanguage gives Android the bare language code', () => {
  assert.equal(engineLanguage('ta-IN'), 'ta');
  assert.equal(engineLanguage('hi_IN'), 'hi');
  assert.equal(engineLanguage('ja-JP'), 'ja');
  assert.equal(engineLanguage('en-US'), 'en');
  assert.equal(engineLanguage(''), 'en');
});

test('pickVoice finds the Tamil voice and prefers an offline one', () => {
  const voices = [v('en-us-x-sfg-local', 'en-US'), v('ta-in-x-tag-network', 'ta-IN'), v('ta-in-x-tac-local', 'ta-IN'), v('hi-in-x-hia-local', 'hi-IN')];
  assert.equal(pickVoice(voices, 'ta-IN')?.identifier, 'ta-in-x-tac-local');
  assert.equal(pickVoice(voices, 'hi-IN')?.identifier, 'hi-in-x-hia-local');
});

test('pickVoice falls back to the same language in another region', () => {
  const voices = [v('ta-lk-voice', 'ta-LK'), v('en-gb', 'en-GB')];
  assert.equal(pickVoice(voices, 'ta-IN')?.identifier, 'ta-lk-voice');
  assert.equal(pickVoice(voices, 'en-US')?.identifier, 'en-gb');
});

test('pickVoice returns null when the phone has no voice for the language', () => {
  const samsungOnly = [v('SMTl01', 'en-US'), v('SMTh01', 'hi-IN')];
  assert.equal(pickVoice(samsungOnly, 'ta-IN'), null);
  assert.equal(pickVoice([], 'ta-IN'), null);
});

test('missing voice message names the language in plain words', () => {
  assert.equal(voiceLanguageName('ta-IN'), 'Tamil');
  const c = missingVoiceCopy('ta-IN');
  assert.match(c.title, /Tamil/);
  assert.match(c.body, /Google Speech Services/);
  assert.match(c.body, /install the Tamil voice/);
});
