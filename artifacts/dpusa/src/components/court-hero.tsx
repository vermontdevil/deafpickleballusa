import { useEffect, useState } from 'react';
import type { Tournament } from '@/lib/content';
import { ArrowRight, ExternalLink, MapPin } from 'lucide-react';
import { Link } from 'wouter';
import { Bone } from '@/components/states';
import { formatDateRange, parseLocalDate } from '@/lib/dates';

const RING = Array.from({ length: 12 }, (_, i) => i * 30);

function Ball({ value, label }: { value: string; label: string }) {
  return (
    <svg viewBox="0 0 200 200" className="block size-full" aria-hidden>
      <defs>
        <radialGradient id="ball-light" cx="36%" cy="30%" r="80%">
          <stop offset="0%" stopColor="hsl(63 100% 74%)" />
          <stop offset="50%" stopColor="hsl(var(--ball))" />
          <stop offset="100%" stopColor="hsl(65 90% 40%)" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="98" fill="url(#ball-light)" />
      {RING.map((a) => (
        <g key={a} transform={`rotate(${a} 100 100)`} fill="hsl(var(--kitchen))">
          <ellipse cx="100" cy="11" rx="7" ry="3.4" />
          <ellipse cx="100" cy="31" rx="8" ry="6.5" transform="rotate(15 100 100)" />
        </g>
      ))}
      <text x="100" y="118" textAnchor="middle" fill="hsl(var(--ink))" style={{ fontFamily: 'var(--app-font-display)', fontWeight: 900, fontStyle: 'italic', fontStretch: '80%', fontSize: value.length > 2 ? 62 : 76, letterSpacing: '-0.03em' }}>
        {value}
      </text>
      <text x="100" y="142" textAnchor="middle" fill="hsl(var(--ink))" style={{ fontFamily: 'var(--app-font-sans)', fontWeight: 800, fontSize: 19 }}>
        {label}
      </text>
    </svg>
  );
}

