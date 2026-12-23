import assert from 'node:assert/strict';
import test from 'node:test';
import { saveWithCatalog } from './saveWithCatalog.js';

test('returns the record result after updating the catalog', async (t) => {
  const record = { id: 'record' };
  const updateCatalog = t.mock.fn(async () => {});
  assert.equal(await saveWithCatalog(async () => record, updateCatalog), record);
  assert.equal(updateCatalog.mock.callCount(), 1);
});

test('logs catalog failure and saves the record only once', async (t) => {
  const error = new Error('catalog failed');
  const logError = t.mock.method(console, 'error', () => {});
  const saveRecord = t.mock.fn(async () => 'record');
  const updateCatalog = async () => { throw error; };

  assert.equal(await saveWithCatalog(saveRecord, updateCatalog), 'record');
  assert.equal(saveRecord.mock.callCount(), 1);
  assert.equal(logError.mock.callCount(), 1);
  assert.equal(logError.mock.calls[0].arguments[1], error);
});

test('propagates record failure without updating the catalog', async (t) => {
  const error = new Error('record failed');
  const updateCatalog = t.mock.fn(async () => {});

  await assert.rejects(saveWithCatalog(async () => { throw error; }, updateCatalog), {
    message: error.message,
  });
  assert.equal(updateCatalog.mock.callCount(), 0);
});
