import test from 'node:test';
import assert from 'node:assert/strict';
import { nextDeparture, capacityFor, vehicleFor, pickSeat } from './queue.js';

test('next departure is the first multiple of the interval strictly after now', () => {
  assert.equal(nextDeparture(0), 900000);
  assert.equal(nextDeparture(900000), 1800000);
});

test('capacity grows in steps of 25', () => {
  assert.equal(capacityFor(100), 25);
  assert.equal(capacityFor(176), 50);
  assert.equal(capacityFor(1000), 150);
});

test('vehicles alternate by departure index', () => {
  assert.equal(vehicleFor(1800000), 'kereta');
  assert.equal(vehicleFor(2700000), 'pesawat');
  assert.equal(vehicleFor(3600000), 'kereta');
});

test('pickSeat skips a full departure', () => {
  const load = new Map([[900000, 25]]);
  assert.deepEqual(pickSeat(0, load, 1), { departAt: 1800000, arriveAt: 2100000, seat: 1, vehicle: 'kereta' });
});

test('1000 waiting all arrive within 120 minutes on distinct seats', () => {
  const now = 1000, load = new Map(), seats = new Set();
  let last;
  for (let i = 0; i < 1000; i++) {
    last = pickSeat(now, load, 1000);
    load.set(last.departAt, last.seat);
    seats.add(last.departAt + ':' + last.seat);
  }
  assert.equal(seats.size, 1000);
  assert.ok(last.arriveAt - now <= 120 * 60000);
});
