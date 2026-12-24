import { useGetPage, useListPages, type Page } from '@/lib/content';
import { ArrowRight } from 'lucide-react';
import { Link, useParams } from 'wouter';
import { RichContent } from '@/components/rich-content';
import { ContentSkeleton, EmptyState, ErrorState, PageBanner } from '@/components/states';
import { excerpt, usePageMeta } from '@/hooks/use-page-meta';
import { SECTION_LABELS, errorStatus } from '@/lib/site';
import NotFound from '@/pages/not-found';
import { TournamentLookup } from '@/pages/tournament-detail';

function PageView({ page }: { page: Page }) {
  usePageMeta(page.title, excerpt(page.bodyHtml));
  const { data: pages } = useListPages();
  const siblings = pages?.filter((p) => p.section === page.section && p.id !== page.id) ?? [];
  return (
    <>
      <PageBanner title={page.title} />
      <div className="wrap py-12 md:py-20">
        {page.bodyHtml.trim() ? <RichContent html={page.bodyHtml} title={page.title} /> : (
          <EmptyState title="Nothing posted here yet"><Link href="/contact-dpusa" className="btn bg-ball text-ink" data-testid="link-empty-contact">Ask us a question</Link></EmptyState>
        )}
      </div>
      {siblings.length > 0 && (
        <nav aria-label="Related pages" className="bg-secondary">
          <div className="wrap grid gap-6 py-12 md:grid-cols-[1fr_2fr] md:py-16">
            <h2 className="display text-3xl md:text-4xl">{SECTION_LABELS[page.section]}</h2>
            <ul>{siblings.map((p) => (
              <li key={p.id} className="border-t-2 border-foreground">
                <Link href={`/${p.slug}`} className="group flex items-center justify-between gap-4 py-4 font-bold" data-testid={`link-related-${p.slug}`}>
                  <span className="group-hover:underline group-hover:underline-offset-4">{p.title}</span><ArrowRight className="size-6 shrink-0" aria-hidden />
                </Link>
              </li>
            ))}</ul>
          </div>
        </nav>
      )}
    </>
  );
}

function PageLookup({ slug }: { slug: string }) {
  const { data, isLoading, error, refetch } = useGetPage(slug);
  if (data) return <PageView page={data} />;
  if (isLoading) return <div className="wrap py-20"><ContentSkeleton /></div>;
  if (errorStatus(error) === 404) return <TournamentLookup slug={slug} />;
  return <div className="wrap py-20"><ErrorState what="this page" onRetry={() => void refetch()} /></div>;
}

export default function ContentPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  return /^[a-z0-9-]+$/i.test(slug) ? <PageLookup key={slug} slug={slug.toLowerCase()} /> : <NotFound />;
}
