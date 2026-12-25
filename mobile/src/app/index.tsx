import { router } from 'expo-router';
import ArrowRight from 'lucide-react-native/icons/arrow-right';
import BadgeCheck from 'lucide-react-native/icons/badge-check';
import Briefcase from 'lucide-react-native/icons/briefcase';
import CircleCheck from 'lucide-react-native/icons/circle-check';
import Clock from 'lucide-react-native/icons/clock';
import FileSearch from 'lucide-react-native/icons/file-search';
import FileText from 'lucide-react-native/icons/file-text';
import Mail from 'lucide-react-native/icons/mail';
import MapPin from 'lucide-react-native/icons/map-pin';
import Mic from 'lucide-react-native/icons/mic';
import Sprout from 'lucide-react-native/icons/sprout';
import Users from 'lucide-react-native/icons/users';
import { useRef } from 'react';
import { View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LandingPage, Wordmark } from '@/components/Shell';
import { Badge, Button, Card, Col, Link, Monogram, Row, T } from '@/components/ui';
import { openLink, useFeedbackUrl } from '@/lib/links';
import { fonts, useColors } from '@/lib/theme';

const FEATURES = [
  {
    Icon: FileSearch,
    title: 'Resume Analyzer',
    body: 'Paste a job description and see how your resume matches it, with specific feedback to improve.',
  },
  {
    Icon: Mail,
    title: 'Cover Letters',
    body: 'Get a first draft written for the job. Edit it until it sounds like you.',
  },
  {
    Icon: Briefcase,
    title: 'Jobs and Internships',
    body: 'Apply to openings posted on Prepped, and get quick links to listings on other job boards.',
  },
  {
    Icon: Users,
    title: 'Programs',
    body: 'Explore programs and courses in your field, and save your searches to revisit the ones you like.',
  },
];

const STEPS = [
  { title: 'Build Your Resume', body: 'Start with a template or bring your CV.' },
  {
    title: 'Practice and Polish',
    body: 'See how your resume stacks up for a job, write a cover letter and run a mock interview.',
  },
  {
    title: 'Apply with Confidence',
    body: 'Apply to jobs and internships, then keep track of every application in one place.',
  },
];

const TIPS = [
  'Start each bullet with an action verb',
  'Add a number to your club leadership role',
  'Move your project above your coursework',
];

const login = () => router.push('/login');
const signup = () => router.push('/signup');

