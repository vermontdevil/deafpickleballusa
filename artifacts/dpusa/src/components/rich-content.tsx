import { useEffect, useMemo, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLocation } from 'wouter';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { isImageUrl, prepareHtml } from '@/lib/prepare-html';

interface Photo {
  src: string;
  alt: string;
}

function toPhoto(img: HTMLImageElement): Photo {
  const href = img.closest('a')?.getAttribute('href') ?? '';
  return { src: isImageUrl(href) ? href : img.currentSrc || img.src, alt: img.alt };
}

export function RichContent({ html, title }: { html: string; title?: string }) {
  const [, setLocation] = useLocation();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [index, setIndex] = useState(0);
  const markup = useMemo(() => ({ __html: prepareHtml(html, title) }), [html, title]);
  const open = photos.length > 0;

  useEffect(() => {
    if (photos.length < 2) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % photos.length);
      if (e.key === 'ArrowLeft') setIndex((i) => (i - 1 + photos.length) % photos.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [photos.length]);

  const enlarge = (img: HTMLImageElement) => {
    const gallery = img.closest('.gallery');
    const imgs = gallery
      ? [...gallery.querySelectorAll('img')].filter((i) => {
          const href = i.closest('a')?.getAttribute('href');
          return !href || isImageUrl(href);
        })
      : [img];
    setIndex(Math.max(0, imgs.indexOf(img)));
    setPhotos(imgs.map(toPhoto));
  };

  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    const target = e.target as HTMLElement;
    const link = target.closest('a');
    const href = link?.getAttribute('href') ?? '';
    const img = target.closest('img') ?? (link && isImageUrl(href) ? link.querySelector('img') : null);
    if (img && (link ? isImageUrl(href) : img.closest('.gallery'))) {
      e.preventDefault();
      enlarge(img);
      return;
    }
    if (link && /^\/(?!\/)/.test(href) && !/\.\w{2,5}([?#].*)?$/.test(href) && link.target !== '_blank') {
      e.preventDefault();
      setLocation(href);
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target instanceof HTMLImageElement) {
      e.preventDefault();
      enlarge(e.target);
    }
  };

  const photo = photos[index];
  const step = (by: number) => setIndex((i) => (i + by + photos.length) % photos.length);

  return (
    <>
      <div className="rc" onClick={onClick} onKeyDown={onKeyDown} dangerouslySetInnerHTML={markup} />
      <Dialog open={open} onOpenChange={(o) => !o && setPhotos([])}>
        <DialogContent className="on-dark flex h-[100dvh] w-screen max-w-none flex-col gap-3 border-0 bg-ink p-4 text-line sm:rounded-none md:p-6 [&>button]:right-4 [&>button]:top-4 [&>button]:p-2 [&>button]:text-line [&>button]:opacity-100 [&>button_svg]:size-7">
          <DialogTitle className="pr-14 text-lg" data-testid="text-photo-position">
            Photo {index + 1} of {photos.length}
          </DialogTitle>
          <DialogDescription className="sr-only">Enlarged photo</DialogDescription>
          <div className="flex min-h-0 flex-1 items-center justify-center">
            {photo && <img src={photo.src} alt={photo.alt} className="max-h-full max-w-full object-contain" />}
          </div>
          {photos.length > 1 && (
            <div className="flex justify-center gap-3">
              <button type="button" className="btn bg-ball text-ink" onClick={() => step(-1)} data-testid="button-previous-photo">
                <ChevronLeft aria-hidden /> Previous
              </button>
              <button type="button" className="btn bg-ball text-ink" onClick={() => step(1)} data-testid="button-next-photo">
                Next <ChevronRight aria-hidden />
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
