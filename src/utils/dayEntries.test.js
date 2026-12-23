import assert from 'node:assert/strict';
import { test } from 'node:test';
import { insertEntry, isDateInPeriod, recomputeAggregates, removeEntry } from './dayEntries.js';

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

test('a date is visible within the inclusive bounds of the displayed day or period', () => {
  const day = { startDate: '2026-12-23', endDate: '2026-12-23' };
  assert.equal(isDateInPeriod('2026-12-23', day), true);
  assert.equal(isDateInPeriod('2026-12-24', day), false);

  const week = { startDate: '2026-12-28', endDate: '2027-01-03' };
  for (const date of ['2026-12-28', '2027-01-01', '2027-01-03']) {
    assert.equal(isDateInPeriod(date, week), true);
  }
  assert.equal(isDateInPeriod('2026-12-27', week), false);
  assert.equal(isDateInPeriod('2027-01-04', week), false);
});

test('removal returns the stored entry and preserves the original array', () => {
  const stored = { id: 'a', content: '更新済み' };
  const other = { id: 'b' };
  const entries = [stored, other];
  const removed = removeEntry(entries, 'a');
  assert.strictEqual(removed.removedEntry, stored);
  assert.deepEqual(removed.nextEntries, [other]);
  assert.deepEqual(entries, [stored, other]);

  const missing = removeEntry(entries, 'missing');
  assert.equal(missing.removedEntry, null);
  assert.strictEqual(missing.nextEntries, entries);
});
