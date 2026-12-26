import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanName, nameKey, nameProblem } from './names.js';

test('case and outer spacing give one key', () => {
  assert.equal(nameKey('Budi'), nameKey(' budi '));
  assert.equal(nameKey('Budi'), nameKey('BUDI'));
});

test('inner spaces collapse', () => {
  assert.equal(cleanName('Sri  Rejeki'), 'Sri Rejeki');
});

test('refused names', () => {
  for (const name of ['A', 'a'.repeat(25), 'Budi \u{1F600}', 'Bu\ndi', '<b>', 'Bapak Negara', '\u0412udi', undefined, null, 12345]) {
    assert.equal(nameProblem(name), 'name_invalid', JSON.stringify(name));
  }
});

test('an ordinary name is accepted', () => {
  assert.equal(nameProblem('Sri_Rejeki.99'), null);
  assert.equal(nameProblem('Andr\u00e9'), null);
});