/** The bounce is drawn as rings on the court, so the hit is something you see. */
function CountdownBall({ tournament }: { tournament: Tournament }) {
  const [now, setNow] = useState(() => Date.now());
  const [bounce, setBounce] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const start = parseLocalDate(tournament.startDate).getTime();
  const left = Math.max(0, Math.floor((start - now) / 1000));
  const playing = left === 0;
  const days = Math.floor(left / 86400);
  const dayNumber = Math.floor((now - start) / 86400000) + 1;
  const parts = [
    ['hours', Math.floor((left % 86400) / 3600)],
    ['minutes', Math.floor((left % 3600) / 60)],
    ['seconds', left % 60],
  ] as const;

  return (
    <div className="flex flex-col items-center gap-6">
      <p className="sr-only">{playing ? 'This tournament is happening now.' : `${days} days until the tournament starts.`}</p>
      <button
        type="button"
        onClick={() => setBounce((b) => b + 1)}
        aria-label="Bounce the ball"
        className="relative size-52 rounded-full sm:size-60 xl:size-72"
        data-testid="button-bounce-ball"
      >
        <span key={bounce} className="absolute inset-0">
          {[0.46, 0.6, 0.94].map((delay) => (
            <span key={delay} className="ball-ring absolute inset-0 rounded-full border-[6px] border-line" style={{ animationDelay: `${delay}s` }} />
          ))}
          <span className="ball-drop absolute inset-0 block">
            <Ball value={playing ? `${dayNumber}` : `${days}`} label={playing ? 'day of play' : days === 1 ? 'day to go' : 'days to go'} />
          </span>
        </span>
      </button>
      {playing ? (
        <p className="display text-3xl text-ball" data-testid="status-playing-now">Playing now</p>
      ) : (
        <dl className="grid grid-cols-3 gap-5 text-center" aria-hidden data-testid="text-countdown">
          {parts.map(([label, value]) => (
            <div key={label} className="flex min-w-16 flex-col-reverse">
              <dt className="text-base">{label}</dt>
              <dd className="display text-4xl tabular-nums">{String(value).padStart(2, '0')}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

const court = 'grid border-[5px] border-line bg-court lg:min-h-[min(76dvh,46rem)] lg:grid-cols-[15fr_7fr]';

export function CourtHeroSkeleton() {
  return (
    <section className="bg-flag p-3 md:p-6" role="status" aria-label="Loading the next tournament">
      <div className={court}>
        <div className="space-y-6 p-6 md:p-12">
          <Bone className="h-6 w-40 bg-line/25" />
          <Bone className="h-16 w-11/12 bg-line/25" />
          <Bone className="h-16 w-2/3 bg-line/25" />
          <Bone className="h-8 w-1/2 bg-line/25" />
        </div>
        <div className="grid place-items-center border-t-[5px] border-line bg-kitchen p-12 lg:border-l-[5px] lg:border-t-0">
          <Bone className="size-52 rounded-full bg-line/25" />
        </div>
      </div>
    </section>
  );
}

export function CourtHero({ tournament }: { tournament?: Tournament }) {
  const t = tournament;
  const place = t ? [t.venue, t.address, t.city].filter(Boolean).join(', ') : '';
  return (
    <section className="on-dark overflow-hidden bg-flag p-3 text-line md:p-6">
      <h1 className="sr-only">Deaf Pickleball USA</h1>
      <div className={court}>
        <div className="grid min-w-0 lg:grid-rows-[1fr_auto]">
          <div className="flex flex-col justify-center p-6 md:p-10 xl:p-14">
            <p className="text-lg font-bold text-ball">{t ? 'Next tournament' : 'Deaf Pickleball USA'}</p>
            <h2 className="display mt-3 break-words text-[clamp(2.4rem,5.4vw,5.25rem)]" data-testid="text-featured-name">
              {t ? t.name : 'Pickleball for the Deaf community'}
            </h2>
            {t && <p className="subhead mt-6 text-2xl md:text-3xl" data-testid="text-featured-dates">{formatDateRange(t.startDate, t.endDate)}</p>}
          </div>
          <div className="grid gap-7 border-t-[5px] border-line p-6 md:grid-cols-2 md:p-10 xl:px-14">
            {t ? (
              <>
                <address className="not-italic">
                  <p className="subhead text-xl" data-testid="text-featured-venue">{t.venue || t.city}</p>
                  {t.venue && <p className="mt-1">{t.city}</p>}
                  {t.address && <p>{t.address}</p>}
                  {place && (
                    <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-11 items-center gap-2 font-bold underline decoration-2 underline-offset-4 hover:text-ball" data-testid="link-featured-map">
                      <MapPin className="size-5" aria-hidden /> Open map
                    </a>
                  )}
                </address>
                <div>
                  {t.summary && <p className="mb-5" data-testid="text-featured-summary">{t.summary}</p>}
                  <div className="flex flex-wrap gap-3">
                    <Link href={`/national-tournaments/${t.slug}`} className="btn bg-ball text-ink" data-testid="link-featured-details">
                      Tournament details <ArrowRight className="size-5" aria-hidden />
                    </Link>
                    {t.registrationUrl && (
                      <a href={t.registrationUrl} target="_blank" rel="noopener noreferrer" className="btn bg-ink text-line" data-testid="link-featured-register">
                        Register <ExternalLink className="size-5" aria-hidden />
                      </a>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <>
                <p>No tournament is on the calendar right now. Look back at past events, or find a club and get on court.</p>
                <div className="flex flex-wrap items-start gap-3">
                  <Link href="/deaf-pickleball-clubs" className="btn bg-ball text-ink" data-testid="link-hero-clubs">Find a club</Link>
                  <Link href="/national-tournaments" className="btn bg-ink text-line" data-testid="link-hero-tournaments">Past tournaments</Link>
                </div>
              </>
            )}
          </div>
        </div>
        <div className="flex flex-col border-t-[5px] border-line bg-kitchen lg:flex-row lg:border-l-[5px] lg:border-t-0">
          <div className="grid flex-1 place-items-center overflow-hidden px-6 py-14">
            {t ? (
              <CountdownBall tournament={t} />
            ) : (
              <img src={`${import.meta.env.BASE_URL}logo.png`} alt="" width={161} height={88} />
            )}
          </div>
          <div aria-hidden className="net h-7 border-t-[5px] border-line lg:h-auto lg:w-8 lg:border-l-[5px] lg:border-t-0" />
        </div>
      </div>
    </section>
  );
}
