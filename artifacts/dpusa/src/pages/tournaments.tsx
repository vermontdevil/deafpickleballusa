import { useMemo } from 'react';
import { useListPages, useListTournaments } from '@/lib/content';
import { Link } from 'wouter';
import { Bone, EmptyState, ErrorState, PageBanner } from '@/components/states';
import { TournamentRow } from '@/components/tournament-row';
import { usePageMeta } from '@/hooks/use-page-meta';
import { splitTournaments } from '@/lib/dates';
import { asset } from '@/lib/site';

export default function Tournaments() {
  usePageMeta('National tournaments', 'Upcoming and past Deaf Pickleball USA national tournaments: dates, venues and details.');
  const { data, isLoading, isError, refetch } = useListTournaments();
  const { data: pages } = useListPages();
  const { upcoming, past } = useMemo(() => splitTournaments(data ?? []), [data]);
  const local = pages?.filter((p) => p.section === 'local' && !['national-tournaments', 'deaf-pickleball-clubs'].includes(p.slug)) ?? [];
  return (
    <>
      <PageBanner title="National tournaments" />
      <div className="wrap py-12 md:py-20">
        {isLoading ? (
          <div role="status" aria-label="Loading tournaments" className="space-y-5">{[1, 2, 3].map((n) => <Bone key={n} className="h-32" />)}</div>
        ) : isError ? (
          <ErrorState what="the tournaments" onRetry={() => void refetch()} />
        ) : (
          <>
            <section>
              <h2 className="display mb-8 text-4xl md:text-6xl">Upcoming</h2>
              {upcoming.length ? upcoming.map((t) => <TournamentRow key={t.id} tournament={t} />) : (
                <EmptyState title="Nothing on the calendar yet"><p>New national tournaments are listed here. Past events are below.</p></EmptyState>
              )}
            </section>
            {past.length > 0 && (
              <section className="mt-20 grid gap-x-14 gap-y-8 lg:grid-cols-[1fr_2.2fr]">
                <div>
                  <h2 className="display text-4xl md:text-5xl">Past tournaments</h2>
                  <img src={asset('images/medalists.jpg')} alt="" loading="lazy" className="mt-8 aspect-square w-full bg-court object-cover max-lg:hidden" />
                </div>
                <div>{past.map((t) => <TournamentRow key={t.id} tournament={t} />)}</div>
              </section>
            )}
          </>
        )}
      </div>
      {local.length > 0 && (
        <section className="bg-ball text-ink">
          <div className="wrap grid gap-8 py-14 md:grid-cols-[1fr_2fr] md:py-20">
            <h2 className="display text-4xl md:text-5xl">Play closer to home</h2>
            <ul>{local.map((p) => (
              <li key={p.id} className="border-t-[3px] border-ink"><Link href={`/${p.slug}`} className="subhead block py-4 text-xl hover:underline" data-testid={`link-local-${p.slug}`}>{p.title}</Link></li>
            ))}</ul>
          </div>
        </section>
      )}
    </>
  );
}
