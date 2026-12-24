/**
 * Site content, read from the JSON files in ../../content and bundled at build
 * time. Edit those files (or point a CMS at them) to change the site.
 */
import boardFile from '../../content/board.json';
import clubsFile from '../../content/clubs.json';

export type Page = { id: number; slug: string; title: string; section: string; bodyHtml: string };
export type Tournament = {
  id: number; slug: string; name: string; startDate: string; endDate: string; city: string; bodyHtml: string;
  venue?: string | null; address?: string | null; summary?: string | null; registrationUrl?: string | null; imageUrl?: string | null;
};
export type Club = { id: number; name: string; url?: string | null; logoUrl?: string | null };
export type BoardMember = { id: number; role: string; name: string; email?: string | null; photoUrl?: string | null; sortOrder: number };

/** File names double as web addresses. */
function load<T>(files: Record<string, object>): T[] {
  return Object.entries(files).map(([path, data], index) => ({
    ...data,
    id: index + 1,
    slug: path.split('/').pop()!.replace(/\.json$/, ''),
  })) as T[];
}

const pages = load<Page>(import.meta.glob('../../content/pages/*.json', { eager: true, import: 'default' }))
  .sort((a, b) => a.title.localeCompare(b.title));
const tournaments = load<Tournament>(import.meta.glob('../../content/tournaments/*.json', { eager: true, import: 'default' }))
  .sort((a, b) => a.startDate.localeCompare(b.startDate));
const clubs: Club[] = [...clubsFile.clubs].sort((a, b) => a.name.localeCompare(b.name)).map((c, i) => ({ ...c, id: i + 1 }));
const board: BoardMember[] = [...boardFile.members].sort((a, b) => a.sortOrder - b.sortOrder).map((m, i) => ({ ...m, id: i + 1 }));

function result<T>(data: T | undefined) {
  return {
    data,
    error: data === undefined ? { status: 404 } : null,
    isError: data === undefined,
    isLoading: false,
    isPending: false,
    refetch: async () => undefined,
  };
}

export const useListPages = () => result(pages);
export const useListTournaments = () => result(tournaments);
export const useListClubs = () => result(clubs);
export const useListBoardMembers = () => result(board);
export const useGetPage = (slug: string) => result(pages.find((p) => p.slug === slug));
export const useGetTournament = (slug: string) => result(tournaments.find((t) => t.slug === slug));
