import test from 'node:test';
import assert from 'node:assert/strict';
import { ageOn, ageProblem } from './age.js';

const noon = Date.UTC(2026, 11, 26, 5); // 12:00 WIB

test('18th birthday today in WIB is 18', () => {
  assert.equal(ageOn('2008-12-26', noon), 18);
  assert.equal(ageProblem('2008-12-26', noon, 18), null);
});

test('born one day later is under age', () => {
  assert.equal(ageOn('2008-12-27', noon), 17);
  assert.equal(ageProblem('2008-12-27', noon, 18), 'under_age');
});

test('impossible, malformed and future dates are invalid', () => {
  for (const date of ['2010-02-30', '26-12-2008', '2027-01-01', '1800-01-01']) {
    assert.equal(ageProblem(date, noon, 18), 'birth_invalid', date);
  }
});

test('17:30 UTC is already the next WIB day', () => {
  assert.equal(ageOn('2008-12-27', Date.UTC(2026, 11, 26, 17, 30)), 18);
});
