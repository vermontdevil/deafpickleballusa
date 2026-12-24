import { useMemo, useState } from 'react';
import { useListClubs, type Club } from '@/lib/content';
import { ExternalLink, Search, X } from 'lucide-react';
import { Link } from 'wouter';
import { Bone, EmptyState, ErrorState, PageBanner } from '@/components/states';
import { usePageMeta } from '@/hooks/use-page-meta';
import { asset, initials } from '@/lib/site';

function ClubTile({ club }: { club: Club }) {
  const body = (
    <>
      <span className="grid size-20 shrink-0 place-items-center overflow-hidden bg-line sm:size-24">
        {club.logoUrl ? <img src={club.logoUrl} alt="" loading="lazy" className="size-full object-contain" /> : <span aria-hidden className="display grid size-full place-items-center bg-court text-3xl text-line">{initials(club.name)}</span>}
      </span>
      <span className="min-w-0 flex-1">
        <span className="subhead block break-words text-xl">{club.name}</span>
        {club.url && <span className="mt-1 inline-flex items-center gap-2 text-base font-semibold text-court group-hover:underline">Visit club <ExternalLink className="size-4" aria-hidden /></span>}
      </span>
    </>
  );
  const cls = 'group flex h-full items-center gap-5 border-t-[3px] border-foreground py-5';
  return club.url ? (
    <a href={club.url} target="_blank" rel="noopener noreferrer" className={cls} data-testid={`link-club-${club.id}`}>{body}</a>
  ) : (
    <div className={cls} data-testid={`card-club-${club.id}`}>{body}</div>
  );
}

export default function Clubs() {
  usePageMeta('Deaf pickleball clubs', 'Find Deaf pickleball clubs in the United States.');
  const { data, isLoading, isError, refetch } = useListClubs();
  const [query, setQuery] = useState('');
  const found = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return (data ?? []).filter((c) => words.every((w) => c.name.toLowerCase().includes(w)));
  }, [data, query]);
  return (
    <>
      <PageBanner title="Deaf pickleball clubs"><p>Find people to play with.</p></PageBanner>
      <div className="wrap py-12 md:py-16">
        {isError ? <ErrorState what="the clubs" onRetry={() => void refetch()} /> : isLoading ? (
          <div role="status" aria-label="Loading clubs" className="grid gap-6 md:grid-cols-2">{[1, 2, 3, 4, 5, 6].map((n) => <Bone key={n} className="h-28" />)}</div>
        ) : !data?.length ? (
          <EmptyState title="No clubs are listed yet"><p className="mb-6">Do you run one? Tell us about it.</p><Link href="/contact-dpusa" className="btn bg-ball text-ink" data-testid="link-add-club">Contact DPUSA</Link></EmptyState>
        ) : (
          <>
            <label htmlFor="club-search" className="subhead text-xl">Search clubs</label>
            <div className="relative mt-3 max-w-2xl">
              <Search className="pointer-events-none absolute left-4 top-1/2 size-6 -translate-y-1/2" aria-hidden />
              <input id="club-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Club name, city or state" className="h-16 w-full rounded-md border-[3px] border-foreground bg-card pl-14 pr-14 text-xl placeholder:text-muted-foreground" data-testid="input-search-clubs" />
              {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="absolute right-2 top-2 grid size-12 place-items-center" data-testid="button-clear-search"><X aria-hidden /></button>}
            </div>
            <p className="mt-4" role="status" data-testid="text-club-count">{found.length} {found.length === 1 ? 'club' : 'clubs'}{query && ` matching "${query}"`}</p>
            {found.length ? (
              <ul className="mt-8 grid gap-x-12 md:grid-cols-2">{found.map((c) => <li key={c.id}><ClubTile club={c} /></li>)}</ul>
            ) : (
              <div className="mt-8"><EmptyState title="No club by that name"><button type="button" onClick={() => setQuery('')} className="btn bg-ball text-ink" data-testid="button-show-all">Show every club</button></EmptyState></div>
            )}
          </>
        )}
      </div>
      <section className="grid bg-secondary md:grid-cols-2">
        <img src={asset('images/tournament-crowd.jpg')} alt="Players gathered at a national tournament" loading="lazy" className="aspect-[4/3] size-full bg-court object-cover" />
        <div className="flex flex-col items-start justify-center p-6 py-12 md:p-14">
          <h2 className="display text-4xl md:text-5xl">Is your club missing?</h2>
          <p className="mt-4 max-w-md">Send us the club name and a link so players can find you.</p>
          <Link href="/contact-dpusa" className="btn mt-7 bg-primary text-primary-foreground" data-testid="link-club-missing">Tell us about your club</Link>
        </div>
      </section>
    </>
  );
}
