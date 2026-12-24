import { sql } from "drizzle-orm";
import { db, pagesTable, tournamentsTable, clubsTable, boardMembersTable } from "@workspace/db";
import content from "../seed/content.json";
import { cleanHtml } from "./sanitize";

const flyers: Record<string, string | undefined> = content.flyers;
const bodies: Record<string, string | undefined> = content.tournamentBodies;

const past = [
  ["2021-national-tournament", "2021-09-25", "2021-09-26", "Encinitas, California", "Bobby Riggs Racquet and Paddle Club", null],
  ["2022-national-tournament", "2022-11-03", "2022-11-06", "The Villages, Florida", null, null],
  ["2023-national-tournament", "2023-11-03", "2023-11-05", "Gilbert, Arizona", "Gilbert Regional Park", null],
  ["2024-austin", "2024-11-07", "2024-11-10", "Dripping Springs (Austin), Texas", "Dreamland", null],
  ["2025-baltimore-maryland", "2025-10-09", "2025-10-12", "Baltimore, Maryland", "Bounce Pickleball", "1726 Reisterstown Rd, Pikesville, MD 21208"],
  ["2026-fresno", "2026-10-08", "2026-10-11", "Fresno, California", null, null],
] as const;

/** Loads the content migrated from the old site into an empty database, once. */
export async function seedIfEmpty() {
  await db.transaction(async (tx) => {
    // Only one server instance may seed at a time.
    await tx.execute(sql`select pg_advisory_xact_lock(727001)`);
    if ((await tx.select({ id: pagesTable.id }).from(pagesTable).limit(1)).length) return;

    await tx.insert(pagesTable).values(content.pages.map((p) => ({ ...p, bodyHtml: cleanHtml(p.bodyHtml) })));
    await tx.insert(clubsTable).values(content.clubs);
    await tx.insert(boardMembersTable).values(content.board);
    await tx.insert(tournamentsTable).values([
      ...past.map(([slug, startDate, endDate, city, venue, address]) => ({
        slug,
        name: `${slug.slice(0, 4)} National Deaf Pickleball Tournament`,
        startDate,
        endDate,
        city,
        venue,
        address,
        imageUrl: flyers[slug.slice(0, 4)],
        bodyHtml: cleanHtml(bodies[slug] ?? ""),
      })),
      {
        slug: "2027-columbus",
        name: "2027 National Deaf Pickleball Tournament",
        startDate: "2027-10-07",
        endDate: "2027-10-10",
        city: "Columbus, Ohio",
        venue: "Match Point Pickleball Club",
        address: "350 McCormick Blvd, Columbus, Ohio 43213",
        summary: "Four days of pickleball at an indoor facility with 38 courts.",
        bodyHtml:
          "<ul><li>Men's, women's and mixed doubles, by skill and age division</li><li>Competitive play for all levels</li><li>Community, fun and lasting connections</li><li>Awards and surprises</li></ul>",
      },
    ]);
  });
}
