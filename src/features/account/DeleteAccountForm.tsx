"use client";

import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";

export function DeleteAccountForm({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "deleting" | "deleted">("idle");
  const [error, setError] = useState<string | null>(null);

  async function remove(event: FormEvent) {
    event.preventDefault();
    setState("deleting");
    setError(null);
    try {
      const res = await fetch("/api/account", { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.error ?? "Couldn't delete your account. Please try again.");
        setState("idle");
        return;
      }
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
      setState("idle");
      return;
    }
    setState("deleted");
    // The login no longer exists, so only this browser's copy needs clearing.
    await createClient().auth.signOut({ scope: "local" });
  }

  if (state === "deleted") {
    return (
      <p role="status" className="font-semibold text-success">
        Your account and everything in it is deleted.
      </p>
    );
  }

  return (
    <form onSubmit={remove} className="flex flex-col gap-4">
      <p>
        You&rsquo;re logged in as <strong className="text-ink">{email}</strong>.
      </p>
      <label className="flex items-start gap-2 text-ink">
        <input type="checkbox" required className="mt-1" />
        I want to delete this account and everything in it.
      </label>
      {error && <p className="text-red-600">{error}</p>}
      <Button type="submit" variant="danger" disabled={state === "deleting"}>
        {state === "deleting" ? "Deleting…" : "Delete my account"}
      </Button>
    </form>
  );
}
