import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { DEMO_MODE } from "../config";

const COOKIE = "uns_admin";
const SESSION_HOURS = 12;
export const DEMO_ADMIN_PASSWORD = "urbannova-demo";

/** The admin password: ADMIN_PASSWORD, or a known demo password in demo mode. Null = admin disabled. */
export function adminPassword() {
  return process.env.ADMIN_PASSWORD || (DEMO_MODE ? DEMO_ADMIN_PASSWORD : null);
}

// Sessions are signed with a key derived from the password, so changing the
// password signs everyone out.
function key() {
  return createHash("sha256").update(`uns-admin:${process.env.ADMIN_SESSION_SECRET ?? ""}:${adminPassword()}`).digest();
}

function sign(payload: string) {
  return createHmac("sha256", key()).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const x = createHash("sha256").update(a).digest();
  const y = createHash("sha256").update(b).digest();
  return timingSafeEqual(x, y);
}

export function passwordMatches(input: string) {
  const pw = adminPassword();
  return Boolean(pw) && safeEqual(input, pw!);
}

export async function startSession() {
  const exp = Date.now() + SESSION_HOURS * 3_600_000;
  // Secure whenever the request arrived over https (always true behind Vercel/most hosts).
  const h = await headers();
  const proto = h.get("x-forwarded-proto") ?? (/^(localhost|127\.0\.0\.1)(:|$)/.test(h.get("host") ?? "") ? "http" : "https");
  (await cookies()).set(COOKIE, `${exp}.${sign(String(exp))}`, {
    httpOnly: true,
    secure: proto === "https",
    sameSite: "lax",
    path: "/admin",
    maxAge: SESSION_HOURS * 3600,
  });
}

export async function endSession() {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}

export async function isAdmin() {
  // Read the cookie before anything else: it marks every admin page as
  // per-request, so a build without ADMIN_PASSWORD can never bake in a redirect.
  const raw = (await cookies()).get(COOKIE)?.value;
  await connection(); // the expiry check reads the clock, which only makes sense per request
  if (!adminPassword()) return false;
  if (!raw) return false;
  const [exp, sig] = raw.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return safeEqual(sig, sign(exp));
}

/** Call at the top of every admin page and server action. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
