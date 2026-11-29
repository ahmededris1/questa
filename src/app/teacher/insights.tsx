import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { QText } from '@/components/QText';
import { Card, Chip, Empty, Progress, Row, SkyScreen } from '@/components/ui';
import { SAMPLE_INSIGHTS } from '@/data/quests';
import { questionStats, useMe } from '@/lib/store';
import { images } from '@/theme/images';
import { colors } from '@/theme/tokens';

const barColor = (p: number) => (p >= 75 ? colors.mint : p >= 50 ? colors.gold : colors.coral);

export default function Insights() {
  const { quests, attempts, classes } = useMe();
  const params = useLocalSearchParams<{ quest?: string }>();
  const [picked, setPicked] = useState<string | null>(null);
  const [sel, setSel] = useState<number | null>(null);

  const sorted = [...quests].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const quest = sorted.find((q) => q.id === (picked ?? params.quest)) ?? sorted[0];

  if (!quest) {
    return (
      <SkyScreen>
        <QText variant="display">Insights</QText>
        <Empty title="Nothing to show yet" text="Once students play a quest, you'll see which questions they got stuck on, and why." image={images.aiBuilder}>
          <Button label={classes.length ? 'Make a quest' : 'Create a class'} icon="plus" onPress={() => router.push(classes.length ? '/create' : '/class/new')} />
        </Empty>
      </SkyScreen>
    );
  }

  const stats = questionStats(quest, attempts);
  const sample = stats.players === 0;
  const rows = sample ? SAMPLE_INSIGHTS.map((s) => ({ ...s, wrongCount: 0 })) : stats.perQuestion;
  const worst = rows.reduce((m, r, i) => (r.pct < rows[m].pct ? i : m), 0);
  const i = sel !== null && sel < rows.length ? sel : worst;
  const d = rows[i];
  const cls = classes.find((c) => c.id === quest.classId);

  return (
    <SkyScreen>
      <QText variant="display">Insights</QText>
      {sorted.length > 1 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {sorted.map((q) => (
            <Chip key={q.id} label={q.title} selected={q.id === quest.id} onPress={() => { setPicked(q.id); setSel(null); }} />
          ))}
        </ScrollView>
      ) : null}
      <Card>
        <QText variant="h2">
          {quest.title}
          {cls ? ` · ${cls.name}` : ''}
        </QText>
        <QText variant="caption">
          {sample
            ? 'Example view. Real numbers appear as soon as a student plays this quest.'
            : `${stats.players} played · ${stats.mastery}% mastery. Right on the first try, per question. Tap one to look closer.`}
        </QText>
        {rows.map((q, k) => (
          <Pressable key={k} onPress={() => setSel(k)} style={[styles.bar, k === i && styles.barOn]} accessibilityRole="button" accessibilityLabel={`Question ${k + 1}, ${q.pct} percent`}>
            <QText variant="bodyStrong" style={{ width: 30 }}>
              Q{k + 1}
            </QText>
            <Progress value={q.pct / 100} color={barColor(q.pct)} track={colors.sky50} height={14} />
            <QText variant="bodyStrong" style={{ width: 44, textAlign: 'right' }}>
              {q.pct}%
            </QText>
          </Pressable>
        ))}
      </Card>
      <Card style={{ backgroundColor: colors.ink900 }}>
        <QText variant="label" color={colors.sky300}>
          QUESTION {i + 1}
        </QText>
        <QText variant="display" color={colors.white}>
          {d.pct}% first try
        </QText>
        <QText color="#B7C7DE">{d.q}</QText>
        {!sample ? (
          <View style={styles.wrong}>
            <QText variant="caption" color="#8EA5C4">
              Needed more than one try or a hint
            </QText>
            <QText variant="bodyStrong" color={colors.white}>
              {d.wrongCount ? `${d.wrongCount} of ${stats.players} students` : 'Nobody. Everyone got it straight away.'}
            </QText>
          </View>
        ) : null}
        <Row>
          <Image source={images.aiBuilder} style={{ width: 56, height: 56 }} contentFit="contain" />
          <QText style={{ flex: 1 }} color="#D7E3F4">
            {d.pct < 60
              ? `Worth a quick warm-up on this idea next lesson.${sample ? '' : ` Students used ${stats.avgHints.toFixed(1)} hints each on this quest.`}`
              : `Going well.${sample ? '' : ` Students used ${stats.avgHints.toFixed(1)} hints each on this quest.`}`}
          </QText>
        </Row>
      </Card>
      <Button label="Preview as a student" variant="soft" icon="play" onPress={() => router.push(`/quest/${quest.id}`)} />
    </SkyScreen>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 8, borderRadius: 14 },
  barOn: { backgroundColor: colors.sky50 },
  wrong: { backgroundColor: '#22334F', borderRadius: 16, padding: 14, gap: 4 },
});
