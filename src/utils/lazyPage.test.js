import assert from 'node:assert/strict';
import test from 'node:test';
import { lazyPage, PageLoadError } from './lazyPage.js';

function createStorage() {
  const entries = new Map();
  return {
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
    removeItem: (key) => entries.delete(key),
  };
}

const currentSrc = 'https://example.com/assets/main-old.js';
const nextSrc = '/assets/main-new.js';
const error = new TypeError('Import failed');
const load = async () => { throw error; };
const page = { default: () => null };

function indexResponse(src) {
  return {
    ok: true,
    url: 'https://example.com/index.html',
    text: async () => `<script type="module" src="${src}"></script>`,
  };
}

function setup(t, overrides = {}) {
  const originalParser = globalThis.DOMParser;
  globalThis.DOMParser = class {
    parseFromString(html) {
      const src = /src="([^"]*)"/.exec(html)?.[1];
      return { querySelectorAll: () => src ? [{ getAttribute: () => src }] : [] };
    }
  };
  t.after(() => {
    if (originalParser) globalThis.DOMParser = originalParser;
    else delete globalThis.DOMParser;
  });
  return {
    storage: createStorage(),
    isNative: () => false,
    currentSrc: () => currentSrc,
    fetch: t.mock.fn(async () => indexResponse(nextSrc)),
    reload: t.mock.fn(),
    ...overrides,
  };
}

function rejectsImport(promise) {
  return assert.rejects(promise, (reason) => reason instanceof PageLoadError && reason.cause === error);
}

async function assertPending(promise) {
  const outcome = await Promise.race([
    promise,
    new Promise((resolve) => setImmediate(() => resolve('pending'))),
  ]);
  assert.equal(outcome, 'pending');
}

test('reloads once for a new entry script and throws a repeated failure', async (t) => {
  const options = setup(t);
  await assertPending(lazyPage('Home', load, options)());
  assert.deepEqual(options.fetch.mock.calls[0].arguments, ['/index.html', { cache: 'no-store' }]);
  assert.equal(options.reload.mock.callCount(), 1);

  await rejectsImport(lazyPage('Home', load, options)());
  assert.equal(options.fetch.mock.callCount(), 1);
  assert.equal(options.reload.mock.callCount(), 1);
});

test('keeps the current document when the entry script is unchanged', async (t) => {
  const options = setup(t, { fetch: async () => indexResponse('/assets/main-old.js') });
  await rejectsImport(lazyPage('Home', load, options)());
  assert.equal(options.reload.mock.callCount(), 0);
});

test('keeps the current document when offline', async (t) => {
  const options = setup(t, { fetch: async () => { throw new TypeError('Offline'); } });
  await rejectsImport(lazyPage('Home', load, options)());
  assert.equal(options.reload.mock.callCount(), 0);
});

test('keeps the current document on native platforms without fetching the index', async (t) => {
  const options = setup(t, { isNative: () => true });
  await rejectsImport(lazyPage('Home', load, options)());
  assert.equal(options.fetch.mock.callCount(), 0);
  assert.equal(options.reload.mock.callCount(), 0);
});

test('a successful import clears its own reload marker', async (t) => {
  const options = setup(t);
  await assertPending(lazyPage('Home', load, options)());
  assert.equal(await lazyPage('Settings', async () => page, options)(), page);
  await rejectsImport(lazyPage('Home', load, options)());
  assert.equal(await lazyPage('Home', async () => page, options)(), page);
  await assertPending(lazyPage('Home', load, options)());
  assert.equal(options.reload.mock.callCount(), 2);
});

test('an unavailable session store does not trigger a reload loop', async (t) => {
  const storage = {
    ...createStorage(),
    setItem: () => { throw new Error('Storage unavailable'); },
    removeItem: () => { throw new Error('Storage unavailable'); },
  };
  const options = setup(t, { storage });
  await rejectsImport(lazyPage('Home', load, options)());
  assert.equal(options.reload.mock.callCount(), 0);
  assert.equal(await lazyPage('Home', async () => page, options)(), page);
});

test('retries the import before reloading a reachable index with the same entry script', async (t) => {
  let online = false;
  const fetch = t.mock.fn(async () => {
    if (!online) throw new TypeError('Offline');
    return indexResponse('/assets/main-old.js');
  });
  const options = setup(t, { fetch });
  const importPage = t.mock.fn(load);
  const loadPage = lazyPage('Home', importPage, options);

  await rejectsImport(loadPage());
  online = true;
  await assertPending(loadPage({ retry: true }));
  assert.equal(importPage.mock.callCount(), 2);
  assert.deepEqual(fetch.mock.calls[1].arguments, ['/index.html', { cache: 'no-store' }]);
  assert.equal(options.reload.mock.callCount(), 1);
});

test('keeps the error when the index is unavailable on retry', async (t) => {
  const options = setup(t, { fetch: async () => ({ ok: false }) });
  await rejectsImport(lazyPage('Home', load, options)({ retry: true }));
  assert.equal(options.reload.mock.callCount(), 0);
});

test('a successful retry does not probe the index or reload', async (t) => {
  const options = setup(t);
  assert.equal(await lazyPage('Home', async () => page, options)({ retry: true }), page);
  assert.equal(options.fetch.mock.callCount(), 0);
  assert.equal(options.reload.mock.callCount(), 0);
});
