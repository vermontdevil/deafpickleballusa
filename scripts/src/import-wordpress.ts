/**
 * One-time import of the old WordPress site into artifacts/api-server/src/seed/content.json,
 * copying referenced images and PDFs into artifacts/dpusa/public/media.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import * as cheerio from "cheerio";

const SITE = "https://deafpickleballusa.com";
const root = path.resolve(import.meta.dirname, "../..");
const mediaDir = path.join(root, "artifacts/dpusa/public/media");
mkdirSync(mediaDir, { recursive: true });
const failed: string[] = [];
const cache = new Map<string, Promise<string>>();

function media(src: string): Promise<string> {
  const url = new URL(src, SITE);
  if (!/(^|\.)deafpickleballusa\.com$/.test(url.hostname) || !url.pathname.includes("/wp-content/uploads/")) return Promise.resolve(url.href);
  let job = cache.get(url.pathname);
  if (!job) {
    job = (async () => {
      let name = url.pathname.split("/uploads/")[1].replace(/[^a-zA-Z0-9._-]+/g, "-");
      const convert = /\.(tiff?|heic)$/i.test(name);
      const video = /\.(mov|mp4)$/i.test(name);
      const out = video ? name.replace(/\.\w+$/, ".mp4") : convert ? name.replace(/\.\w+$/, ".jpg") : name;
      const file = path.join(mediaDir, out);
      if (!existsSync(file) && video) {
        // Shrink the original recordings so they stream well and play in every browser.
        execFileSync("ffmpeg", ["-v", "error", "-y", "-i", SITE + url.pathname, "-vf", "scale='min(960,iw)':-2", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "30", "-preset", "veryfast", "-c:a", "aac", "-b:a", "64k", "-movflags", "+faststart", file + ".part.mp4"]);
        renameSync(file + ".part.mp4", file);
      }
      if (!existsSync(file)) {
        const res = await fetch(SITE + url.pathname);
        if (!res.ok) { failed.push(url.href); return url.href; }
        const raw = convert ? path.join("/tmp", name) : file;
        writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
        if (/\.(jpe?g|png|tiff?|heic|webp)$/i.test(name)) {
          try { execFileSync("magick", [raw, "-auto-orient", "-resize", "1400x1400>", "-strip", "-quality", "80", file]); }
          catch { failed.push(url.href); }
        }
      }
      return "/media/" + out;
    })();
    cache.set(url.pathname, job);
  }
  return job;
}

async function load(link: string) {
  const res = await fetch(link);
  if (!res.ok) throw new Error(res.status + " " + link);
  const $ = cheerio.load(await res.text());
  const main = $("#brx-content").length ? $("#brx-content") : $("main");
  return { $, main };
}

const local = (href: string) => {
  const u = new URL(href, SITE);
  if (!/(^|\.)deafpickleballusa\.com$/.test(u.hostname) || u.pathname.includes("/wp-")) return href;
  return u.pathname.replace(/\/$/, "") || "/";
};

async function clean($: cheerio.CheerioAPI, main: cheerio.Cheerio<any>, title: string) {
  main.find("script,style,template,noscript,form,svg,button,input").remove();
  for (const el of main.find("img").toArray()) {
    const $el = $(el);
    const src = $el.attr("data-src") || $el.attr("src") || "";
    if (!src || src.startsWith("data:")) { $el.remove(); continue; }
    const alt = $el.attr("alt") ?? "";
    for (const a of Object.keys(el.attribs)) $el.removeAttr(a);
    $el.attr({ src: await media(src), alt, loading: "lazy" });
  }
  for (const el of main.find("video").toArray()) {
    const src = $(el).attr("src") || $(el).find("source").attr("src");
    for (const a of Object.keys(el.attribs)) $(el).removeAttr(a);
    $(el).empty();
    if (src) $(el).attr({ src: await media(src), controls: "", preload: "metadata", playsinline: "" });
  }
  for (const el of main.find("iframe").toArray()) {
    const src = $(el).attr("data-src") || $(el).attr("src") || "";
    const t = $(el).attr("title") ?? "Video";
    for (const a of Object.keys(el.attribs)) $(el).removeAttr(a);
    $(el).attr({ src, title: t, allowfullscreen: "" });
  }
  for (const el of main.find("a[href]").toArray()) {
    const href = $(el).attr("href")!;
    $(el).attr("href", href.includes("/wp-content/uploads/") ? await media(href) : /^(mailto:|tel:|#)/.test(href) ? href : local(href));
  }
  main.find("h1,h2").first().filter((_, el) => $(el).text().trim().toLowerCase() === title.toLowerCase()).remove();
  main.find("*").each((_, el: any) => {
    for (const a of Object.keys(el.attribs ?? {})) {
      if (!["href", "src", "alt", "loading", "title", "allowfullscreen", "controls", "preload", "playsinline", "colspan", "rowspan", "target"].includes(a)) $(el).removeAttr(a);
    }
  });
  // Page-builder wrappers carry no meaning once their classes are gone.
  for (const el of main.find("div,section,span,article").toArray().reverse()) {
    const $el = $(el);
    if (!$el.text().trim() && !$el.find("img,iframe,video").length && !el.children.some((c: any) => ["img", "iframe", "video"].includes(c.name))) $el.remove();
    else $el.replaceWith($el.contents());
  }
  return (main.html() ?? "").replace(/<!--[\s\S]*?-->/g, "").replace(/\n\s*\n+/g, "\n").trim();
}

const wp = (await (await fetch(SITE + "/wp-json/wp/v2/pages?per_page=100")).json()) as any[];
const decode = (s: string) => cheerio.load(s).text();

const tournamentSlugs = ["2026-fresno", "2025-baltimore-maryland", "2024-austin", "2023-national-tournament", "2022-national-tournament", "2021-national-tournament"];
const skip = ["national-tournaments", "deaf-pickleball-clubs", "contact-dpusa"];
const sections: Record<string, string> = {
  about: "about", bylaws: "about", faq: "about", "board-meeting-minutes": "about", "dpusa-presidents-announcement": "about", announcement: "about",
  "player-rating": "info", resources: "info", newsletter: "info", "contact-dpusa": "info",
  videos: "media", "archieve-videos": "media", photos: "media", "photos-2": "media", "austin-tx": "media",
};
const titles: Record<string, string> = { "archieve-videos": "Archived Videos", "photos-2": "Photos", photos: "Photo Archive", bylaws: "Bylaws and Guidelines" };

const pages: any[] = [];
const tournamentBodies: Record<string, string> = {};
const tournamentText: Record<string, string> = {};
for (const p of wp) {
  const home = new URL(p.link).pathname === "/";
  if (home || skip.includes(p.slug)) continue;
  let title = decode(p.title.rendered);
  const { $, main } = await load(p.link);
  if (p.slug === "about") main.find(".board-member-card").closest("section").remove();
  const bodyHtml = await clean($, main, title);
  if (tournamentSlugs.includes(p.slug)) {
    tournamentBodies[p.slug] = bodyHtml;
    tournamentText[p.slug] = cheerio.load(bodyHtml).text().replace(/\s+/g, " ").slice(0, 500);
  } else {
    title = p.link.includes("/local-deaf-pickleball-tournaments/photos") ? "Arizona Photo Gallery" : p.slug === "dpusa-presidents-announcement" ? "DPUSA President's Announcement" : titles[p.slug] ?? (title === title.toUpperCase() ? title.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()).replace("Dpusa", "DPUSA") : title);
    pages.push({ slug: p.link.includes("/local-deaf-pickleball-tournaments/photos") ? "arizona-photos" : p.slug, title, section: sections[p.slug] ?? "local", bodyHtml });
  }
}

const board: any[] = [];
{
  const { $, main } = await load(SITE + "/about/");
  for (const el of main.find(".board-member-card").toArray()) {
    const card = $(el).parent();
    const img = card.find("img").first();
    const src = img.attr("data-src") || img.attr("src");
    const email = card.find('a[href^="mailto:"]').attr("href")?.slice(7) ?? null;
    card.find("a,img").remove();
    const lines = card.find("*").toArray().filter((n) => !$(n).children().length).map((n) => $(n).text().trim()).filter(Boolean);
    board.push({ role: lines[0], name: lines[1] ?? "Vacant", email, photoUrl: src && !src.startsWith("data:") ? await media(src) : null, sortOrder: board.length + 1 });
  }
}

const clubs: any[] = [];
{
  const { $, main } = await load(SITE + "/deaf-pickleball-clubs/");
  let logo: string | null = null;
  for (const el of main.find("img, a, h2, h3, h4, h5, p").toArray()) {
    const $el = $(el);
    if (el.tagName === "img") {
      const src = $el.attr("data-src") || $el.attr("src");
      if (src && !src.startsWith("data:")) logo = src;
      continue;
    }
    if ($el.find("a,img,h2,h3,h4,h5,p").length) continue;
    const name = $el.text().trim();
    if (!name || !logo) continue;
    const url = $el.attr("href") ?? $el.closest("a").attr("href") ?? $el.parent().find("a[href]").attr("href") ?? null;
    clubs.push({ name, url, logoUrl: await media(logo) });
    logo = null;
  }
}

const contact = await load(SITE + "/contact-dpusa/");
const contactHtml = await clean(contact.$, contact.main, "Contact DPUSA");
pages.push({ slug: "contact-dpusa", title: "Contact DPUSA", section: "info", bodyHtml: contactHtml.replace("<h3>Contact DPUSA</h3>", "") });

// Flyers shown on the tournament index.
const flyers: Record<string, string> = {};
{
  const { $, main } = await load(SITE + "/national-tournaments/");
  let year = "";
  for (const el of main.find("h1,h2,h3,h4,img").toArray()) {
    if (el.tagName !== "img") year = $(el).text().match(/20\d\d/)?.[0] ?? year;
    else {
      const src = $(el).attr("data-src") || $(el).attr("src");
      if (year && src && !src.startsWith("data:")) flyers[year] ??= await media(src);
    }
  }
}

mkdirSync(path.join(root, "artifacts/api-server/src/seed"), { recursive: true });
writeFileSync(path.join(root, "artifacts/api-server/src/seed/content.json"), JSON.stringify({ flyers, pages, tournamentBodies, board, clubs, contactHtml }, null, 1));
console.log(JSON.stringify({ flyers, dup: pages.map((p) => p.slug).filter((v, i, a) => a.indexOf(v) !== i), hosts: [...new Set(Object.values(tournamentBodies).concat(pages.map((p) => p.bodyHtml)).join(" ").match(/<iframe[^>]*src="https?:\/\/[^\/"]+/g)?.map((m) => m.split("//")[1]))], tournamentText, contactHtml: contactHtml.slice(0, 2500), board, clubs, failed, files: cache.size, pages: pages.map((p) => [p.slug, p.title, p.section, p.bodyHtml.length, (p.bodyHtml.match(/<img/g) ?? []).length, (p.bodyHtml.match(/<iframe/g) ?? []).length]) }));
