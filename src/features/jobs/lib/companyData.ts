import "server-only";
import { db } from "@/lib/db";
import { parseScreeningResult, type ScreeningResult } from "@/features/screening/lib/screeningSchema";
import type { ApplicantRow } from "../components/company/ApplicantsList";
import type { ApplicationStatus, EmploymentType, JobStatus, LocationType } from "./types";

/** What the employer pages show. Used by the website's pages and the app's API, so both agree. */

export async function loadOverview(companyId: string) {
  const [profile, activeJobs, totalApplicants, shortlisted, totalJobs] = await Promise.all([
    db.profile.findUnique({ where: { id: companyId }, select: { name: true, profileJson: true } }),
    db.job.count({ where: { companyId, status: "OPEN" } }),
    db.application.count({ where: { job: { companyId } } }),
    db.application.count({ where: { job: { companyId }, status: "SHORTLISTED" } }),
    db.job.count({ where: { companyId } }),
  ]);
  const details = profile?.profileJson ? (JSON.parse(profile.profileJson) as Record<string, string>) : null;
  return {
    companyName: details?.companyName ?? profile?.name ?? "Your Company",
    activeJobs,
    totalApplicants,
    shortlisted,
    totalJobs,
  };
}

export async function loadPostings(companyId: string) {
  const jobs = await db.job.findMany({
    where: { companyId },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { applications: true } } },
  });
  return jobs.map((job) => ({
    id: job.id,
    title: job.title,
    status: job.status as JobStatus,
    employmentType: job.employmentType as EmploymentType,
    applicants: job._count.applications,
  }));
}

/** Null when the posting doesn't exist or belongs to another company. */
export async function loadPosting(id: string, companyId: string) {
  const job = await db.job.findUnique({ where: { id } });
  if (!job || job.companyId !== companyId) return null;
  return {
    id: job.id,
    title: job.title,
    description: job.description,
    requirements: job.requirements,
    employmentType: job.employmentType as EmploymentType,
    hoursPerWeek: job.hoursPerWeek,
    weeksPerYear: job.weeksPerYear,
    pay: job.pay,
    location: job.location,
    locationType: job.locationType as LocationType,
  };
}

/** Stored JSON is ours, but never let one bad row crash the page. */
function readScreening(json: string | null): ScreeningResult | null {
  if (!json) return null;
  try {
    return parseScreeningResult(JSON.parse(json));
  } catch {
    return null;
  }
}

/** Check that the posting belongs to the company (loadPosting) before calling this. */
export async function loadApplicants(jobId: string): Promise<ApplicantRow[]> {
  const applications = await db.application.findMany({
    where: { jobId },
    orderBy: { createdAt: "desc" },
    include: { user: true, resume: true },
  });
  return applications.map((app) => ({
    id: app.id,
    applicantName: app.user.name,
    applicantEmail: app.user.email,
    note: app.note,
    status: app.status as ApplicationStatus,
    createdAt: app.createdAt.toISOString(),
    resumeTitle: app.resume.title,
    resumeHtml: app.resume.htmlContent,
    matchScore: app.matchScore,
    screening: readScreening(app.screeningJson),
  }));
}
