"use client";

import { useEffect } from "react";

/**
 * Supabase sends people to the home page when the reset page isn't on its list
 * of allowed addresses. Pass the link's details on to the reset page, so the
 * link still works.
 */
export function RecoveryRedirect() {
  useEffect(() => {
    const { hash } = window.location;
    if (new URLSearchParams(hash.slice(1)).get("type") === "recovery") {
      window.location.replace(`/reset-password${hash}`);
    }
  }, []);
  return null;
}
