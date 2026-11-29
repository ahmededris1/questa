import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { QText } from '@/components/QText';
import { Card, Empty, IconCircle, Progress, Row, SectionTitle, SkyScreen } from '@/components/ui';
import { firstName, greeting } from '@/lib/game';
import { questionStats, useMe } from '@/lib/store';
import { images } from '@/theme/images';
import { colors } from '@/theme/tokens';

export default function TeacherHome() {
  const { profile, school, classes, quests, attempts } = useMe();

  // Questions where fewer than 60% got it right first time.
  const stuck = quests
    .map((q) => {
      const s = questionStats(q, attempts);
      const worst = s.perQuestion.map((x, i) => ({ ...x, i })).sort((a, b) => a.pct - b.pct)[0];
      return s.players && worst && worst.pct < 60 ? { quest: q, worst } : null;
    })
    .filter((x) => x !== null)
    .slice(0, 3);

  return (
    <SkyScreen>
      <Row>
        <Image source={images.teacher} style={styles.avatar} contentFit="cover" />
        <View style={{ flex: 1 }}>
          <QText color={colors.ink700}>{greeting()}</QText>
          <QText variant="h1">{firstName(profile.name)}</QText>
        </View>
      </Row>
      <QText variant="caption">{school ? school.name : 'Independent teacher'}</QText>

      {classes.length === 0 ? (
        <Empty title="Start with a class" text="Make a class, share its code, and your students can join in seconds." image={images.squad}>
          <Button label="Create a class" icon="plus" onPress={() => router.push('/class/new')} />
        </Empty>
      ) : (
        <Card onPress={() => router.push('/create')}>
          <Row>
            <View style={{ flex: 1, gap: 6 }}>
              <QText variant="label">NEW QUEST IN ABOUT A MINUTE</QText>
              <QText variant="h2">Snap a page, get a playable quest</QText>
            </View>
            <Image source={images.snap} style={styles.snap} contentFit="cover" />
          </Row>
          <Button label="Snap now" icon="camera" onPress={() => router.push('/create')} />
        </Card>
      )}

      {stuck.length ? (
        <>
          <SectionTitle title="Needs your attention" />
          {stuck.map(({ quest, worst }) => (
            <Card key={quest.id} onPress={() => router.push({ pathname: '/teacher/insights', params: { quest: quest.id } })}>
              <Row>
                <IconCircle name="insights" color={colors.coral} />
                <View style={{ flex: 1 }}>
                  <QText variant="h3">
                    {worst.wrongCount} {worst.wrongCount === 1 ? 'student' : 'students'} stuck on Q{worst.i + 1}
                  </QText>
                  <QText variant="caption">{quest.title} · tap to see why</QText>
                </View>
              </Row>
            </Card>
          ))}
        </>
      ) : null}

      {classes.length ? (
        <>
          <SectionTitle title="My classes" action="All" onAction={() => router.push('/teacher/classes')} />
          <Row style={{ flexWrap: 'wrap' }}>
            {classes.slice(0, 4).map((c) => {
              const latest = quests.filter((q) => q.classId === c.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
              const played = latest ? new Set(attempts.filter((a) => a.questId === latest.id).map((a) => a.studentId)).size : 0;
              const n = c.studentIds.length;
              return (
                <Card key={c.id} style={{ width: '47%' }} onPress={() => router.push(`/class/${c.id}`)}>
                  <IconCircle name="classes" color={c.color} size={36} />
                  <QText variant="h3">
                    {c.name} · {c.subject}
                  </QText>
                  <QText variant="caption">{!n ? 'No students yet' : latest ? `${played} of ${n} played latest` : `${n} students`}</QText>
                  <Progress value={n ? played / n : 0} color={c.color} height={8} />
                </Card>
              );
            })}
          </Row>
        </>
      ) : null}
    </SkyScreen>
  );
}

const styles = StyleSheet.create({
  avatar: { width: 52, height: 52, borderRadius: 26 },
  snap: { width: 110, height: 110, borderRadius: 20 },
});
