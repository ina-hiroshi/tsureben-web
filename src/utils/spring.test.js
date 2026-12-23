import assert from 'node:assert/strict';
import { test } from 'node:test';
import { projectRelease, resistUpward, stepSpring } from './spring.js';

test('a critically damped spring approaches its target without overshooting', () => {
  for (const [start, target, velocity] of [[240, 0, 0], [0, 240, 0], [240, 0, -10000]]) {
    let state = { position: start, velocity };
    for (let frame = 0; frame < 120; frame += 1) {
      const next = stepSpring(state.position, state.velocity, target, 1 / 60);
      assert.ok(next.position >= Math.min(start, target) && next.position <= Math.max(start, target));
      assert.ok(Math.abs(next.position - target) <= Math.abs(state.position - target));
      state = next;
    }
    assert.deepEqual(state, { position: target, velocity: 0 });
  }
});

test('the spring settles exactly at the target and stays there', () => {
  assert.deepEqual(stepSpring(100.1, 1, 100, 1 / 60), { position: 100, velocity: 0 });
  assert.deepEqual(stepSpring(100, 0, 100, 1 / 60), { position: 100, velocity: 0 });
});

test('release projection accounts for the direction and speed of the gesture', () => {
  assert.equal(projectRelease(100, 0), 100);
  assert.ok(Math.abs(projectRelease(100, 1000) - 599) < 1e-9);
  assert.ok(Math.abs(projectRelease(100, -1000) + 399) < 1e-9);
});

test('upward drag has progressively less movement per additional pixel', () => {
  assert.equal(resistUpward(20), 20);
  const distances = [0, -48, -96, -144].map((position) => Math.abs(resistUpward(position)));
  assert.deepEqual(distances.slice(0, 3), [0, 24, 32]);
  assert.ok(distances[3] > distances[2]);
  assert.ok(distances[3] - distances[2] < distances[2] - distances[1]);
});
