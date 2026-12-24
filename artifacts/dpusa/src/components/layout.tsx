import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useListPages } from '@/lib/content';
import { ChevronDown, Menu } from 'lucide-react';
import { SiFacebook, SiInstagram } from 'react-icons/si';
import { Link, useLocation } from 'wouter';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { FACEBOOK, INSTAGRAM, NAV, SECTION_LABELS, SETTINGS, asset, type NavGroup, type NavLink } from '@/lib/site';
import { cn } from '@/lib/utils';

function useNav() {
  const { data } = useListPages();
  if (!data) return NAV;
  const slugs = new Set(data.map((p) => `/${p.slug}`));
  const live = (l: NavLink) => l.fixed || slugs.has(l.href);
  return NAV.flatMap((item): (NavLink | NavGroup)[] => {
    if (!('links' in item)) return live(item) ? [item] : [];
    const links = item.links.filter(live);
    return links.length ? [{ ...item, links }] : [];
  });
}

const testId = (href: string) => href.replace(/\//g, '-').replace(/^-/, '') || 'home';

function Header() {
  const nav = useNav();
  const [location] = useLocation();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => location === href || location.startsWith(`${href}/`);

  useEffect(() => setOpen(false), [location]);

  const item = 'flex min-h-11 items-center gap-1 whitespace-nowrap px-2.5 text-base font-semibold border-b-4 border-transparent hover:border-line/50';
  const active = 'border-ball hover:border-ball';

  return (
    <header className="on-dark sticky top-0 z-40 bg-ink text-line">
      <div className="mx-auto flex max-w-[90rem] items-center justify-between gap-4 px-4 py-2 md:px-6">
        <Link href="/" aria-label="Deaf Pickleball USA home" className="shrink-0" data-testid="link-home">
          <img src={asset('logo.png')} alt="Deaf Pickleball USA" width={161} height={88} className="h-14 w-auto rounded-md bg-white p-1 md:h-[4.25rem]" />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 xl:flex">
          {nav.map((entry) =>
            'links' in entry ? (
              <DropdownMenu key={entry.label} modal={false}>
                <DropdownMenuTrigger
                  className={cn(item, entry.links.some((l) => isActive(l.href)) && active)}
                  data-testid={`button-menu-${entry.label.toLowerCase().replace(/\W+/g, '-')}`}
                >
                  {entry.label} <ChevronDown className="size-4" aria-hidden />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" sideOffset={10} className="min-w-64 p-2">
                  {entry.links.map((l) => (
                    <DropdownMenuItem key={l.href} asChild className="min-h-11 cursor-pointer px-3 text-base font-semibold">
                      <Link href={l.href} data-testid={`link-nav-${testId(l.href)}`}>{l.label}</Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link key={entry.href} href={entry.href} className={cn(item, isActive(entry.href) && active)} data-testid={`link-nav-${testId(entry.href)}`}>
                {entry.label}
              </Link>
            ),
          )}
        </nav>
        <button type="button" onClick={() => setOpen(true)} className="flex min-h-12 items-center gap-2 rounded-md bg-ball px-4 font-bold text-ink xl:hidden" data-testid="button-open-menu">
          <Menu className="size-6" aria-hidden /> Menu
        </button>
      </div>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="on-dark w-full overflow-y-auto border-0 bg-ink p-6 text-line sm:max-w-md [&>button]:p-2 [&>button]:opacity-100 [&>button_svg]:size-7">
          <SheetTitle className="display text-3xl text-ball">Menu</SheetTitle>
          <SheetDescription className="sr-only">Site navigation</SheetDescription>
          <nav aria-label="Mobile" className="mt-6">
            {nav.map((entry) => {
              const links = 'links' in entry ? entry.links : [entry];
              return (
                <div key={entry.label} className="border-t border-line/20 py-2">
                  {'links' in entry && <p className="pt-2 font-semibold text-line/75">{entry.label}</p>}
                  {links.map((l) => (
                    <Link
                      key={l.href}
                      href={l.href}
                      onClick={() => setOpen(false)}
                      className={cn('subhead flex min-h-12 items-center text-[1.35rem]', isActive(l.href) && 'text-ball')}
                      data-testid={`link-mobile-${testId(l.href)}`}
                    >
                      {l.label}
                    </Link>
                  ))}
                </div>
              );
            })}
          </nav>
        </SheetContent>
      </Sheet>
    </header>
  );
}

function Footer() {
  const { data: pages } = useListPages();
  const link = 'inline-flex min-h-10 items-center py-1 leading-snug underline-offset-4 hover:text-ball hover:underline';
  const fixed: Record<string, NavLink[]> = {
    about: [
      { label: 'About', href: '/about' },
      { label: 'Contact', href: '/contact-dpusa' },
    ],
    info: [],
    media: [],
    local: [
      { label: 'National tournaments', href: '/national-tournaments' },
      { label: 'Deaf pickleball clubs', href: '/deaf-pickleball-clubs' },
    ],
  };
  return (
    <footer className="on-dark bg-ink text-line">
      <div aria-hidden className="net h-6 border-t-4 border-line" />
      <div className="wrap grid gap-12 py-14 lg:grid-cols-[1fr_2.6fr] lg:py-20">
        <div>
          <img src={asset('logo.png')} alt="Deaf Pickleball USA" width={161} height={88} loading="lazy" className="rounded-md bg-white p-2" />
          <div className="mt-6 flex gap-3">
            <a href={FACEBOOK} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="grid size-12 place-items-center rounded-md bg-line/10 hover:bg-court" data-testid="link-facebook">
              <SiFacebook className="size-6" aria-hidden />
            </a>
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="grid size-12 place-items-center rounded-md bg-line/10 hover:bg-flag" data-testid="link-instagram">
              <SiInstagram className="size-6" aria-hidden />
            </a>
          </div>
        </div>
        <nav aria-label="All pages" className="grid gap-x-8 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">
          {Object.entries(SECTION_LABELS).map(([key, label]) => {
            const taken = new Set(Object.values(fixed).flat().map((l) => l.href));
            const links = [
              ...fixed[key],
              ...(pages ?? [])
                .filter((p) => p.section === key && !taken.has(`/${p.slug}`))
                .map((p) => ({ label: p.title, href: `/${p.slug}` })),
            ];
            if (!links.length) return null;
            return (
              <div key={key}>
                <h2 className="subhead text-lg text-ball">{label}</h2>
                <ul className="mt-2">
                  {links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className={link} data-testid={`link-footer-${testId(l.href)}`}>{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </nav>
      </div>
      <div className="wrap flex flex-wrap items-center justify-between gap-3 border-t border-line/20 py-5 text-base text-line/80">
        <span>{SETTINGS.siteName}</span>
      </div>
    </footer>
  );
}

function useScrollReset() {
  const [location] = useLocation();
  const popped = useRef(false);
  useEffect(() => {
    const onPop = () => {
      popped.current = true;
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  useEffect(() => {
    if (!popped.current) window.scrollTo(0, 0);
    popped.current = false;
  }, [location]);
}

/** Site-wide notice, switched on in content/settings.json. */
function Banner() {
  const { enabled, text, link } = SETTINGS.banner;
  if (!enabled || !text) return null;
  return (
    <div role="region" aria-label="Notice" className="bg-ball px-5 py-3 text-center font-bold text-ink" data-testid="banner-site">
      {link ? <a href={link} className="underline underline-offset-4">{text}</a> : text}
    </div>
  );
}

function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-[100dvh] flex-col">
      <a href="#main" className="sr-only z-50 bg-ball px-4 py-3 font-bold text-ink focus:not-sr-only focus:fixed focus:left-3 focus:top-3">Skip to content</a>
      <Header />
      <Banner />
      <main id="main" className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  useScrollReset();
  return <PublicShell>{children}</PublicShell>;
}
