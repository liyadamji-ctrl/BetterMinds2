import { requireUser } from "@/features/auth/lib/guard";
import { EmailTemplateCard } from "@/features/cover-letters/components/EmailTemplateCard";
import { EMAIL_TEMPLATES } from "@/features/cover-letters/lib/emailTemplates";

export default async function EmailTemplatesPage() {
  await requireUser();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-serif-mw text-[32px] font-medium leading-[38px] tracking-[-0.01em] text-ocean sm:text-[40px] sm:leading-[46px]">Email Templates</h1>
        <p className="mt-1 text-slate-600">
          Open a template to edit it right here, then copy it and fill in the bracketed details. Use them alongside your cover letters.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {EMAIL_TEMPLATES.map((template, index) => (
          <EmailTemplateCard
            key={template.title}
            id={`template-${index}`}
            title={template.title}
            subject={template.subject}
            body={template.body}
          />
        ))}
      </div>
    </div>
  );
}
