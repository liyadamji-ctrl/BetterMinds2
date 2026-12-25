"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { MwLink } from "@/components/meadow/ui";
import { recoveryClient } from "../lib/recovery";

type Step = "checking" | "ready" | "expired" | "done";

export function ResetPasswordForm() {
  const [step, setStep] = useState<Step>("checking");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // The client reads the login from the link's address by itself.
  useEffect(() => {
    recoveryClient()
      .auth.getSession()
      .then(({ data }) => setStep(data.session ? "ready" : "expired"))
      .catch(() => setStep("expired"));
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    if (password !== String(form.get("confirm") ?? "")) {
      setError("Those passwords don't match.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const { auth } = recoveryClient();
      const { error: failed } = await auth.updateUser({ password });
      if (failed) {
        setError(failed.message);
        return;
      }
      setStep("done");
      // Log out everywhere, in case someone else knew the old password.
      await auth.signOut({ scope: "global" });
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  if (step === "checking") return <p className="text-sm text-slate-600">Checking your link…</p>;

  if (step === "expired") {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-sm text-slate-600">This link has expired or was already used. Ask for a new one.</p>
        <MwLink href="/forgot-password" variant="primary">
          Get a new link
        </MwLink>
      </div>
    );
  }

  if (step === "done") {
    return (
      <div className="flex flex-col gap-4" role="status">
        <p className="text-sm text-slate-600">
          Your password is changed. Log in with the new one here or in the Prepped app.
        </p>
        <MwLink href="/login" variant="primary">
          Log In
        </MwLink>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <TextField
        label="New password"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={6}
        required
      />
      <TextField
        label="New password again"
        name="confirm"
        type="password"
        autoComplete="new-password"
        minLength={6}
        required
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <Button type="submit" disabled={loading}>
        {loading ? "Saving…" : "Save new password"}
      </Button>
    </form>
  );
}
