import { router } from 'expo-router';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import { QText } from '@/components/QText';
import { Card, Floating, IconCircle, Progress, Row, SkyScreen } from '@/components/ui';
import { level, liveStreak } from '@/lib/game';
import { personName, useApp, useMe } from '@/lib/store';
import { images } from '@/theme/images';
import { colors } from '@/theme/tokens';

export default function Me() {
  const { signOut } = useApp();
  const { profile, classes, attempts, people } = useMe();
  const lv = level(profile.xp);
  const finished = new Set(attempts.map((a) => a.questId)).size;

  return (
    <SkyScreen>
      <QText variant="display">Me</QText>
      <View style={{ alignItems: 'center', gap: 4 }}>
        <Floating source={images.nuriEncourage} size={150} />
        <QText variant="h1" center>
          {profile.name}
        </QText>
        <QText variant="caption">{profile.email}</QText>
      </View>
      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <QText variant="h3">
            Level {lv.n} · {lv.title}
          </QText>
          <QText variant="caption">
            {lv.into} / {lv.need} XP
          </QText>
        </Row>
        <Progress value={lv.pct} color={colors.gold} track={colors.sky50} height={12} />
      </Card>
      <Row>
        {[
          { n: String(liveStreak(profile.streak, profile.lastPlayed)), l: 'day streak', i: 'flame' as const, c: colors.orange },
          { n: String(finished), l: 'quests', i: 'map' as const, c: colors.primary },
          { n: profile.xp.toLocaleString(), l: 'total XP', i: 'star' as const, c: colors.gold },
        ].map((s) => (
          <Card key={s.l} style={{ flex: 1, alignItems: 'center' }}>
            <IconCircle name={s.i} color={s.c} size={38} />
            <QText variant="h1">{s.n}</QText>
            <QText variant="caption">{s.l}</QText>
          </Card>
        ))}
      </Row>

      <QText variant="h2">My classes</QText>
      {classes.map((c) => (
        <Card key={c.id}>
          <Row>
            <IconCircle name="classes" color={c.color} size={38} />
            <View style={{ flex: 1 }}>
              <QText variant="h3">
                {c.name} · {c.subject}
              </QText>
              <QText variant="caption">{personName(people, c.teacherId)}</QText>
            </View>
          </Row>
        </Card>
      ))}
      {classes.length === 0 ? <QText variant="caption">You haven't joined a class yet.</QText> : null}
      <Button label="Join a class" variant="tinted" icon="plus" onPress={() => router.push('/join-class')} />
      <Button label="Sign out" variant="soft" icon="logout" onPress={signOut} />
    </SkyScreen>
  );
}
