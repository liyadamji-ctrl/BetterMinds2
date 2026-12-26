import { Discovery } from '@/components/Discovery';
import { Page } from '@/components/Shell';
import { PageTitle } from '@/components/ui';

export default function Internships() {
  return (
    <Page>
      <PageTitle
        title="Internships"
        description="Pick a resume and we will suggest the internships that fit your experience and skills, or search a job title and field yourself. You get links to openings on top job boards."
        size="sm"
      />
      <Discovery kind="INTERNSHIP" />
    </Page>
  );
}
