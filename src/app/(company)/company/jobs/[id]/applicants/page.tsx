import { notFound } from "next/navigation";
import { requireCompany } from "@/features/auth/lib/guard";
import { loadApplicants, loadPosting } from "@/features/jobs/lib/companyData";
import { PageHeader } from "@/components/teamstead/ui";
import { ApplicantsList } from "@/features/jobs/components/company/ApplicantsList";

export default async function JobApplicantsPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireCompany();
  const { id } = await params;

  const job = await loadPosting(id, session.userId);
  if (!job) notFound();
  const applicants = await loadApplicants(job.id);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={`Applicants for ${job.title}`} />
      <ApplicantsList jobId={job.id} initialApplicants={applicants} />
    </div>
  );
}
