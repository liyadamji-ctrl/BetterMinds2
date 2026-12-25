import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MeadowScope } from "@/components/meadow/MeadowScope";
import { PageTitle, Wordmark } from "@/components/meadow/ui";
import { CONTACT_EMAIL, POLICIES_READY, POLICIES_UPDATED, POLICY_LINKS } from "./details";

export function PolicyPage({ title, children }: { title: string; children: ReactNode }) {
  if (!POLICIES_READY) notFound();
  return (
    <MeadowScope>
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-3xl items-center px-4 sm:px-6">
          <Wordmark />
        </div>
      </header>
      <main className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-12 sm:px-6">
        <PageTitle title={title} description={`Last updated: ${POLICIES_UPDATED}`} />
        {children}
      </main>
      <footer className="border-t border-line">
        <nav
          aria-label="Policies"
          className="mx-auto flex max-w-3xl gap-4 px-4 py-8 text-sm text-ink-muted sm:px-6"
        >
          <PolicyLinks />
        </nav>
      </footer>
    </MeadowScope>
  );
}

export function PolicyLinks() {
  if (!POLICIES_READY) return null;
  return POLICY_LINKS.map(({ href, label }) => (
    <Link key={href} href={href} className="hover:text-ink">
      {label}
    </Link>
  ));
}

export function Section({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 text-[16px] leading-[26px] text-ink">
      {title && <h2 className="font-serif-mw text-[24px] font-medium leading-8 text-ocean">{title}</h2>}
      {children}
    </section>
  );
}

export function Bullets({ items }: { items: ReactNode[] }) {
  return (
    <ul className="flex list-disc flex-col gap-2 pl-5">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

export function Email() {
  return (
    <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-brand hover:underline">
      {CONTACT_EMAIL}
    </a>
  );
}
