import test from 'node:test';
import assert from 'node:assert/strict';
import { SLOTS, slotById } from './slots.js';

test('slot ids are unique and found by id', () => {
  assert.equal(new Set(SLOTS.map((s) => s.id)).size, SLOTS.length);
  assert.equal(slotById('billboard-4').kind, 'billboard');
  assert.equal(slotById('radio-break').kind, 'radio');
  assert.equal(slotById('billboard-5'), undefined);
});
