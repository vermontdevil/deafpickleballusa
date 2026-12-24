import { Router, type IRouter } from "express";
import { asc, desc, eq } from "drizzle-orm";
import { db, pagesTable, tournamentsTable, clubsTable, boardMembersTable, messagesTable } from "@workspace/db";
import * as z from "@workspace/api-zod";
import { getViewer, requireAdmin } from "../lib/auth";
import { cleanHtml } from "../lib/sanitize";

const router: IRouter = Router();

type Schema = { safeParse: (v: unknown) => { success: boolean; data?: any } };

/** Only web, mail, phone and site-relative links may be stored. */
const safeUrl = (v: unknown) => v == null || v === "" || (typeof v === "string" && /^(https?:\/\/|mailto:|tel:|\/(?!\/))/i.test(v));

function prepare(data: Record<string, any>) {
  if (![data.url, data.logoUrl, data.photoUrl, data.imageUrl, data.registrationUrl].every(safeUrl)) return null;
  if ([data.startDate, data.endDate].some((d) => d !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(d))) return null;
  return typeof data.bodyHtml === "string" ? { ...data, bodyHtml: cleanHtml(data.bodyHtml) } : data;
}

/** Create, update and delete routes for one editable table. */
function editable(path: string, itemPath: string, table: any, createBody: Schema, updateBody: Schema) {
  const save = (schema: Schema, isUpdate: boolean) => async (req: any, res: any): Promise<void> => {
    const parsed = schema.safeParse(req.body);
    const data = parsed.success ? prepare(parsed.data) : null;
    const id = Number(req.params.id);
    if (!data || (isUpdate && !Number.isInteger(id))) {
      res.status(400).json({ error: "Please check the fields and try again" });
      return;
    }
    try {
      const rows = (isUpdate
        ? await db.update(table).set(data).where(eq(table.id, id)).returning()
        : await db.insert(table).values(data).returning()) as unknown[];
      if (!rows[0]) res.status(404).json({ error: "Not found" });
      else res.status(isUpdate ? 200 : 201).json(rows[0]);
    } catch (err: any) {
      if ((err?.cause?.code ?? err?.code) !== "23505") throw err;
      res.status(409).json({ error: "That web address is already used" });
    }
  };
  router.post(path, requireAdmin, save(createBody, false));
  router.patch(itemPath, requireAdmin, save(updateBody, true));
  router.delete(itemPath, requireAdmin, async (req, res): Promise<void> => {
    await db.delete(table).where(eq(table.id, Number(req.params.id)));
    res.sendStatus(204);
  });
}

router.get("/me", async (req, res): Promise<void> => {
  res.set("Cache-Control", "no-store").json(await getViewer(req));
});

router.get("/pages", async (_req, res): Promise<void> => {
  const { id, slug, title, section } = pagesTable;
  res.json(await db.select({ id, slug, title, section }).from(pagesTable).orderBy(asc(title)));
});
router.get("/pages/:slug", async (req, res): Promise<void> => {
  const [row] = await db.select().from(pagesTable).where(eq(pagesTable.slug, String(req.params.slug)));
  if (!row) res.status(404).json({ error: "Not found" });
  else res.json(row);
});
router.get("/tournaments", async (_req, res): Promise<void> => {
  res.json(await db.select().from(tournamentsTable).orderBy(asc(tournamentsTable.startDate)));
});
router.get("/tournaments/:slug", async (req, res): Promise<void> => {
  const [row] = await db.select().from(tournamentsTable).where(eq(tournamentsTable.slug, String(req.params.slug)));
  if (!row) res.status(404).json({ error: "Not found" });
  else res.json(row);
});
router.get("/clubs", async (_req, res): Promise<void> => {
  res.json(await db.select().from(clubsTable).orderBy(asc(clubsTable.name)));
});
router.get("/board", async (_req, res): Promise<void> => {
  res.json(await db.select().from(boardMembersTable).orderBy(asc(boardMembersTable.sortOrder)));
});

router.post("/messages", async (req, res): Promise<void> => {
  const parsed = z.SendMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Please check the fields and try again" });
    return;
  }
  const [row] = await db.insert(messagesTable).values(parsed.data).returning();
  res.status(201).json(row);
});
router.get("/messages", requireAdmin, async (_req, res): Promise<void> => {
  res.set("Cache-Control", "no-store").json(await db.select().from(messagesTable).orderBy(desc(messagesTable.createdAt)));
});
router.delete("/messages/:id", requireAdmin, async (req, res): Promise<void> => {
  await db.delete(messagesTable).where(eq(messagesTable.id, Number(req.params.id)));
  res.sendStatus(204);
});

editable("/pages", "/pages/by-id/:id", pagesTable, z.CreatePageBody, z.UpdatePageBody);
editable("/tournaments", "/tournaments/by-id/:id", tournamentsTable, z.CreateTournamentBody, z.UpdateTournamentBody);
editable("/clubs", "/clubs/:id", clubsTable, z.CreateClubBody, z.UpdateClubBody);
editable("/board", "/board/:id", boardMembersTable, z.CreateBoardMemberBody, z.UpdateBoardMemberBody);

export default router;
