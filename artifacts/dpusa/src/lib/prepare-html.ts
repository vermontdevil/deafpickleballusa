const IMAGE_FILE = /\.(jpe?g|png|gif|webp|avif)(\?.*)?$/i;
const OWN_HOST = /^(www\.)?deafpickleballusa\.(com|org)$/i;
const VIDEO_HOST = /youtube|youtu\.be|vimeo|facebook|dailymotion|wistia/i;

export const isImageUrl = (url: string) => IMAGE_FILE.test(url);

/** True when an element holds images and nothing else a reader would miss. */
function isImageOnly(node: Node): node is HTMLElement {
  if (!(node instanceof HTMLElement)) return false;
  if (node.tagName === 'IMG' || node.classList.contains('gallery')) return true;
  if (!node.querySelector('img') || node.querySelector('iframe,table,video,h1,h2,h3,h4'))
    return false;
  const copy = node.cloneNode(true) as HTMLElement;
  copy.querySelectorAll('figcaption').forEach((c) => c.remove());
  return !(copy.textContent ?? '').trim();
}

/** Smallest pieces that keep an image with its own link and caption. */
function imageUnits(node: HTMLElement): HTMLElement[] {
  const imgs = node.tagName === 'IMG' ? [node] : [...node.querySelectorAll('img')];
  const units = imgs.map((img) => {
    const figure = img.closest('figure');
    if (figure && node.contains(figure) && figure.querySelectorAll('img').length === 1)
      return figure as HTMLElement;
    const link = img.closest('a');
    if (link && node.contains(link) && link.querySelectorAll('img').length === 1)
      return link as HTMLElement;
    return img as HTMLElement;
  });
  return [...new Set(units)];
}

function groupGalleries(container: Element, doc: Document) {
  let run: HTMLElement[] = [];
  let between: Node[] = [];

  const flush = () => {
    const units = run.flatMap(imageUnits);
    if (units.length > 1) {
      const gallery = doc.createElement('div');
      gallery.className = `gallery${units.length <= 3 ? ` gallery-few gallery-${units.length}` : ''}`;
      run[0].before(gallery);
      gallery.append(...units);
      run.forEach((n) => {
        if (!gallery.contains(n)) n.remove();
      });
      between.forEach((n) => n.parentNode?.removeChild(n));
    }
    run = [];
    between = [];
  };

  for (const child of [...container.childNodes]) {
    const blank =
      (child.nodeType === Node.TEXT_NODE && !(child.textContent ?? '').trim()) ||
      child.nodeType === Node.COMMENT_NODE ||
      (child instanceof HTMLElement && child.tagName === 'BR');
    if (blank) {
      if (run.length) between.push(child);
    } else if (isImageOnly(child)) {
      run.push(child);
    } else {
      flush();
      if (child instanceof HTMLElement && child.querySelector('img') && !/^(TABLE|A)$/.test(child.tagName))
        groupGalleries(child, doc);
    }
  }
  flush();
}

/** Tidies migrated WordPress markup for display. Never used when saving. */
export function prepareHtml(html: string, title?: string): string {
  // Adopt into the live document type so instanceof checks hold.
  const doc = document.implementation.createHTMLDocument('');
  doc.body.innerHTML = html;
  const root = doc.body;

  root.querySelectorAll('h1').forEach((h) => {
    const h2 = doc.createElement('h2');
    h2.innerHTML = h.innerHTML;
    h.replaceWith(h2);
  });
  const norm = (s: string | null | undefined) => (s ?? '').replace(/\W+/g, '').toLowerCase();
  const first = root.querySelector('h2,h3');
  if (first && title && norm(first.textContent) === norm(title) && !first.querySelector('img'))
    first.remove();

  root.querySelectorAll('p').forEach((p) => {
    if (!(p.textContent ?? '').replace(/\u00a0/g, '').trim() && !p.querySelector('img,iframe,video,a'))
      p.remove();
  });

  groupGalleries(root, doc);

  root.querySelectorAll('img').forEach((img) => {
    img.loading = 'lazy';
    img.decoding = 'async';
    if (!img.hasAttribute('alt')) img.alt = '';
    if (img.closest('.gallery') && !img.closest('a')) {
      img.tabIndex = 0;
      img.setAttribute('role', 'button');
      img.setAttribute('aria-label', img.alt ? `Enlarge: ${img.alt}` : 'Enlarge photo');
    }
  });

  root.querySelectorAll('iframe').forEach((f) => {
    f.setAttribute('loading', 'lazy');
    f.setAttribute('allowfullscreen', '');
    if (!f.title) f.title = 'Embedded content';
    if (!VIDEO_HOST.test(f.getAttribute('src') ?? '')) f.classList.add('embed-tall');
  });

  root.querySelectorAll('table').forEach((t) => {
    if (t.parentElement?.closest('table')) return;
    const box = doc.createElement('div');
    box.className = 'table-scroll';
    box.tabIndex = 0;
    t.replaceWith(box);
    box.append(t);
  });

  root.querySelectorAll('a[href]').forEach((el) => {
    const a = el as HTMLAnchorElement;
    const href = a.getAttribute('href') ?? '';
    if (/^https?:/i.test(href)) {
      try {
        const url = new URL(href);
        if (OWN_HOST.test(url.hostname) && !/\/wp-|\.\w{2,5}$/.test(url.pathname)) {
          a.setAttribute('href', url.pathname + url.search + url.hash);
          a.removeAttribute('target');
        } else {
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
        }
      } catch {
        // Leave a malformed address as the editor wrote it.
      }
    }
    if (/button|btn/i.test(a.className) && !a.querySelector('img')) a.classList.add('rc-button');
    if (a.querySelector('img') && !(a.textContent ?? '').trim() && isImageUrl(href))
      a.setAttribute('aria-label', 'Enlarge photo');
  });

  return root.innerHTML;
}
