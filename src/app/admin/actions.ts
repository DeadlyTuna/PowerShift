"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, adminConfigured, createSession, credentialsMatch, SESSION_SECONDS } from "@/lib/admin-auth";

export type LoginState = { error?: string };

export async function login(_previous: LoginState, formData: FormData): Promise<LoginState> {
  if (!adminConfigured()) return { error: "Admin sign-in isn't set up yet. Add ADMIN_USERNAME and ADMIN_PASSWORD in Vercel." };

  const username = String(formData.get("username") ?? "");
  const password = String(formData.get("password") ?? "");
  if (!credentialsMatch(username, password)) {
    // Slows down guessing.
    await new Promise((resolve) => setTimeout(resolve, 900));
    return { error: "That username and password don't match." };
  }

  const store = await cookies();
  store.set(ADMIN_COOKIE, createSession(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    maxAge: SESSION_SECONDS,
  });
  redirect("/admin");
}

export async function logout() {
  const store = await cookies();
  store.delete({ name: ADMIN_COOKIE, path: "/admin" });
  redirect("/admin/login");
}
