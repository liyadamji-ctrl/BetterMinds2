import { notFound } from "next/navigation";
import { requireCompany } from "@/features/auth/lib/guard";
import { loadPosting } from "@/features/jobs/lib/companyData";
import { PageHeader } from "@/components/teamstead/ui";
import { JobForm } from "@/features/jobs/components/company/JobForm";

export default async function EditJobPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireCompany();
  const { id } = await params;

  const job = await loadPosting(id, session.userId);
  if (!job) notFound();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Edit Job Posting" />
      <JobForm mode="edit" job={job} />
    </div>
  );
}
