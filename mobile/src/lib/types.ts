export type ResumeSummary = { id: string; title: string; format: string; status: string; updatedAt: string };
export type Resume = ResumeSummary & { htmlContent: string };

export type AnalysisSummary = {
  id: string;
  fileName: string | null;
  jobTitle: string;
  matchScore: number | null;
  createdAt: string;
};
export type AnalysisResult = {
  matchScore: number;
  summary: string;
  strengths: string[];
  gaps: string[];
  suggestions: string[];
  missingKeywords: string[];
};

export type JobSummary = {
  id: string;
  title: string;
  companyName: string;
  employmentType: string;
  locationType: string;
  location: string | null;
  pay: string | null;
};
export type Job = JobSummary & {
  description: string;
  requirements: string | null;
  hoursPerWeek: number | null;
  weeksPerYear: number | null;
  status: string;
};
export type Application = {
  id: string;
  status: string;
  createdAt: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
};

export const EMPLOYMENT_LABELS: Record<string, string> = {
  INTERNSHIP: 'Internship',
  PART_TIME: 'Part-time',
  FULL_TIME: 'Full-time',
};
export const LOCATION_LABELS: Record<string, string> = { REMOTE: 'Remote', ON_SITE: 'On-site', HYBRID: 'Hybrid' };
export const APPLICATION_LABELS: Record<string, string> = {
  SUBMITTED: 'Submitted',
  REVIEWED: 'Reviewed',
  SHORTLISTED: 'Shortlisted',
  REJECTED: 'Rejected',
};

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

export type CoverLetterSummary = { id: string; companyName: string; jobTitle: string; createdAt: string };
export type CoverLetter = CoverLetterSummary & { htmlContent: string };
