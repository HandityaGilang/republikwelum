import test from 'node:test';
import assert from 'node:assert/strict';
import { inView, onScreen, createTracker } from './viewability.js';

const viewport = { w: 1000, h: 1000 };
const rect = (x, y, w, h) => [{ x, y }, { x: x + w, y }, { x: x + w, y: y + h }, { x, y: y + h }];
const view = (corners, angleDeg = 0, occluded = false) => inView({ corners, viewport, angleDeg, occluded });
const seen = (corners, angleDeg = 0) => onScreen({ corners, viewport, angleDeg });

test('a quad covering 2% is in view, but not at 56 degrees or occluded', () => {
  const quad = rect(100, 100, 200, 100);
  assert.equal(view(quad), true);
  assert.equal(view(quad, 56), false);
  assert.equal(view(quad, 0, true), false);
});

test('half off screen: 50% of pixels counts, 49% does not', () => {
  assert.equal(view(rect(-100, 100, 200, 200)), true);
  assert.equal(view(rect(-102, 100, 200, 200)), false);
});

test('a quad covering 1.4% is not in view', () => {
  assert.equal(view(rect(100, 100, 140, 100)), false);
});

test('onScreen', () => {
  assert.equal(seen(rect(1100, 1100, 50, 50)), false);
  assert.equal(seen(rect(1000, 1000, 50, 50)), true);
  assert.equal(seen(rect(100, 100, 50, 50), 91), false);
});

test('tracker reports viewable once, at 1000 ms', () => {
  const tracker = createTracker();
  for (let t = 0; t < 1000; t += 200) assert.equal(tracker.sample(t, true), null);
  assert.equal(tracker.sample(1000, true), 'viewable');
  assert.equal(tracker.sample(1200, true), null);
  assert.equal(tracker.sample(1400, false), null);
  for (let t = 1600; t <= 3000; t += 200) assert.equal(tracker.sample(t, true), null);
});

test('a failed sample restarts the clock', () => {
  const tracker = createTracker();
  for (const t of [0, 200, 400, 600]) tracker.sample(t, true);
  tracker.sample(800, false);
  for (let t = 1000; t < 2000; t += 200) assert.equal(tracker.sample(t, true), null);
  assert.equal(tracker.sample(2000, true), 'viewable');
});

test('a 401 ms gap restarts the clock, 400 ms does not', () => {
  const kept = createTracker();
  for (const t of [0, 400, 800]) assert.equal(kept.sample(t, true), null);
  assert.equal(kept.sample(1000, true), 'viewable');

  const restarted = createTracker();
  restarted.sample(0, true);
  restarted.sample(400, true);
  for (const t of [801, 1001, 1201, 1401, 1601]) assert.equal(restarted.sample(t, true), null);
  assert.equal(restarted.sample(1801, true), 'viewable');
});
