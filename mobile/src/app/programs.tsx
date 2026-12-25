import { Discovery } from '@/components/Discovery';
import { Page } from '@/components/Shell';
import { PageTitle } from '@/components/ui';

export default function Programs() {
  return (
    <Page>
      <PageTitle
        title="Programs"
        description="Pick a topic to get links to course listings on top learning sites, then enroll in any of them."
        size="sm"
      />
      <Discovery kind="PROGRAM" />
    </Page>
  );
}