/** The website's home page, for people who aren't signed in. */
export default function Home() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const feedbackUrl = useFeedbackUrl();
  const scroll = useRef<ScrollViewInstance>(null);
  const howItWorksY = useRef(0);

  return (
    <LandingPage
      scrollRef={scroll}
      actions={
        <>
          <Button title="Log In" variant="ghost" size="sm" onPress={login} />
          <Button title="Get Started" size="sm" onPress={signup} />
        </>
      }>
      <View style={{ paddingHorizontal: 16, paddingTop: 48, paddingBottom: 64, gap: 48 }}>
        <View>
          <T kind="hero">Your career starts here.</T>
          <T kind="lead" color="muted" style={{ marginTop: 20 }}>
            Build a resume, practice your interviews, and apply to internships, all in one calm place. Job hunting is
            stressful. We keep it to one next step at a time.
          </T>
          <View style={{ marginTop: 32, gap: 16, alignItems: 'flex-start' }}>
            <Button title="Create a free account" size="hero" square onPress={signup} />
            <Button
              title="See how it works"
              size="hero"
              square
              variant="secondary"
              onPress={() => scroll.current?.scrollTo({ y: howItWorksY.current, animated: true })}
            />
          </View>
          <T kind="md" color="muted" style={{ marginTop: 20 }}>
            Free to start. No credit card needed.
          </T>
        </View>
        <Example />
      </View>

      <View
        style={{ borderTopWidth: 1, borderTopColor: c.line, backgroundColor: c.band, paddingHorizontal: 16, paddingVertical: 64 }}>
        <T kind="title">Tools for every step of the search</T>
        <T kind="lead" color="muted" style={{ marginTop: 12 }}>
          From first draft to final interview, there’s a feature for each stage. Use the ones you need, in any order.
        </T>
        <Col gap={16} style={{ marginTop: 40 }}>
          <Card style={{ backgroundColor: c.brand }}>
            <FileText size={28} strokeWidth={1.6} color={c.onBrand} />
            <T kind="heading" color="onBrand" style={{ marginTop: 24, fontFamily: fonts.serifRegular }}>
              Resume Builder
            </T>
            <T kind="md" color="onBrand" style={{ marginTop: 8, opacity: 0.9 }}>
              Choose a template and answer a few questions, or upload your CV and we’ll turn it into a clean resume you
              can edit and export.
            </T>
          </Card>
          {FEATURES.map(({ Icon, title, body }) => (
            <Card key={title}>
              <Icon size={28} strokeWidth={1.6} color={c.brand} />
              <T kind="lg" color="brand" header style={{ marginTop: 16 }}>
                {title}
              </T>
              <T kind="md" color="muted" style={{ marginTop: 8 }}>
                {body}
              </T>
            </Card>
          ))}
          <Card style={{ backgroundColor: c.sky }}>
            <Mic size={28} strokeWidth={1.6} color={c.ink} />
            <T kind="heading" color="ink" style={{ marginTop: 16, fontFamily: fonts.serifRegular }}>
              Interview Practice
            </T>
            <T kind="md" style={{ marginTop: 8 }}>
              Run a mock interview for the job you want and get scored feedback before the real one.
            </T>
          </Card>
        </Col>
      </View>

      <View
        onLayout={(e) => {
          howItWorksY.current = e.nativeEvent.layout.y;
        }}
        style={{ paddingHorizontal: 16, paddingVertical: 64 }}>
        <T kind="title">How It Works</T>
        <Col gap={32} style={{ marginTop: 40 }}>
          {STEPS.map((step, i) => (
            <View key={step.title} style={{ flexDirection: 'row', gap: 16 }}>
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  backgroundColor: c.seafoam,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <T kind="md" weight="semibold" color="onSeafoam">
                  {i + 1}
                </T>
              </View>
              <View style={{ flex: 1 }}>
                <T kind="lg" header>
                  {step.title}
                </T>
                <T kind="md" color="muted" style={{ marginTop: 4 }}>
                  {step.body}
                </T>
              </View>
            </View>
          ))}
        </Col>
      </View>

      <View style={{ paddingHorizontal: 16, paddingBottom: 64 }}>
        <View style={{ borderRadius: 28, backgroundColor: c.soft, padding: 24, gap: 24, alignItems: 'flex-start' }}>
          <View>
            <Row gap={8}>
              <Sprout size={20} color={c.brand} />
              <T weight="semibold" color="brand">
                For Employers
              </T>
            </Row>
            <T kind="heading" style={{ marginTop: 12 }}>
              Hiring? Shortlist resumes in minutes.
            </T>
            <T kind="md" color="muted" style={{ marginTop: 8 }}>
              Post an opening, review applicants, and let AI score each resume against the job. You decide who moves
              forward.
            </T>
          </View>
          <Button
            title="Post a job"
            size="xl"
            variant="secondary"
            onPress={signup}
            icon={<ArrowRight size={18} color={c.ink} />}
          />
        </View>
      </View>

      <View
        style={{ borderTopWidth: 1, borderTopColor: c.line, paddingHorizontal: 16, paddingVertical: 64, gap: 24, alignItems: 'flex-start' }}>
        <View>
          <T kind="title" style={{ maxWidth: 300 }}>
            Ready for your first step?
          </T>
          <Row gap={8} style={{ marginTop: 8 }}>
            <BadgeCheck size={18} color={c.brand} />
            <T kind="md" color="muted">
              Free to start. No card needed.
            </T>
          </Row>
        </View>
        <Button title="Create a free account" size="xl" onPress={signup} />
      </View>

      <Col
        gap={12}
        style={{
          borderTopWidth: 1,
          borderTopColor: c.line,
          paddingHorizontal: 16,
          paddingTop: 32,
          paddingBottom: 32 + insets.bottom,
        }}>
        <Wordmark size={20} />
        <T color="muted">© {new Date().getFullYear()} Prepped</T>
        <Row gap={16}>
          {feedbackUrl && <Link color="muted" onPress={() => openLink(feedbackUrl)}>Give Feedback</Link>}
          <Link color="muted" onPress={login}>Log In</Link>
          <Link color="muted" onPress={signup}>Sign Up</Link>
        </Row>
      </Col>
    </LandingPage>
  );
}

/** A made-up job and resume review, showing what students see inside. */
function Example() {
  const c = useColors();
  return (
    <View accessible accessibilityLabel="Example job and resume review">
      <View style={{ borderRadius: 28, backgroundColor: c.soft, padding: 20, gap: 16 }}>
        <Card padding={20} gap={16}>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Monogram name="Northwind Studio" />
            <View style={{ flex: 1 }}>
              <T kind="lg">Product Design Intern</T>
              <T kind="md" color="muted">
                Northwind Studio
              </T>
            </View>
            <Badge tone="seafoam">New</Badge>
          </View>
          <Row gap={16} style={{ flexWrap: 'wrap' }}>
            <Row gap={6}>
              <MapPin size={16} color={c.muted} />
              <T color="muted">Remote</T>
            </Row>
            <Row gap={6}>
              <Clock size={16} color={c.muted} />
              <T color="muted">12 weeks</T>
            </Row>
            <T weight="semibold">$28/hr</T>
          </Row>
          <Row style={{ justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: c.line, paddingTop: 16 }}>
            <T kind="xs" color="muted">
              Posted 2 days ago
            </T>
            <T kind="xs" weight="semibold" color="warning">
              5 days left
            </T>
          </Row>
        </Card>
        <Card padding={20}>
          <Row style={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
            <T kind="md" weight="semibold">
              Resume Review
            </T>
            <T kind="title">72</T>
          </Row>
          <View style={{ marginTop: 12, height: 8, borderRadius: 4, overflow: 'hidden', backgroundColor: c.sunken }}>
            <View style={{ width: '72%', height: 8, borderRadius: 4, backgroundColor: c.teal }} />
          </View>
          <Col gap={8} style={{ marginTop: 16 }}>
            {TIPS.map((tip) => (
              <View key={tip} style={{ flexDirection: 'row', gap: 10 }}>
                <CircleCheck size={18} strokeWidth={1.6} color={c.teal} />
                <T color="muted" style={{ flex: 1 }}>
                  {tip}
                </T>
              </View>
            ))}
          </Col>
        </Card>
      </View>
      <T kind="xs" color="muted" style={{ marginTop: 12, textAlign: 'center' }}>
        Example job and resume review
      </T>
    </View>
  );
}
