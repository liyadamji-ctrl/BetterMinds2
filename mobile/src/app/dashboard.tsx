import { router } from 'expo-router';
import { View } from 'react-native';

import { Page } from '@/components/Shell';
import { Badge, Button, Col, Empty, Monogram, PageTitle, Pending, PressCard, T } from '@/components/ui';
import { useSession } from '@/lib/session';
import { useColors } from '@/lib/theme';
import { formatDate, type ResumeSummary } from '@/lib/types';
import { useApi } from '@/lib/useApi';

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

export default function Dashboard() {
  const c = useColors();
  const session = useSession();
  const { data, error, reload } = useApi<{ resumes: ResumeSummary[] }>('/api/resumes');
  const name = session.status === 'signedIn' ? session.me.name : null;
  const firstName = name?.trim().split(/\s+/)[0];
  const isEmpty = data?.resumes.length === 0;

  return (
    <Page gap={32} onRefresh={reload}>
      <Col gap={16}>
        <PageTitle
          title={firstName ? `Hi, ${firstName}` : 'Your resumes'}
          description={
            isEmpty
              ? 'Start with a resume. It only takes a few minutes.'
              : 'Pick up where you left off, or start something new.'
          }
        />
        <Col gap={8} style={{ alignItems: 'flex-start' }}>
          <Button title="Analyze a resume" variant="secondary" size="lg" onPress={() => router.push('/resume-analyzer')} />
          <Button title="Build a new resume" size="lg" onPress={() => router.push('/resume-builder')} />
        </Col>
      </Col>

      <Col gap={16}>
        <T kind="heading">Your Resumes</T>
        {!data ? (
          <Pending error={error} onRetry={() => void reload()} />
        ) : isEmpty ? (
          <Empty
            title="No resumes yet"
            description="Build one from scratch or upload your CV and we will turn it into a resume.">
            <Button title="Build a resume" size="lg" onPress={() => router.push('/resume-builder')} />
          </Empty>
        ) : (
          data.resumes.map((resume) => (
            <PressCard key={resume.id} label={resume.title} onPress={() => router.push(`/resume-builder/edit/${resume.id}`)}>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <Monogram name={resume.title} />
                <View style={{ flex: 1 }}>
                  <T kind="lg">{resume.title}</T>
                  <T color="muted" style={{ marginTop: 2 }}>
                    {capitalize(resume.format)}
                  </T>
                </View>
                <Badge tone={resume.status === 'DRAFT' ? 'neutral' : 'brand'}>{capitalize(resume.status)}</Badge>
              </View>
              <View style={{ borderTopWidth: 1, borderTopColor: c.line, paddingTop: 16 }}>
                <T kind="xs" color="muted">
                  Updated {formatDate(resume.updatedAt)}
                </T>
              </View>
            </PressCard>
          ))
        )}
      </Col>
    </Page>
  );
}
