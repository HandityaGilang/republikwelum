// Viewability verdict for a placement (spec S8.3). Corners are screen pixels in drawing order.

export const LIMITS = { pixels: 0.5, screen: 0.015, angle: 55, ms: 1000, gap: 400 };

// Sutherland-Hodgman against [0, w] x [0, h]; points on an edge count as inside.
function clip(corners, { w, h }) {
  let points = corners;
  for (const [axis, limit, sign] of [['x', 0, 1], ['x', w, -1], ['y', 0, 1], ['y', h, -1]]) {
    const other = axis === 'x' ? 'y' : 'x';
    const input = points;
    points = [];
    input.forEach((b, i) => {
      const a = input[(i + input.length - 1) % input.length];
      const aIn = (a[axis] - limit) * sign >= 0;
      const bIn = (b[axis] - limit) * sign >= 0;
      if (aIn !== bIn) {
        const t = (limit - a[axis]) / (b[axis] - a[axis]);
        points.push({ [axis]: limit, [other]: a[other] + t * (b[other] - a[other]) });
      }
      if (bIn) points.push(b);
    });
  }
  return points;
}

// Shoelace formula.
function area(points) {
  let sum = 0;
  points.forEach((b, i) => {
    const a = points[(i + points.length - 1) % points.length];
    sum += a.x * b.y - b.x * a.y;
  });
  return Math.abs(sum) / 2;
}

export function inView({ corners, viewport, angleDeg, occluded }) {
  if (occluded || !(angleDeg <= LIMITS.angle)) return false;
  const whole = area(corners);
  const shown = area(clip(corners, viewport));
  return whole > 0 && shown / whole >= LIMITS.pixels && shown / (viewport.w * viewport.h) >= LIMITS.screen;
}

export function onScreen({ corners, viewport, angleDeg }) {
  return angleDeg < 90 && clip(corners, viewport).length > 0;
}

export function createTracker() {
  let start = null;
  let last = null;
  let reported = false;
  return {
    sample(tMs, ok) {
      if (reported) return null;
      if (!ok) {
        start = null;
        return null;
      }
      if (start === null || tMs - last > LIMITS.gap) start = tMs;
      last = tMs;
      if (tMs - start < LIMITS.ms) return null;
      reported = true;
      return 'viewable';
    },
  };
}
