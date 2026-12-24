import { SiFacebook, SiInstagram } from 'react-icons/si';
import { RichContent } from '@/components/rich-content';
import { Bone, ErrorState, PageBanner } from '@/components/states';
import { usePageMeta } from '@/hooks/use-page-meta';
import { useGetPage, useListBoardMembers } from '@/lib/content';
import { FACEBOOK, INSTAGRAM, errorStatus } from '@/lib/site';

function ContactList() {
  const { data: board } = useListBoardMembers();
  return (
    <div className="border-[5px] border-court bg-card p-5 md:p-9">
      <h2 className="display text-4xl">Email us</h2>
      <ul className="mt-6 divide-y">
        {board?.filter((m) => m.email).map((m) => (
          <li key={m.id} className="py-4">
            <p className="font-bold">{m.role}</p>
            <a href={`mailto:${m.email}`} className="break-all font-semibold text-primary underline" data-testid={`link-email-${m.id}`}>{m.email}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Contact() {
  usePageMeta('Contact DPUSA', 'How to reach Deaf Pickleball USA.');
  const { data: page, isLoading, error, refetch } = useGetPage('contact-dpusa');
  return (
    <>
      <PageBanner title="Contact DPUSA" />
      <div className="wrap grid items-start gap-12 py-10 md:py-16 lg:grid-cols-2 lg:gap-16">
        <ContactList />
        <div className="min-w-0">
          {isLoading ? (
            <div role="status" aria-label="Loading" className="space-y-4"><Bone className="h-8 w-2/3" /><Bone className="h-5" /><Bone className="h-5 w-5/6" /></div>
          ) : page ? (
            <RichContent html={page.bodyHtml} title={page.title} />
          ) : errorStatus(error) !== 404 ? (
            <ErrorState what="the membership information" onRetry={() => void refetch()} />
          ) : null}
          <h2 className="display mt-12 text-3xl first:mt-0">Follow along</h2>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href={FACEBOOK} target="_blank" rel="noopener noreferrer" className="btn bg-court text-line" data-testid="link-contact-facebook"><SiFacebook aria-hidden /> Facebook</a>
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="btn bg-flag text-line" data-testid="link-contact-instagram"><SiInstagram aria-hidden /> Instagram</a>
          </div>
        </div>
      </div>
    </>
  );
}
