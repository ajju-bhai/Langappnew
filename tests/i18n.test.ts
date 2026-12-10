import test from 'node:test';
import assert from 'node:assert/strict';
import { t, uiEn } from '../src/i18n/ui.en';

test('t fills placeholders and leaves unknown ones', () => {
  assert.equal(t('learn.streak', { n: 3 }), '3 day streak');
  assert.equal(t('learn.todayGoal', { done: 5 }), '5 of {goal} minutes today');
});

test('every placeholder-free key is non-empty and has no double spaces', () => {
  for (const [k, v] of Object.entries(uiEn)) {
    assert.ok(v.length > 0, k);
    assert.ok(!/\s{2,}/.test(v), k);
  }
});
