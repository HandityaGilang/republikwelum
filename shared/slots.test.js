import test from 'node:test';
import assert from 'node:assert/strict';
import { SLOTS, slotById } from './slots.js';

test('slot ids are unique and found by id', () => {
  assert.equal(new Set(SLOTS.map((s) => s.id)).size, SLOTS.length);
  assert.equal(slotById('billboard-4').kind, 'billboard');
  assert.equal(slotById('radio-break').kind, 'radio');
  assert.equal(slotById('billboard-5'), undefined);
});

// Placements and reports are stored under these ids and kinds.
test('slots keep their id, kind and order; new ones are appended', () => {
  assert.deepEqual(SLOTS.map((s) => s.id + ' ' + s.kind), [
    'billboard-1 billboard', 'billboard-2 billboard', 'billboard-3 billboard', 'billboard-4 billboard', 'radio-break radio',
    'venue-es-teh venue', 'venue-warteg venue', 'venue-kopi-lor venue',
  ]);
});
