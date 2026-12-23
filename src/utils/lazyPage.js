export function lazyPage(pageId, load, { storage, reload = () => window.location.reload() } = {}) {
  const key = `tsureben:lazy-page-reload:${pageId}`;

  return async () => {
    let page;
    try {
      page = await load();
    } catch (error) {
      try {
        const session = storage ?? window.sessionStorage;
        if (session.getItem(key) !== null) throw error;
        session.setItem(key, '1');
        reload();
      } catch {
        throw error;
      }

      // Keep Suspense pending while the current document is being replaced.
      return new Promise(() => {});
    }

    try {
      (storage ?? window.sessionStorage).removeItem(key);
    } catch {
      // The loaded page can still render when session storage is unavailable.
    }
    return page;
  };
}
