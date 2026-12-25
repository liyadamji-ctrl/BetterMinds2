import { EmployerHeader } from '@/components/Employer';
import { JobForm } from '@/components/JobForm';
import { Page } from '@/components/Shell';

export default function NewPosting() {
  return (
    <Page>
      <EmployerHeader
        title="Post a Job"
        description="Fill in the details below. Job seekers can see it as soon as you post it."
      />
      <JobForm />
    </Page>
  );
}
