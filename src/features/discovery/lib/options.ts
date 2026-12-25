/** Types, wording and choices for the Programs and Internships searches, shared with the iPhone app. */
export type Kind = "PROGRAM" | "INTERNSHIP";

export type SavedSearch = {
  id: string;
  query: string;
  area: string;
  location: string;
  level: string;
  freeOnly: boolean;
  remote: boolean;
  jobType: string;
  /** Skills read from a resume, used to personalize internship links. */
  skills: string[];
  /** "" | "internship" | "entry" | "associate" */
  experience: string;
  keywords: string[];
  createdAt: string;
};

export const COPY = {
  PROGRAM: {
    queryLabel: "What do you want to learn?",
    queryPlaceholder: "e.g. data analysis, public speaking, UX design",
    linkVerb: "courses",
  },
  INTERNSHIP: {
    queryLabel: "Internship you want",
    queryPlaceholder: "e.g. marketing intern, software engineer",
    linkVerb: "openings",
  },
} as const;

export const LEVEL_OPTIONS = [
  { value: "", label: "Any Level" },
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];

export const EXPERIENCE_OPTIONS = [
  { value: "", label: "Any Level" },
  { value: "internship", label: "Student / Internship" },
  { value: "entry", label: "Entry Level" },
  { value: "associate", label: "Associate (2+ Years)" },
];

export const EXPERIENCE_LABEL: Record<string, string> = {
  internship: "Student / Internship",
  entry: "Entry Level",
  associate: "Associate (2+ Years)",
};

export const JOB_TYPE_OPTIONS = [
  { value: "internship", label: "Internships" },
  { value: "job", label: "Full-time jobs" },
];
