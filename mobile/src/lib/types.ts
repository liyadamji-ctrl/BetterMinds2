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

export const formatDate = (iso: string) => new Date(iso).toLocaleDateString();

export type CoverLetterSummary = { id: string; companyName: string; jobTitle: string; createdAt: string };
export type CoverLetter = CoverLetterSummary & { htmlContent: string };

/* Employers */
export type CompanyOverview = {
  companyName: string;
  activeJobs: number;
  totalApplicants: number;
  shortlisted: number;
  totalJobs: number;
};
export type PostingSummary = { id: string; title: string; status: 'OPEN' | 'CLOSED'; employmentType: string; applicants: number };
export type Posting = {
  id: string;
  title: string;
  description: string;
  requirements: string | null;
  employmentType: string;
  hoursPerWeek: number | null;
  weeksPerYear: number | null;
  pay: string | null;
  location: string | null;
  locationType: string;
};

export type Recommendation = 'STRONG_MATCH' | 'POSSIBLE' | 'WEAK';
export const RECOMMENDATION_LABELS: Record<Recommendation, string> = {
  STRONG_MATCH: 'Strong match',
  POSSIBLE: 'Possible',
  WEAK: 'Weak match',
};
export type Screening = {
  recommendation: Recommendation;
  summary: string;
  matchedSkills: string[];
  missingRequirements: string[];
  experienceFit: string;
  redFlags: string[];
};
export type Applicant = {
  id: string;
  applicantName: string | null;
  applicantEmail: string;
  note: string | null;
  status: string;
  createdAt: string;
  resumeTitle: string;
  resumeHtml: string;
  matchScore: number | null;
  screening: Screening | null;
};
