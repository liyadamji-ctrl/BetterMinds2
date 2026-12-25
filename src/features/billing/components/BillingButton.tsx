"use client";

import { useState } from "react";
import { MwButton } from "@/components/meadow/ui";

/** Asks our server for a Stripe page, then goes to it. */
export function BillingButton({ action, children }: { action: "checkout" | "portal"; children: React.ReactNode }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function go() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/billing/${action}`, { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.url) {
        // Stay in the loading state while the browser navigates away.
        window.location.assign(data.url);
        return;
      }
      setError(data.error ?? "Something went wrong. Please try again.");
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    }
    setLoading(false);
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <MwButton variant={action === "checkout" ? "primary" : "secondary"} onClick={go} disabled={loading}>
        {loading ? "Opening…" : children}
      </MwButton>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
