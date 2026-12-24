import { clerkClient, getAuth } from "@clerk/express";
import type { Request, RequestHandler } from "express";

const adminEmails = () =>
  (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

/** Editors are the verified email addresses listed in ADMIN_EMAILS. */
export async function getViewer(req: Request) {
  const { userId } = getAuth(req);
  if (!userId) return { signedIn: false, isAdmin: false, email: null };
  const user = await clerkClient.users.getUser(userId);
  const verified = user.emailAddresses
    .filter((e) => e.verification?.status === "verified")
    .map((e) => e.emailAddress.toLowerCase());
  const allowed = adminEmails();
  return {
    signedIn: true,
    isAdmin: verified.some((e) => allowed.includes(e)),
    email: user.primaryEmailAddress?.emailAddress ?? null,
  };
}

export const requireAdmin: RequestHandler = async (req, res, next) => {
  const viewer = await getViewer(req);
  if (!viewer.isAdmin) {
    res.status(viewer.signedIn ? 403 : 401).json({ error: "Editors only" });
    return;
  }
  next();
};
