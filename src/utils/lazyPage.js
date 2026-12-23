export class PageLoadError extends Error {
  constructor(cause) {
    super('Page import failed');
    this.cause = cause;
  }
}

function entrySource(document, baseUrl) {
  const scripts = document.querySelectorAll('script[type="module"][src]');
  const script = scripts[scripts.length - 1];
  return script ? new URL(script.getAttribute('src'), baseUrl).href : null;
}

export function lazyPage(pageId, load, {
  storage,
  fetch: fetchIndex = (...args) => window.fetch(...args),
  reload = () => window.location.reload(),
  currentSrc = () => entrySource(document, document.baseURI),
  isNative = () => window.Capacitor?.isNativePlatform?.(),
} = {}) {
  const key = `tsureben:lazy-page-reload:${pageId}`;

  async function reloadUpdatedApp() {
    try {
      if (isNative()) return false;
      const session = storage ?? window.sessionStorage;
      if (session.getItem(key) !== null) return false;
      const source = currentSrc();
      if (!source) return false;
      const response = await fetchIndex('/index.html', { cache: 'no-store' });
      if (!response.ok) return false;
      const html = new DOMParser().parseFromString(await response.text(), 'text/html');
      const nextSource = entrySource(html, response.url || source);
      if (!nextSource || source === nextSource || session.getItem(key) !== null) return false;
      session.setItem(key, '1');
      reload();
      return true;
    } catch {
      return false;
    }
  }

  async function reloadAfterRetry() {
    try {
      if (isNative()) return false;
      const response = await fetchIndex('/index.html', { cache: 'no-store' });
      if (!response.ok) return false;
      reload();
      return true;
    } catch {
      return false;
    }
  }

  return async ({ retry = false } = {}) => {
    let page;
    try {
      page = await load();
    } catch (error) {
      if (await (retry ? reloadAfterRetry() : reloadUpdatedApp())) {
        // Keep Suspense pending until the new document replaces this one.
        return new Promise(() => {});
      }
      throw new PageLoadError(error);
    }
    try {
      (storage ?? window.sessionStorage).removeItem(key);
    } catch {
      // The loaded page can still render when session storage is unavailable.
    }
    return page;
  };
}
