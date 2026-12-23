import assert from 'node:assert/strict';
import test from 'node:test';
import { lazyPage } from './lazyPage.js';

function createStorage() {
  const entries = new Map();
  return {
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
    removeItem: (key) => entries.delete(key),
  };
}

test('reloads once and throws a repeated import failure after the reload', async () => {
  const storage = createStorage();
  const error = new SyntaxError('Unexpected token <');
  const load = async () => { throw error; };
  let reloads = 0;
  const options = { storage, reload: () => { reloads += 1; } };

  const firstLoad = lazyPage('Home', load, options)();
  assert.equal(await Promise.race([firstLoad, Promise.resolve('pending')]), 'pending');
  assert.equal(reloads, 1);

  await assert.rejects(lazyPage('Home', load, options)(), (reason) => reason === error);
  assert.equal(reloads, 1);
});

test('a successful import clears its own reload marker', async () => {
  const storage = createStorage();
  const page = { default: () => null };
  let reloads = 0;
  const options = { storage, reload: () => { reloads += 1; } };
  const error = new TypeError('Import failed');
  const load = async () => { throw error; };

  void lazyPage('Home', load, options)();
  assert.equal(await lazyPage('Settings', async () => page, options)(), page);
  await assert.rejects(lazyPage('Home', load, options)(), (reason) => reason === error);
  assert.equal(await lazyPage('Home', async () => page, options)(), page);

  void lazyPage('Home', load, options)();
  await Promise.resolve();
  assert.equal(reloads, 2);
});

test('an unavailable session store does not trigger a reload loop', async () => {
  const error = new Error('Import failed');
  const storage = {
    ...createStorage(),
    setItem: () => { throw new Error('Storage unavailable'); },
    removeItem: () => { throw new Error('Storage unavailable'); },
  };
  const options = { storage, reload: () => assert.fail('Unexpected reload') };
  const page = { default: () => null };

  await assert.rejects(lazyPage('Home', async () => { throw error; }, options)(), (reason) => reason === error);
  assert.equal(await lazyPage('Home', async () => page, options)(), page);
});
