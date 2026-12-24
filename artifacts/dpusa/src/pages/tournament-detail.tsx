import { useGetTournament, type Tournament } from '@/lib/content';
import { ArrowLeft, ExternalLink, MapPin } from 'lucide-react';
import { Link, useParams } from 'wouter';
import { RichContent } from '@/components/rich-content';
import { ContentSkeleton, ErrorState, PageBanner } from '@/components/states';
import { excerpt, usePageMeta } from '@/hooks/use-page-meta';
import { formatDateRange, todayString } from '@/lib/dates';
import { errorStatus } from '@/lib/site';
import NotFound from '@/pages/not-found';

export function TournamentView({ tournament: t }: { tournament: Tournament }) {
  usePageMeta(t.name, t.summary || `${formatDateRange(t.startDate, t.endDate)} in ${t.city}. ${excerpt(t.bodyHtml)}`);
  const today = todayString();
  const past = t.endDate < today;
  const place = [t.venue, t.address, t.city].filter(Boolean).join(', ');
  return (
    <>
      <PageBanner title={t.name} eyebrow={past ? 'Past tournament' : t.startDate <= today ? 'Playing now' : 'Upcoming tournament'}>
        {t.summary && <p>{t.summary}</p>}
      </PageBanner>
      <div className="wrap grid items-start gap-12 py-10 md:py-16 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <aside className="border-[5px] border-court bg-card p-6 lg:sticky lg:top-28 lg:order-2" aria-label="Tournament facts">
          <dl className="space-y-5">
            <div><dt className="text-base text-muted-foreground">When</dt><dd className="subhead text-2xl" data-testid="text-tournament-dates">{formatDateRange(t.startDate, t.endDate)}</dd></div>
            <div>
              <dt className="text-base text-muted-foreground">Where</dt>
              <dd data-testid="text-tournament-place">
                <span className="subhead block text-xl">{t.venue || t.city}</span>
                {t.address && <span className="block">{t.address}</span>}
                {t.venue && <span className="block">{t.city}</span>}
              </dd>
            </div>
          </dl>
          <div className="mt-6 grid gap-3">
            {!past && t.registrationUrl && (
              <a href={t.registrationUrl} target="_blank" rel="noopener noreferrer" className="btn bg-flag text-line" data-testid="link-register">Register <ExternalLink className="size-5" aria-hidden /></a>
            )}
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`} target="_blank" rel="noopener noreferrer" className="btn border-2 border-foreground" data-testid="link-map"><MapPin className="size-5" aria-hidden /> Open map</a>
          </div>
        </aside>
        <div className="min-w-0">
          {t.imageUrl && <img src={t.imageUrl} alt={t.name} className="mb-10 max-h-[46rem] w-auto max-w-full rounded-md" />}
          <RichContent html={t.bodyHtml} title={t.name} />
          <Link href="/national-tournaments" className="mt-14 inline-flex min-h-11 items-center gap-2 font-bold underline decoration-2 underline-offset-4" data-testid="link-back-tournaments"><ArrowLeft className="size-5" aria-hidden /> All national tournaments</Link>
        </div>
      </div>
    </>
  );
}

export function TournamentLookup({ slug }: { slug: string }) {
  const { data, isLoading, error, refetch } = useGetTournament(slug);
  if (data) return <TournamentView tournament={data} />;
  if (isLoading) return <div className="wrap py-20"><ContentSkeleton /></div>;
  if (errorStatus(error) === 404) return <NotFound />;
  return <div className="wrap py-20"><ErrorState what="this tournament" onRetry={() => void refetch()} /></div>;
}

export default function TournamentDetail() {
  const { slug = '' } = useParams<{ slug: string }>();
  return /^[a-z0-9-]+$/i.test(slug) ? <TournamentLookup key={slug} slug={slug.toLowerCase()} /> : <NotFound />;
}
