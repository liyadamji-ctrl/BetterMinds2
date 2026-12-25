import { router } from 'expo-router';

import { EmployerEmpty, EmployerHeader, StatCard } from '@/components/Employer';
import { Page } from '@/components/Shell';
import { Button, Col, Pending } from '@/components/ui';
import type { CompanyOverview } from '@/lib/types';
import { useApi } from '@/lib/useApi';

export default function Overview() {
  const { data, error, reload } = useApi<CompanyOverview>('/api/company/overview');
  if (!data) {
    return (
      <Page>
        <Pending error={error} onRetry={() => void reload()} />
      </Page>
    );
  }
  const postJob = <Button title="Post a Job" size="employer" onPress={() => router.push('/company/jobs/new')} />;
  return (
    <Page gap={32} onRefresh={reload}>
      <EmployerHeader
        title={`Welcome, ${data.companyName}`}
        description="Manage your job postings and review candidate applications from here."
        action={postJob}
      />
      <Col gap={16}>
        <StatCard label="Active Job Postings" value={data.activeJobs} onPress={() => router.push('/company/jobs')} />
        <StatCard label="Total Applicants" value={data.totalApplicants} />
        <StatCard label="Shortlisted Candidates" value={data.shortlisted} />
      </Col>
      {data.totalJobs === 0 && (
        <EmployerEmpty
          title="No job postings yet"
          description="Create your first job posting to start receiving applications from candidates on Prepped.">
          {postJob}
        </EmployerEmpty>
      )}
    </Page>
  );
}
