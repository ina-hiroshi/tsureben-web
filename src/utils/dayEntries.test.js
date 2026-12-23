import assert from 'node:assert/strict';
import { test } from 'node:test';
import { insertEntry, recomputeAggregates } from './dayEntries.js';

test('restores plans in time order without overwriting an existing id', () => {
  const first = { id: 'a', start: '08:00', content: '演習' };
  const second = { id: 'b', start: '09:00' };
  const restored = insertEntry([second], first, 'start');
  assert.deepEqual(restored, [first, second]);
  assert.strictEqual(insertEntry(restored, { ...first, start: '10:00' }, 'start'), restored);
});

test('consecutive log restores preserve all entries and rebuild totals by subject', () => {
  const first = { id: 'a', startTime: '08:00', duration: '30', subject: '数学' };
  const second = { id: 'b', startTime: '09:00', duration: 15 };
  const third = { id: 'c', startTime: '10:00', duration: 20, subject: '数学' };
  const remaining = [third];
  assert.deepEqual(recomputeAggregates(remaining), { totalMinutes: 20, bySubject: { 数学: 20 } });
  const restored = insertEntry(insertEntry(remaining, second, 'startTime'), first, 'startTime');
  assert.deepEqual(restored, [first, second, third]);
  assert.deepEqual(recomputeAggregates(restored), {
    totalMinutes: 65,
    bySubject: { 数学: 50, その他: 15 },
  });
  assert.deepEqual(remaining, [third]);
});
