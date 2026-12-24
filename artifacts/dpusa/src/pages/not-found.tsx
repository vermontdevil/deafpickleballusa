import { Link } from 'wouter';
import { usePageMeta } from '@/hooks/use-page-meta';

export default function NotFound() {
  usePageMeta('Page not found');
  return (
    <section className="on-dark bg-flag p-3 text-line md:p-6">
      <div className="relative grid min-h-[60dvh] content-center border-[5px] border-line bg-court p-6 md:p-16">
        <h1 className="display text-[clamp(3rem,10vw,8rem)]" data-testid="text-not-found">Out of bounds</h1>
        <p className="mt-5 max-w-xl text-xl">This page does not exist, or it has moved. Try the menu, or start again from the home page.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="btn bg-ball text-ink" data-testid="link-not-found-home">Home page</Link>
          <Link href="/national-tournaments" className="btn bg-ink" data-testid="link-not-found-tournaments">Tournaments</Link>
        </div>
      </div>
    </section>
  );
}
