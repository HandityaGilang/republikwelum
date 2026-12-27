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

test('a reserved name is refused however it is separated', () => {
  for (const name of ['Admin.', 'ADMIN_', 'A.d m_i n', 'Bapak_Negara', 'BapakNegara', 'Rara Rasa.', 'Dimas.Frekuensi', '\u00c1dmin', 'Adm\u00efn', 'W\u00e9lum']) {
    assert.equal(nameProblem(name), 'name_invalid', name);
  }
});

test('digits are 0-9 only', () => {
  // Arabic-Indic and Devanagari one: NFKC folds neither to ASCII.
  for (const name of ['Budi \u0661', 'Budi \u0967']) {
    assert.equal(nameProblem(name), 'name_invalid', JSON.stringify(name));
  }
});

test('an ordinary name is accepted', () => {
  assert.equal(nameProblem('Adminah 07'), null);
  assert.equal(nameProblem('Sri_Rejeki.99'), null);
  assert.equal(nameProblem('Andr\u00e9'), null);
});
