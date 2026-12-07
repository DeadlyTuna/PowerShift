"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, adminConfigured, checkCredentials, createSession, SESSION_SECONDS } from "@/lib/admin-auth";

export type LoginState = { error?: string };

export async function login(_previous: LoginState, formData: FormData): Promise<LoginState> {
  if (!adminConfigured()) return { error: "Admin sign-in isn't set up yet. Add SUPABASE_URL and SUPABASE_SECRET_KEY in Vercel." };

  const username = String(formData.get("username") ?? "").slice(0, 60);
  const password = String(formData.get("password") ?? "").slice(0, 200);
  const result = await checkCredentials(username, password);
  if (result === "unavailable") {
    return { error: "Sign-in isn't available right now. Check that supabase/admin.sql was run in Supabase, then try again." };
  }
  if (result === "wrong") {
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
