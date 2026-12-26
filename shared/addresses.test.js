import test from 'node:test';
import assert from 'node:assert/strict';
import { ADDRESSES, isAddress, districtOf } from './addresses.js';
// The game's own list. It loads under Node: nothing at module level needs a page.
import { sites, addresses } from '../src/housing-map.js';

test('lists exactly the addresses the game offers', () => {
  const offered = sites.flatMap(addresses);
  assert.equal(ADDRESSES.length, 222);
  assert.equal(new Set(ADDRESSES).size, 222);
  assert.deepEqual([...ADDRESSES].sort(), offered.sort());
});

test('knows the district of an address and nothing else', () => {
  assert.equal(districtOf('B8'), 'Kavling Wetan');
  assert.equal(districtOf('D1'), 'Griya Kulon');
  assert.equal(districtOf('Kos Melati · 101'), 'Griya Wetan');
  assert.equal(districtOf('Apartemen Surya · 510'), 'Griya Wetan');
  assert.equal(districtOf('Apartemen Nila · 101'), 'Taman Kali');
  assert.equal(districtOf('Kos Anggrek · 210'), 'Taman Kali');
  for (const unknown of ['Rumah 1', 'B9', 'Kos Melati', 'Kos Melati · 301', 'toString', undefined, null]) {
    assert.equal(isAddress(unknown), false);
    assert.equal(districtOf(unknown), null);
  }
});
