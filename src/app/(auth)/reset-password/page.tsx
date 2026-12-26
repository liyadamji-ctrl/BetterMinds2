import Link from "next/link";
import { ResetPasswordForm } from "@/features/auth/components/ResetPasswordForm";
import { AuthFrame } from "@/components/meadow/AuthFrame";

export default function ResetPasswordPage() {
  return (
    <AuthFrame>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="font-serif-mw text-[32px] font-medium leading-[38px] tracking-[-0.01em] text-ocean">
            Set a New Password
          </h1>
          <p className="mt-2 text-[15px] text-ink-muted">
            Changed your mind?{" "}
            <Link href="/login" className="font-semibold text-brand underline-offset-4 hover:underline">
              Log in
            </Link>
          </p>
        </div>
        <ResetPasswordForm />
      </div>
    </AuthFrame>
  );
}
