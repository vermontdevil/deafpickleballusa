export const MISSION =
  'The mission of Deaf Pickleball USA, as the governing and rule-setting body for the sport of pickleball, is to promote the development, growth, and competition of pickleball in the Deaf community in the United States.';

export const FACEBOOK = 'https://www.facebook.com/deafpickleballusa';
export const INSTAGRAM = 'https://www.instagram.com/deafpickleballusa/';

export const asset = (path: string) =>
  `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;

export interface NavLink {
  label: string;
  href: string;
  /** Served by its own screen, so it exists even without a page record. */
  fixed?: boolean;
}

export interface NavGroup {
  label: string;
  links: NavLink[];
}

export const NAV: (NavLink | NavGroup)[] = [
  {
    label: 'About DPUSA',
    links: [
      { label: 'About us', href: '/about', fixed: true },
      { label: 'FAQ', href: '/faq' },
      { label: 'Bylaws', href: '/bylaws' },
      { label: 'Board meeting minutes', href: '/board-meeting-minutes' },
      { label: "President's announcement", href: '/dpusa-presidents-announcement' },
      { label: 'Announcements', href: '/announcement' },
    ],
  },
  { label: 'Player Rating', href: '/player-rating' },
  {
    label: 'Tournaments',
    links: [
      { label: 'National tournaments', href: '/national-tournaments', fixed: true },
      { label: 'Local tournaments', href: '/local-deaf-pickleball-tournaments' },
    ],
  },
  { label: 'Clubs', href: '/deaf-pickleball-clubs', fixed: true },
  { label: 'Resources', href: '/resources' },
  { label: 'News', href: '/newsletter' },
  {
    label: 'Photos & Videos',
    links: [
      { label: 'Photos', href: '/photos-2' },
      { label: 'More photos', href: '/photos' },
      { label: 'Videos', href: '/videos' },
      { label: 'Archive videos', href: '/archieve-videos' },
    ],
  },
  { label: 'Contact', href: '/contact-dpusa', fixed: true },
];

export const SECTION_LABELS: Record<string, string> = {
  about: 'About DPUSA',
  info: 'Player information',
  media: 'Photos and videos',
  local: 'Local play',
};

export function errorStatus(error: unknown): number | undefined {
  return typeof error === 'object' && error !== null && 'status' in error
    ? Number((error as { status: unknown }).status)
    : undefined;
}

export function errorMessage(error: unknown, fallback: string): string {
  const data = (error as { data?: { error?: unknown } } | null)?.data;
  return typeof data?.error === 'string' ? data.error : fallback;
}

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
