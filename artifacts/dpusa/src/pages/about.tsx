import { useGetPage, useListBoardMembers, useListPages } from '@/lib/content';
import { Mail } from 'lucide-react';
import { Link } from 'wouter';
import { RichContent } from '@/components/rich-content';
import { Bone, ContentSkeleton, ErrorState, PageBanner } from '@/components/states';
import { usePageMeta } from '@/hooks/use-page-meta';
import { MISSION, errorStatus, initials } from '@/lib/site';

function Board() {
  const { data, isLoading, isError, refetch } = useListBoardMembers();
  if (isError) return <ErrorState what="the board members" onRetry={() => void refetch()} />;
  if (isLoading)
    return (
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        {[1, 2, 3, 4].map((n) => <Bone key={n} className="aspect-[4/5]" />)}
      </div>
    );
  if (!data?.length) return <p>Board members are not listed right now. <Link href="/contact-dpusa" className="font-bold underline">Contact us</Link> with any questions.</p>;
  return (
    <ul className="grid grid-cols-1 gap-x-6 gap-y-10 min-[420px]:grid-cols-2 lg:grid-cols-4">
      {[...data].sort((a, b) => a.sortOrder - b.sortOrder).map((m) => (
        <li key={m.id} data-testid={`card-board-${m.id}`}>
          <div className="aspect-[4/5] overflow-hidden bg-court text-line">
            {m.photoUrl ? (
              <img src={m.photoUrl} alt={m.name} loading="lazy" className="size-full object-cover object-top" />
            ) : (
              <span aria-hidden className="display grid size-full place-items-center border-[5px] border-line text-7xl">{initials(m.name)}</span>
            )}
          </div>
          <h3 className="subhead mt-4 text-xl">{m.name}</h3>
          <p className="font-semibold text-flag">{m.role}</p>
          {m.email && (
            <a href={`mailto:${m.email}`} className="mt-1 inline-flex min-h-11 max-w-full items-center gap-2 text-base underline underline-offset-4 hover:text-court" data-testid={`link-email-board-${m.id}`}>
              <Mail className="size-5 shrink-0" aria-hidden /> <span className="min-w-0 [overflow-wrap:anywhere]">{m.email}</span>
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}

export default function About() {
  const { data: page, isLoading, error, refetch } = useGetPage('about');
  const { data: pages } = useListPages();
  usePageMeta('About DPUSA', MISSION);
  const more = pages?.filter((p) => p.section === 'about' && !['about', 'contact-dpusa'].includes(p.slug)) ?? [];
  return (
    <>
      <PageBanner title={page?.title ?? 'About DPUSA'} />
      <div className="wrap py-12 md:py-20">
        {isLoading ? <ContentSkeleton /> : page ? <RichContent html={page.bodyHtml} title={page.title} /> : errorStatus(error) === 404 ? <p className="subhead max-w-3xl text-2xl">{MISSION}</p> : <ErrorState what="this page" onRetry={() => void refetch()} />}
      </div>
      <section className="bg-card">
        <div className="wrap py-14 md:py-20">
          <h2 className="display mb-10 text-4xl md:text-6xl">Board members</h2>
          <Board />
        </div>
      </section>
      {more.length > 0 && (
        <section className="on-dark bg-ink text-line">
          <div className="wrap grid gap-8 py-14 md:grid-cols-[1fr_2fr]">
            <h2 className="display text-4xl">How we run</h2>
            <ul>{more.map((p) => (
              <li key={p.id} className="border-t border-line/30"><Link href={`/${p.slug}`} className="subhead block py-4 text-xl hover:text-ball" data-testid={`link-about-${p.slug}`}>{p.title}</Link></li>
            ))}</ul>
          </div>
        </section>
      )}
    </>
  );
}
