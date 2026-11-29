import { router, useLocalSearchParams } from 'expo-router';
import { Share, View } from 'react-native';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { QText } from '@/components/QText';
import { Card, CodeBox, Empty, Header, IconCircle, Pill, Row, SkyScreen } from '@/components/ui';
import { dueLabel, firstName } from '@/lib/game';
import { bestAttempt, questionStats, useApp } from '@/lib/store';
import { images } from '@/theme/images';
import { colors } from '@/theme/tokens';

export default function ClassDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data } = useApp();
  const c = data?.classes.find((x) => x.id === id);

  if (!data || !c) {
    return (
      <SkyScreen>
        <Header title="Class" kind="back" />
        <Empty title="Class not found" text="It may have been removed. Go back to see your classes." />
      </SkyScreen>
    );
  }

  const students = data.people.filter((p) => c.studentIds.includes(p.id)).sort((a, b) => b.xp - a.xp);
  const quests = data.quests.filter((q) => q.classId === c.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const share = () => Share.share({ message: `Join my ${c.subject} class "${c.name}" on Questa with code ${c.joinCode}` }).catch(() => {});

  return (
    <SkyScreen>
      <Header title={`${c.name} · ${c.subject}`} kind="back" />
      <CodeBox label="CLASS CODE" code={c.joinCode} note="Students type this in Questa to join." />
      <Row>
        <View style={{ flex: 1 }}>
          <Button label="Share code" variant="tinted" icon="link" onPress={share} />
        </View>
        <View style={{ flex: 1 }}>
          <Button label="New quest" icon="camera" onPress={() => router.push({ pathname: '/create', params: { classId: c.id } })} />
        </View>
      </Row>

      <QText variant="h2">Quests</QText>
      {quests.length === 0 ? <QText variant="caption">No quests yet. Snap a worksheet to make the first one.</QText> : null}
      {quests.map((q) => {
        const s = questionStats(q, data.attempts);
        return (
          <Card key={q.id} onPress={() => router.push({ pathname: '/teacher/insights', params: { quest: q.id } })}>
            <Row>
              <IconCircle name="map" color={c.color} size={40} />
              <View style={{ flex: 1 }}>
                <QText variant="h3">{q.title}</QText>
                <QText variant="caption">
                  {s.players} of {students.length} played · {s.players ? `${s.mastery}% mastery` : dueLabel(q.dueDate)}
                </QText>
              </View>
              <Icon name="chevron" size={16} color={colors.ink300} />
            </Row>
          </Card>
        );
      })}

      <QText variant="h2">Students ({students.length})</QText>
      {students.length === 0 ? (
        <Empty title="Waiting for students" text={`Share ${c.joinCode} with your class. They'll appear here as soon as they join.`} image={images.squad} />
      ) : null}
      {students.map((st) => {
        const done = quests.filter((q) => bestAttempt(data.attempts, q.id, st.id)).length;
        return (
          <Card key={st.id}>
            <Row>
              <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.color, alignItems: 'center', justifyContent: 'center' }}>
                <QText variant="bodyStrong" color={colors.white}>
                  {st.name.slice(0, 1).toUpperCase()}
                </QText>
              </View>
              <View style={{ flex: 1 }}>
                <QText variant="h3">{st.name || firstName(st.email)}</QText>
                <QText variant="caption">
                  {done} of {quests.length} quests done
                </QText>
              </View>
              <Pill label={`${st.xp} XP`} icon="star" bg={colors.sky50} />
            </Row>
          </Card>
        );
      })}
    </SkyScreen>
  );
}
