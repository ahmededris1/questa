import { Image } from 'expo-image';
import { router } from 'expo-router';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import { QText } from '@/components/QText';
import { Card, CodeBox, Empty, IconCircle, Row, SkyScreen } from '@/components/ui';
import { personName, useApp, useMe } from '@/lib/store';
import { images } from '@/theme/images';
import { colors } from '@/theme/tokens';

export default function AdminOverview() {
  const { signOut } = useApp();
  const { school, people, classes, quests, attempts } = useMe();

  if (!school) {
    return (
      <SkyScreen>
        <QText variant="display">Your school</QText>
        <Empty title="Set up your school" text="Create your school to get a code for your teachers." image={images.school}>
          <Button label="Create school" icon="plus" onPress={() => router.push('/onboarding')} />
        </Empty>
        <Button label="Sign out" variant="soft" icon="logout" onPress={signOut} />
      </SkyScreen>
    );
  }

  const teachers = people.filter((p) => p.role === 'teacher' && p.schoolId === school.id);
  const activeTeachers = teachers.filter((t) => quests.some((q) => q.authorId === t.id)).length;
  const students = new Set(classes.flatMap((c) => c.studentIds)).size;
  const mastery = attempts.length ? Math.round((attempts.reduce((s, a) => s + a.correct / a.total, 0) / attempts.length) * 100) : null;

  const kpis = [
    { n: `${activeTeachers} / ${teachers.length}`, l: 'Teachers posting quests', i: 'squad' as const, c: colors.primary },
    { n: String(students), l: 'Students in classes', i: 'me' as const, c: colors.purple },
    { n: String(attempts.length), l: 'Quests played', i: 'map' as const, c: colors.mint },
    { n: mastery === null ? '–' : `${mastery}%`, l: 'Average mastery', i: 'trophy' as const, c: colors.orange },
  ];

  return (
    <SkyScreen skyHeight={460}>
      <View style={{ alignItems: 'center' }}>
        <Image source={images.school} style={{ width: 200, height: 200, borderRadius: 100 }} contentFit="cover" />
      </View>
      <QText variant="display">{school.name}</QText>
      <Row style={{ flexWrap: 'wrap' }}>
        {kpis.map((k) => (
          <Card key={k.l} style={{ width: '47%' }}>
            <IconCircle name={k.i} color={k.c} size={36} />
            <QText variant="h1">{k.n}</QText>
            <QText variant="caption">{k.l}</QText>
          </Card>
        ))}
      </Row>
      <CodeBox label="TEACHER CODE" code={school.joinCode} note="Teachers enter this in Me → Join a school." />

      <QText variant="h2">Teachers</QText>
      {teachers.length === 0 ? <QText variant="caption">No teachers yet. Share the code above to invite them.</QText> : null}
      {teachers.map((t) => {
        const mine = classes.filter((c) => c.teacherId === t.id);
        return (
          <Card key={t.id}>
            <Row>
              <IconCircle name="classes" color={colors.primary} size={38} />
              <View style={{ flex: 1 }}>
                <QText variant="h3">{personName(people, t.id)}</QText>
                <QText variant="caption">
                  {mine.length} {mine.length === 1 ? 'class' : 'classes'} · {quests.filter((q) => q.authorId === t.id).length} quests
                </QText>
              </View>
            </Row>
          </Card>
        );
      })}
      <Button label="Sign out" variant="soft" icon="logout" onPress={signOut} />
    </SkyScreen>
  );
}
