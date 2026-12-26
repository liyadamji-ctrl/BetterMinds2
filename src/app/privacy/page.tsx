import Link from "next/link";
import { Bullets, Email, PolicyPage, Section } from "@/features/policies/PolicyPage";
import { OPERATOR_NAME } from "@/features/policies/details";

export const metadata = { title: "Privacy | Prepped" };

export default function PrivacyPage() {
  return (
    <PolicyPage title="Privacy">
      <Section>
        <p>
          Prepped is run by {OPERATOR_NAME}. This page covers the website and the phone app. It explains what we collect,
          why, and who sees it. Questions? Email <Email />.
        </p>
      </Section>
      <Section title="What we collect">
        <Bullets
          items={[
            <>
              <strong>Your account:</strong> your name, email address and the answers you give when you sign up. If you
              sign in with Google, Google shares your name and email with us.
            </>,
            <>
              <strong>What you make:</strong> your resumes, cover letters, saved searches and job applications.
            </>,
            <>
              <strong>Resumes you upload:</strong> we read the text from the file and save that text with your review.
              We don&rsquo;t keep the file itself.
            </>,
            <>
              <strong>Practice interviews:</strong> we save your answers as text, along with your scores. We don&rsquo;t
              save audio or video. If you use the camera, it is analyzed on your own device. If you answer out loud, your
              browser or phone turns speech into text. To do that, it may send the sound to its maker, such as Apple or
              Google.
            </>,
            <>
              <strong>How you use Prepped:</strong> which features you open and use.
            </>,
            <>
              <strong>Recordings of your website visit, only if you click Allow:</strong> we record clicks, scrolling and
              the pages you visit. The app is never recorded. Text you type and personal content on the page are hidden. Recordings made before
              December 25, 2026 may include text that was typed or shown on the page.
            </>,
            <>
              <strong>Payments:</strong> Stripe handles your card. We never see or store your card number. We keep your
              plan and its dates.
            </>,
          ]}
        />
      </Section>
      <Section title="How we use it">
        <p>
          We use your information to run Prepped, give you feedback, fix problems, improve the site and answer your
          emails. We don&rsquo;t sell your information.
        </p>
      </Section>
      <Section title="Who sees it">
        <Bullets
          items={[
            <>
              <strong>Employers:</strong> when you apply to a job on Prepped, that employer sees your name, email,
              resume and any note you add. They can use AI to compare your resume with the job.
            </>,
            <>
              <strong>Our team:</strong> we can see accounts, resume reviews and recordings so we can fix and improve
              Prepped.
            </>,
            <>
              <strong>Companies that help us run Prepped:</strong> Supabase stores our data, Vercel hosts the site, Groq
              runs the AI, Google handles Google sign-in, and Stripe handles payments. When you use an AI feature, the
              text it needs, such as your resume or interview answers, is sent to Groq.
            </>,
            <>
              <strong>The law:</strong> we may share information if the law requires it.
            </>,
          ]}
        />
        <p>
          Links to other job sites and courses take you off Prepped, and those sites have their own privacy rules.
        </p>
      </Section>
      <Section title="Your choices">
        <Bullets
          items={[
            "You can say no to recordings and still use everything.",
            "You can edit or delete your resumes and cover letters, and delete your resume reviews.",
            <>
              You can delete your account and what&rsquo;s in it from the Account page in the app, or on the{" "}
              <Link href="/delete-account" className="font-semibold text-brand hover:underline">
                delete account page
              </Link>
              .
            </>,
            <>
              To get a copy of your information, or if you can&rsquo;t log in to delete it, email <Email /> from the
              address on your account.
            </>,
          ]}
        />
        <p>
          We keep your information until you delete it or ask us to. After you delete your account, we keep counts of
          which features were used, no longer linked to you. If you paid for Pro, Stripe keeps its record of your
          payments, and we may keep payment records when tax law requires it.
        </p>
      </Section>
      <Section title="Age">
        <p>
          Prepped is for people 13 and older. If you think someone younger has an account, email us and we&rsquo;ll
          delete it.
        </p>
      </Section>
      <Section title="Changes">
        <p>
          If we make a big change to this page, we&rsquo;ll tell you by email or on the site before it takes effect.
        </p>
      </Section>
    </PolicyPage>
  );
}
