import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { QText } from '@/components/QText';
import { Card, Empty, IconCircle, Pill, Progress, Row, SkyScreen } from '@/components/ui';
import { dueLabel } from '@/lib/game';
import { bestAttempt, useMe } from '@/lib/store';
import { images } from '@/theme/images';
import { colors } from '@/theme/tokens';

export default function Quests() {
  const { profile, classes, quests, attempts } = useMe();

  return (
    <SkyScreen>
      <Row style={{ justifyContent: 'space-between' }}>
        <QText variant="display">Quest map</QText>
        {classes.length ? <Button label="Join class" small variant="soft" icon="plus" onPress={() => router.push('/join-class')} /> : null}
      </Row>

      {classes.length === 0 ? (
        <Empty title="No islands yet" text="Join a class and every quest your teacher posts becomes an island to explore.">
          <Button label="Enter class code" icon="plus" onPress={() => router.push('/join-class')} />
        </Empty>
      ) : (
        <Image source={images.map} style={styles.map} contentFit="cover" />
      )}

      {classes.map((c) => {
        const list = quests.filter((q) => q.classId === c.id).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
        const doneCount = list.filter((q) => bestAttempt(attempts, q.id, profile.id)).length;
        return (
          <View key={c.id} style={{ gap: 12 }}>
            <Card>
              <Row style={{ justifyContent: 'space-between' }}>
                <View style={{ flex: 1 }}>
                  <QText variant="label" color={c.color}>
                    {c.subject.toUpperCase()}
                  </QText>
                  <QText variant="h1">{c.name}</QText>
                </View>
                <Pill label={`${doneCount} of ${list.length} done`} bg={colors.sky100} fg={colors.primary} icon="map" />
              </Row>
              <Progress value={list.length ? doneCount / list.length : 0} color={c.color} />
            </Card>
            {list.length === 0 ? <QText variant="caption">No quests in this class yet. Check back soon.</QText> : null}
            {list.map((q) => {
              const best = bestAttempt(attempts, q.id, profile.id);
              return (
                <Card key={q.id} onPress={() => router.push(`/quest/${q.id}`)} style={best ? undefined : styles.current}>
                  <Row>
                    {best ? <IconCircle name="check" color={colors.mint} /> : <IconCircle name="play" color={colors.primary} />}
                    <View style={{ flex: 1 }}>
                      <QText variant="h3">{q.title}</QText>
                      <QText variant="caption">
                        {best ? `${best.correct} of ${best.total} right · tap to play again` : `${dueLabel(q.dueDate)} · +${q.xp} XP`}
                      </QText>
                    </View>
                    <Icon name="chevron" size={16} color={colors.ink300} />
                  </Row>
                </Card>
              );
            })}
          </View>
        );
      })}
    </SkyScreen>
  );
}

const styles = StyleSheet.create({
  map: { width: '100%', aspectRatio: 1.4, borderRadius: 24 },
  current: { borderWidth: 2, borderColor: colors.primary },
});
