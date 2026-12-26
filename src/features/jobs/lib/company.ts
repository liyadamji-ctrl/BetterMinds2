/** The name to show for the company behind a job. */
export function companyDisplayName(company: { name: string | null; profileJson: string | null }): string {
  const profile = company.profileJson ? (JSON.parse(company.profileJson) as Record<string, string>) : null;
  return profile?.companyName ?? company.name ?? "A company on Prepped";
}
