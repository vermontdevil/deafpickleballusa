import type { ReactNode } from 'react';
import { RotateCw } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Bone({ className }: { className?: string }) {
  return <div aria-hidden className={cn('animate-pulse rounded-md bg-foreground/10', className)} />;
}

export function ContentSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="space-y-5">
      <Bone className="h-9 w-2/3 max-w-md" />
      <Bone className="h-5 w-full max-w-2xl" />
      <Bone className="h-5 w-11/12 max-w-2xl" />
      <Bone className="h-5 w-3/4 max-w-xl" />
      <Bone className="mt-8 aspect-video w-full max-w-3xl" />
    </div>
  );
}

export function ErrorState({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <div role="alert" className="max-w-2xl bg-card p-6 md:p-10" data-testid="status-error">
      <h2 className="display text-3xl">That shot hit the net</h2>
      <p className="mt-3">We could not load {what}. Check your connection and try again.</p>
      <button type="button" onClick={onRetry} className="btn mt-6 bg-primary text-primary-foreground" data-testid="button-retry">
        <RotateCw className="size-5" aria-hidden /> Try again
      </button>
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="relative overflow-hidden border-4 border-line bg-court p-8 text-line md:p-12" data-testid="status-empty">
      <div aria-hidden className="absolute inset-y-0 right-[22%] w-1 bg-line/40" />
      <div className="on-dark relative max-w-xl">
        <h2 className="display text-3xl md:text-4xl">{title}</h2>
        {children && <div className="mt-4">{children}</div>}
      </div>
    </div>
  );
}

export function PageBanner({ title, eyebrow, children }: { title: string; eyebrow?: string; children?: ReactNode }) {
  return (
    <header className="on-dark relative overflow-hidden bg-court text-line">
      <div aria-hidden className="absolute inset-y-0 right-[9%] w-1.5 bg-line/90 max-md:hidden" />
      <div aria-hidden className="absolute right-0 top-1/2 h-1.5 w-[9%] bg-line/90 max-md:hidden" />
      <div className="wrap relative py-10 md:py-16">
        <div className="md:max-w-[84%]">
          {eyebrow && <p className="mb-3 font-bold text-ball">{eyebrow}</p>}
          <h1 className="display break-words text-[clamp(2.25rem,6vw,4.75rem)]" data-testid="text-page-title">{title}</h1>
          {children && <div className="mt-5 max-w-2xl text-xl leading-relaxed">{children}</div>}
        </div>
      </div>
      <div aria-hidden className="h-3 bg-flag" />
    </header>
  );
}
