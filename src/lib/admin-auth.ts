import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { checkAdminLogin, supabaseConfig } from "@/lib/supabase-rest";

// Server only: checks the admin sign-in and signs the sign-in cookie.
//
// The username and password live in Supabase (supabase/admin.sql), stored as a bcrypt hash. Without
// Supabase, ADMIN_USERNAME and ADMIN_PASSWORD environment variables still work as a fallback.

export const ADMIN_COOKIE = "ps_admin";
export const SESSION_SECONDS = 7 * 24 * 60 * 60;

function envCredentials() {
  return { username: process.env.ADMIN_USERNAME ?? "", password: process.env.ADMIN_PASSWORD ?? "" };
}

/** The key that signs the cookie: ADMIN_SESSION_SECRET if set, otherwise derived from the Supabase secret key. */
function signingKey() {
  if (process.env.ADMIN_SESSION_SECRET) return process.env.ADMIN_SESSION_SECRET;
  const supabase = supabaseConfig();
  if (supabase) return createHash("sha256").update(`ps-admin-session\u0000${supabase.key}`).digest("hex");
  const { username, password } = envCredentials();
  return `${username}\u0000${password}`;
}

export function adminConfigured() {
  const { username, password } = envCredentials();
  return Boolean(supabaseConfig() || (username && password));
}

function digest(value: string) {
  return createHash("sha256").update(value).digest();
}

export type LoginCheck = "ok" | "wrong" | "unavailable";

export async function checkCredentials(username: string, password: string): Promise<LoginCheck> {
  if (supabaseConfig()) {
    const result = await checkAdminLogin(username, password);
    if (result === null) return "unavailable";
    return result ? "ok" : "wrong";
  }
  const expected = envCredentials();
  if (!expected.username || !expected.password) return "unavailable";
  // Compares in constant time, so the response time doesn't hint at how close a guess was.
  const userOk = timingSafeEqual(digest(username), digest(expected.username));
  const passOk = timingSafeEqual(digest(password), digest(expected.password));
  return userOk && passOk ? "ok" : "wrong";
}

function sign(payload: string) {
  return createHmac("sha256", signingKey()).update(payload).digest("base64url");
}

/** A cookie value that proves a sign-in until it expires. */
export function createSession() {
  const expires = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
  return `${expires}.${sign(expires)}`;
}

export function sessionValid(value: string | undefined) {
  if (!value || !adminConfigured()) return false;
  const [expires, signature] = value.split(".");
  if (!expires || !signature || Number(expires) * 1000 < Date.now()) return false;
  const expected = Buffer.from(sign(expires));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}
