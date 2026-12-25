import { Choice, Field, T } from './ui';

export type JobTarget = { jobId: string; jobTitle: string; companyName: string; jobDescription: string };
export type KnownJob = { jobId: string; jobTitle: string; companyName: string };

export const emptyJob: JobTarget = { jobId: '', jobTitle: '', companyName: '', jobDescription: '' };

/** The part of a request that says which job this is for. */
export function jobBody(job: JobTarget) {
  if (job.jobId) return { jobId: job.jobId };
  return {
    jobTitle: job.jobTitle.trim(),
    companyName: job.companyName.trim() || undefined,
    jobDescription: job.jobDescription.trim() || undefined,
  };
}

/** Pick a job on Prepped, or describe one from anywhere else. */
export function JobPicker({
  known,
  value,
  onChange,
  companyRequired = false,
}: {
  known: KnownJob[];
  value: JobTarget;
  onChange: (job: JobTarget) => void;
  companyRequired?: boolean;
}) {
  const set = (part: Partial<JobTarget>) => onChange({ ...value, ...part });
  return (
    <>
      {known.length > 0 && (
        <>
          <T kind="bold">Which job?</T>
          <Choice
            options={[
              ...known.map((j) => ({ value: j.jobId, label: `${j.jobTitle} at ${j.companyName}` })),
              { value: '', label: 'Another job' },
            ]}
            value={value.jobId}
            onChange={(jobId) => set({ jobId })}
          />
        </>
      )}
      {!value.jobId && (
        <>
          <Field
            label="Job title"
            placeholder="Marketing intern"
            value={value.jobTitle}
            onChangeText={(jobTitle) => set({ jobTitle })}
            maxLength={150}
          />
          <Field
            label={companyRequired ? 'Company' : 'Company (optional)'}
            value={value.companyName}
            onChangeText={(companyName) => set({ companyName })}
            maxLength={150}
          />
          <Field
            label="Job description (optional)"
            hint="Paste it in for a better match"
            value={value.jobDescription}
            onChangeText={(jobDescription) => set({ jobDescription })}
            multiline
            maxLength={10000}
          />
        </>
      )}
    </>
  );
}
