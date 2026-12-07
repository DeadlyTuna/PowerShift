import { createHash, createHmac, timingSafeEqual } from "node:crypto";

// Server only: reads the admin settings and signs the sign-in cookie.

export const ADMIN_COOKIE = "ps_admin";
export const SESSION_SECONDS = 7 * 24 * 60 * 60;

function settings() {
  const username = process.env.ADMIN_USERNAME ?? "";
  const password = process.env.ADMIN_PASSWORD ?? "";
  // A separate secret is better, but the sign-in still works from the username and password alone.
  const secret = process.env.ADMIN_SESSION_SECRET || `${username}\u0000${password}`;
  return { username, password, secret };
}

export function adminConfigured() {
  const { username, password } = settings();
  return Boolean(username && password);
}

function digest(value: string) {
  return createHash("sha256").update(value).digest();
}

/** Compares in constant time, so the response time doesn't hint at how close a guess was. */
export function credentialsMatch(username: string, password: string) {
  const expected = settings();
  if (!adminConfigured()) return false;
  const userOk = timingSafeEqual(digest(username), digest(expected.username));
  const passOk = timingSafeEqual(digest(password), digest(expected.password));
  return userOk && passOk;
}

function sign(payload: string) {
  return createHmac("sha256", settings().secret).update(payload).digest("base64url");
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
