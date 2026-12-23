import assert from 'node:assert/strict';
import test from 'node:test';
import { advanceMarquee, stepOffset, wrapOffset } from './presenceMarquee.js';

test('wraps both directions across the loop seam', () => {
  assert.equal(wrapOffset(-253, 120), 107);
  assert.equal(wrapOffset(253, 120), 13);
  assert.equal(wrapOffset(240, 120), 0);
  assert.equal(wrapOffset(31, 0), 0);
});

test('moves 24 pixels per second at the resting speed', () => {
  assert.deepEqual(advanceMarquee(10, 24, 0.5), { offset: 22, speed: 24 });
});

test('carries momentum in both directions and decays toward 24 pixels per second', () => {
  const left = advanceMarquee(0, 200, 0.1);
  const right = advanceMarquee(0, -200, 0.1);
  assert.ok(left.offset > 2.4 && left.speed > 24 && left.speed < 200);
  assert.ok(right.offset < 0 && right.speed > -200 && right.speed < 24);
  assert.ok(Math.abs(advanceMarquee(right.offset, right.speed, 5).speed - 24) < 0.00001);
  const split = advanceMarquee(right.offset, right.speed, 0.1);
  const combined = advanceMarquee(0, -200, 0.2);
  assert.ok(Math.abs(split.offset - combined.offset) < 0.00001);
});

test('steps to the adjacent chip head and wraps at both ends', () => {
  const starts = [0, 60, 138];
  assert.equal(stepOffset(60, starts, 1), 138);
  assert.equal(stepOffset(60, starts, -1), 0);
  assert.equal(stepOffset(90, starts, -1), 60);
  assert.equal(stepOffset(90, starts, 1), 138);
  assert.equal(stepOffset(138, starts, 1), 0);
  assert.equal(stepOffset(0, starts, -1), 138);
});
