"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// SHA-256 of the code, so the code itself is not readable in the site's JavaScript.
const CODE_HASH = "293719a6e11c892c609d0cac37a22e31a391a92d503fab4e01f1d4161d0fd190";
const CODE_LENGTH = 16;

/**
 * Typing the secret code anywhere opens the admin area. This is only a hidden shortcut:
 * the admin pages still require signing in with an admin account.
 */
export function SecretCode() {
  const router = useRouter();

  useEffect(() => {
    let typed = "";
    const onKeyDown = async (event: KeyboardEvent) => {
      // Skips Shift, Enter and the like, and browser shortcuts.
      if (event.key?.length !== 1 || event.ctrlKey || event.metaKey) return;
      typed = (typed + event.key).slice(-CODE_LENGTH);
      if (typed.length < CODE_LENGTH || !window.crypto?.subtle) return;

      const digest = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(typed));
      const hex = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
      if (hex !== CODE_HASH) return;
      typed = "";
      router.push("/admin");
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [router]);

  return null;
}
