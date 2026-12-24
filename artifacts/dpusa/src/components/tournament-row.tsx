import type { Tournament } from '@/lib/content';
import { ArrowRight } from 'lucide-react';
import { Link } from 'wouter';
import { formatDateRange, parseLocalDate } from '@/lib/dates';

export function TournamentRow({ tournament: t }: { tournament: Tournament }) {
  const start = parseLocalDate(t.startDate);
  return (
    <Link
      href={`/national-tournaments/${t.slug}`}
      className="group grid grid-cols-[4.5rem_1fr] items-center gap-x-5 border-t-[3px] border-foreground py-6 md:grid-cols-[7rem_1fr_auto] md:gap-x-8"
      data-testid={`card-tournament-${t.id}`}
    >
      <span className="grid aspect-square place-content-center self-start bg-court text-center text-line transition-transform group-hover:-rotate-3">
        <span className="text-base font-bold leading-tight">{start.toLocaleDateString('en-US', { month: 'short' })}</span>
        <span className="display text-3xl md:text-5xl">{start.getDate()}</span>
      </span>
      <span className="min-w-0">
        <span className="subhead block text-xl group-hover:underline group-hover:decoration-[3px] group-hover:underline-offset-4 md:text-3xl">{t.name}</span>
        <span className="mt-2 block text-muted-foreground">
          {formatDateRange(t.startDate, t.endDate)}
          <br />
          {[t.venue, t.city].filter(Boolean).join(', ')}
        </span>
      </span>
      <ArrowRight className="hidden size-9 transition-transform group-hover:translate-x-2 md:block" aria-hidden />
    </Link>
  );
}
