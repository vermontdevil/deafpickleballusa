import { useEffect } from 'react';

const SITE = 'Deaf Pickleball USA';
const DEFAULT_DESCRIPTION =
  'The governing and rule-setting body for pickleball in the Deaf community in the United States.';

export function usePageMeta(title?: string, description?: string | null) {
  useEffect(() => {
    const full = title ? `${title} | ${SITE}` : SITE;
    const text = (description || DEFAULT_DESCRIPTION).slice(0, 200);
    document.title = full;
    const set = (selector: string, value: string) =>
      document.querySelector(selector)?.setAttribute('content', value);
    set('meta[name="description"]', text);
    set('meta[property="og:title"]', full);
    set('meta[property="og:description"]', text);
    set('meta[name="twitter:title"]', full);
    set('meta[name="twitter:description"]', text);
  }, [title, description]);
}

/** Plain-text opening of an HTML body, for descriptions. */
export function excerpt(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return (doc.body.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 180);
}
