import { useMemo } from 'react';
import { useListPages, useListTournaments } from '@/lib/content';
import { ArrowRight } from 'lucide-react';
import { SiFacebook, SiInstagram } from 'react-icons/si';
import { Link } from 'wouter';
import { CourtHero, CourtHeroSkeleton } from '@/components/court-hero';
import { ErrorState } from '@/components/states';
import { TournamentRow } from '@/components/tournament-row';
import { usePageMeta } from '@/hooks/use-page-meta';
import { splitTournaments } from '@/lib/dates';
import { FACEBOOK, INSTAGRAM, MISSION, asset } from '@/lib/site';

const WAYS_IN = [
  { href: '/deaf-pickleball-clubs', title: 'Find a club', text: 'Look up Deaf pickleball clubs and meet people to play with.' },
  { href: '/player-rating', title: 'Player rating', text: 'Read about ratings before you sign up for an event.', page: true },
  { href: '/local-deaf-pickleball-tournaments', title: 'Local tournaments', text: 'See Deaf pickleball events closer to home.', page: true },
  { href: '/resources', title: 'Resources', text: 'Useful links and information for players.', page: true },
  { href: '/newsletter', title: 'News', text: 'Catch up on the DPUSA newsletter.', page: true },
];

export default function Home() {
  usePageMeta(undefined, MISSION);
  const { data, isLoading, isError, refetch } = useListTournaments();
  const { data: pages } = useListPages();
  const { upcoming, past } = useMemo(() => splitTournaments(data ?? []), [data]);
  const also = upcoming.length > 1 ? upcoming.slice(1, 4) : past.slice(0, 3);
  const slugs = pages && new Set(pages.map((p) => `/${p.slug}`));
  const ways = WAYS_IN.filter((w) => !w.page || !slugs || slugs.has(w.href));

  return (
    <>
      {isLoading ? (
        <CourtHeroSkeleton />
      ) : isError ? (
        <section className="wrap py-14">
          <h1 className="display mb-8 text-5xl">Deaf Pickleball USA</h1>
          <ErrorState what="the next tournament" onRetry={() => void refetch()} />
        </section>
      ) : (
        <CourtHero tournament={upcoming[0]} />
      )}

      <section className="grid lg:grid-cols-[1.25fr_1fr]">
        <div className="flex flex-col justify-center px-5 py-16 md:px-10 lg:py-28 xl:pl-[max(2.5rem,calc((100vw-82rem)/2+2.5rem))] xl:pr-20">
          <h2 className="subhead text-xl text-flag">Our mission</h2>
          <p className="subhead mt-5 text-[clamp(1.45rem,2.5vw,2.25rem)] !leading-[1.3]" data-testid="text-mission">{MISSION}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/about" className="btn bg-primary text-primary-foreground" data-testid="link-home-about">Meet the board</Link>
            <Link href="/contact-dpusa" className="btn border-2 border-foreground" data-testid="link-home-contact">Contact us</Link>
          </div>
        </div>
        <img src={asset('images/medal-podium.jpg')} alt="Medal winners standing on the podium at a national tournament" loading="lazy" className="aspect-[4/3] size-full bg-court object-cover lg:aspect-auto lg:min-h-[38rem]" />
      </section>

      <section className="bg-ball text-ink">
        <div className="wrap py-16 md:py-24">
          <h2 className="display text-[clamp(2.5rem,6vw,5rem)]">Get on court</h2>
          <ul className="mt-8 md:mt-12">
            {ways.map((w) => (
              <li key={w.href} className="border-t-[3px] border-ink">
                <Link href={w.href} className="group grid grid-cols-[1fr_auto] items-center gap-x-6 py-5 md:grid-cols-[1.1fr_1fr_auto] md:py-7" data-testid={`link-way${w.href.replace('/', '-')}`}>
                  <span className="display text-[clamp(1.75rem,3.6vw,3rem)] transition-transform duration-200 md:group-hover:translate-x-4">{w.title}</span>
                  <span className="col-start-1 mt-2 md:col-start-2 md:mt-0">{w.text}</span>
                  <ArrowRight className="col-start-2 row-span-2 row-start-1 size-8 transition-transform group-hover:translate-x-1 md:col-start-3 md:size-11" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {also.length > 0 && (
        <section className="wrap grid gap-10 py-16 md:py-24 lg:grid-cols-[1fr_2.2fr]">
          <div>
            <h2 className="display text-4xl md:text-5xl">{upcoming.length > 1 ? 'Also on the calendar' : 'Recent tournaments'}</h2>
            <Link href="/national-tournaments" className="btn mt-7 bg-primary text-primary-foreground" data-testid="link-all-tournaments">All national tournaments</Link>
          </div>
          <div>{also.map((t) => <TournamentRow key={t.id} tournament={t} />)}</div>
        </section>
      )}

      <section className="on-dark relative isolate flex min-h-[38rem] items-end overflow-hidden bg-court text-line md:min-h-[46rem]">
        <img src={asset('images/overview-courts.jpg')} alt="Aerial view of pickleball courts during a tournament" loading="lazy" className="absolute inset-0 -z-10 size-full object-cover" />
        <div className="w-full bg-ink p-6 md:m-10 md:max-w-xl md:p-10">
          <h2 className="display text-4xl md:text-5xl">See the game</h2>
          <p className="mt-4">Browse photos and videos from our events, and follow along between tournaments.</p>
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <Link href="/photos-2" className="btn bg-ball text-ink" data-testid="link-home-photos">Photos</Link>
            <Link href="/videos" className="btn bg-ball text-ink" data-testid="link-home-videos">Videos</Link>
            <a href={FACEBOOK} target="_blank" rel="noopener noreferrer" className="btn bg-line/15" data-testid="link-home-facebook"><SiFacebook aria-hidden /> Facebook</a>
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="btn bg-line/15" data-testid="link-home-instagram"><SiInstagram aria-hidden /> Instagram</a>
          </div>
        </div>
      </section>
    </>
  );
}
