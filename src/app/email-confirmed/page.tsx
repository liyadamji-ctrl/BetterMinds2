import { AuthFrame } from "@/components/meadow/AuthFrame";

/** Where the confirmation email lands for people who signed up in the iPhone app. */
export default function EmailConfirmedPage() {
  return (
    <AuthFrame>
      <div className="flex flex-col gap-3 text-center">
        <h1 className="font-serif-mw text-[32px] font-medium leading-[38px] text-ocean">Email Confirmed</h1>
        <p className="text-sm text-slate-600">Go back to the Prepped app and log in.</p>
      </div>
    </AuthFrame>
  );
}
