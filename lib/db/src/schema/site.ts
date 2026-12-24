import { integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const pagesTable = pgTable("pages", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  section: text("section").notNull(),
  bodyHtml: text("body_html").notNull(),
});

export const tournamentsTable = pgTable("tournaments", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  city: text("city").notNull(),
  venue: text("venue"),
  address: text("address"),
  summary: text("summary"),
  registrationUrl: text("registration_url"),
  imageUrl: text("image_url"),
  bodyHtml: text("body_html").notNull(),
});

export const clubsTable = pgTable("clubs", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  url: text("url"),
  logoUrl: text("logo_url"),
});

export const boardMembersTable = pgTable("board_members", {
  id: serial("id").primaryKey(),
  role: text("role").notNull(),
  name: text("name").notNull(),
  email: text("email"),
  photoUrl: text("photo_url"),
  sortOrder: integer("sort_order").notNull(),
});

export const messagesTable = pgTable("messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
