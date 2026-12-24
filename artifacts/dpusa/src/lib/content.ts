/**
 * Site content, read from the files in ../../content and bundled at build time.
 * Pages and tournaments are Markdown with YAML frontmatter; the rest is JSON.
 */
import { marked } from 'marked';
import { parse } from 'yaml';
import boardFile from '../../content/board.json';
import clubsFile from '../../content/clubs.json';

export type Page = { id: number; slug: string; title: string; section: string; bodyHtml: string };
export type Tournament = {
  id: number; slug: string; name: string; startDate: string; endDate: string; city: string; bodyHtml: string;
  venue?: string | null; address?: string | null; summary?: string | null; registrationUrl?: string | null; imageUrl?: string | null;
};
export type Club = { id: number; name: string; url?: string | null; logoUrl?: string | null };
export type BoardMember = { id: number; role: string; name: string; email?: string | null; photoUrl?: string | null; sortOrder: number };

/** Splits frontmatter from Markdown. File names double as web addresses. */
function load<T>(files: Record<string, string>): T[] {
  return Object.entries(files).map(([path, source], index) => {
    const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(source);
    if (!match) throw new Error(`Missing frontmatter in ${path}`);
    return {
      ...parse(match[1]),
      bodyHtml: marked.parse(match[2], { async: false }),
      id: index + 1,
      slug: path.split('/').pop()!.replace(/\.md$/, ''),
    } as T;
  });
}

const pages = load<Page>(import.meta.glob('../../content/pages/*.md', { eager: true, query: '?raw', import: 'default' }))
  .sort((a, b) => a.title.localeCompare(b.title));
const tournaments = load<Tournament>(import.meta.glob('../../content/tournaments/*.md', { eager: true, query: '?raw', import: 'default' }))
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
