import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { QText } from '@/components/QText';
import { Card, Empty, IconCircle, Pill, Row, SectionTitle, SkyScreen } from '@/components/ui';
import { dueLabel, firstName, greeting, liveStreak, today } from '@/lib/game';
import { personName, useMe } from '@/lib/store';
import { images } from '@/theme/images';
import { colors } from '@/theme/tokens';

export default function StudentHome() {
  const { profile, classes, quests, attempts, people } = useMe();
  const done = new Set(attempts.map((a) => a.questId));
  const todo = quests.filter((q) => !done.has(q.id)).sort((a, b) => (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999'));
  const next = todo[0];
  const streak = liveStreak(profile.streak, profile.lastPlayed);
  const week = lastSevenDays(streak, profile.lastPlayed);
  const classOf = (id: string) => classes.find((c) => c.id === id);

  return (
    <SkyScreen>
      <Row style={{ justifyContent: 'space-between' }}>
        <Row>
          <View style={styles.avatar}>
            <Image source={images.nuriEncourage} style={{ width: 44, height: 44 }} contentFit="contain" />
          </View>
          <View>
            <QText color={colors.ink700}>{greeting()}</QText>
            <QText variant="h1">{firstName(profile.name)} 👋</QText>
          </View>
        </Row>
        <Pill label={`${profile.xp.toLocaleString()} XP`} icon="star" />
      </Row>

      <Card>
        <Row>
          <IconCircle name="flame" color={colors.orange} />
          <View style={{ flex: 1 }}>
            <QText variant="h2">{streak ? `${streak}-day streak` : 'Start a streak'}</QText>
            <QText variant="caption">{week[6].done ? 'Played today. See you tomorrow!' : 'Finish one quest today to keep it going'}</QText>
          </View>
        </Row>
        <Row style={{ justifyContent: 'space-between' }}>
          {week.map((d) => (
            <View key={d.date} style={{ alignItems: 'center', gap: 6 }}>
              <QText variant="caption">{d.letter}</QText>
              <View style={[styles.day, d.done ? styles.dayDone : d.isToday ? styles.dayToday : styles.dayLater]}>
                {d.done ? <Icon name="check" size={14} color={colors.white} /> : null}
              </View>
            </View>
          ))}
        </Row>
      </Card>

      {classes.length === 0 ? (
        <Empty title="Join your class" text="Your quests show up here once you join with your teacher's code.">
          <Button label="Enter class code" icon="plus" onPress={() => router.push('/join-class')} />
        </Empty>
      ) : next ? (
        <Card>
          <Image source={images.map} style={styles.mapImg} contentFit="cover" />
          <QText variant="label">UP NEXT · {next.subject.toUpperCase()}</QText>
          <QText variant="h2">{next.title}</QText>
          <QText variant="caption">
            {personName(people, next.authorId)} · {next.questions.length} questions · +{next.xp} XP
          </QText>
          <Button label="Play now" icon="play" onPress={() => router.push(`/quest/${next.id}`)} />
        </Card>
      ) : (
        <Empty title="All caught up" text="You've finished every quest. New ones appear here when your teacher posts them." image={images.nuriCelebrate} />
      )}

      {todo.length > 1 ? (
        <>
          <SectionTitle title="Still to do" action="Quest map" onAction={() => router.push('/student/quests')} />
          {todo.slice(1, 5).map((q) => {
            const c = classOf(q.classId);
            const label = dueLabel(q.dueDate);
            const urgent = q.dueDate !== null && q.dueDate <= today();
            return (
              <Card key={q.id} onPress={() => router.push(`/quest/${q.id}`)}>
                <Row>
                  <View style={[styles.dot, { backgroundColor: c?.color ?? colors.primary }]} />
                  <View style={{ flex: 1 }}>
                    <QText variant="h3">{q.title}</QText>
                    <QText variant="caption">
                      {personName(people, q.authorId)} · {q.questions.length} questions
                    </QText>
                  </View>
                  <Pill label={label} bg={urgent ? '#FFE3E3' : colors.sky100} />
                </Row>
              </Card>
            );
          })}
        </>
      ) : null}

      {classes.length > 0 ? (
        <Card style={styles.boss} onPress={() => router.push('/student/squad')}>
          <Row>
            <View style={{ flex: 1, gap: 4 }}>
              <QText variant="label" color={colors.white}>
                CLASS BOSS BATTLE
              </QText>
              <QText variant="h2" color={colors.white}>
                {classes[0].name} vs Gloop
              </QText>
              <QText variant="caption" color={colors.sky100}>
                Every quest your class finishes deals damage
              </QText>
            </View>
            <Image source={images.boss} style={styles.bossImg} contentFit="cover" />
          </Row>
        </Card>
      ) : null}
    </SkyScreen>
  );
}

function lastSevenDays(streak: number, lastPlayed: string | null) {
  const t = today();
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - (6 - i) * 86400000);
    const date = d.toISOString().slice(0, 10);
    let done = false;
    if (lastPlayed && streak > 0) {
      const back = Math.round((new Date(lastPlayed).getTime() - new Date(date).getTime()) / 86400000);
      done = back >= 0 && back < streak;
    }
    return { date, letter: 'SMTWTFS'[d.getDay()], done, isToday: date === t };
  });
}

const styles = StyleSheet.create({
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  day: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  dayDone: { backgroundColor: colors.orange },
  dayToday: { backgroundColor: colors.white, borderWidth: 2, borderColor: colors.orange, borderStyle: 'dashed' },
  dayLater: { backgroundColor: colors.sky50 },
  mapImg: { width: '100%', height: 150, borderRadius: 16 },
  dot: { width: 14, height: 14, borderRadius: 7 },
  boss: { backgroundColor: colors.purple },
  bossImg: { width: 96, height: 96, borderRadius: 20 },
});
