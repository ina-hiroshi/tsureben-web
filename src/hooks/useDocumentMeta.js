import { useEffect } from 'react';

/**
 * SPA のクライアントサイドで document.title / meta タグ / JSON-LD を設定する軽量フック。
 * react-helmet 等の追加依存を避け、対象ページの mount/unmount のみで完結させる。
 */
function upsertMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
  return el;
}

function upsertLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
  return el;
}

export function useDocumentMeta({ title, description, keywords, ogImage, canonicalPath, structuredData }) {
  useEffect(() => {
    const prevTitle = document.title;
    if (title) document.title = title;

    const created = [];
    const track = (el) => {
      if (el) created.push(el);
      return el;
    };

    if (description) track(upsertMeta('name', 'description', description));
    if (keywords) track(upsertMeta('name', 'keywords', keywords));
    if (title) track(upsertMeta('property', 'og:title', title));
    if (description) track(upsertMeta('property', 'og:description', description));
    track(upsertMeta('property', 'og:type', 'website'));
    if (ogImage) track(upsertMeta('property', 'og:image', ogImage));
    track(upsertMeta('name', 'twitter:card', 'summary_large_image'));
    if (title) track(upsertMeta('name', 'twitter:title', title));
    if (description) track(upsertMeta('name', 'twitter:description', description));

    let canonicalEl = null;
    if (canonicalPath) {
      const href = `${window.location.origin}${canonicalPath}`;
      canonicalEl = upsertLink('canonical', href);
      track(upsertMeta('property', 'og:url', href));
    }

    let ldScript = null;
    if (structuredData) {
      ldScript = document.createElement('script');
      ldScript.type = 'application/ld+json';
      ldScript.textContent = JSON.stringify(structuredData);
      document.head.appendChild(ldScript);
    }

    return () => {
      document.title = prevTitle;
      created.forEach((el) => el.remove());
      if (canonicalEl) canonicalEl.remove();
      if (ldScript) ldScript.remove();
    };
  }, [title, description, keywords, ogImage, canonicalPath, structuredData]);
}
