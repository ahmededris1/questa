import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import { QText } from '@/components/QText';
import { Card, Chip, Empty, Progress, Row, SkyScreen } from '@/components/ui';
import { firstName } from '@/lib/game';
import { useMe } from '@/lib/store';
import { images } from '@/theme/images';
import { colors } from '@/theme/tokens';

const BOSS_HP = 5000;
const AVATAR = [colors.primary, colors.pink, colors.mint, colors.orange, colors.purple, colors.coral];

// Class leaderboard plus a shared boss everyone damages by earning XP.
export default function Squad() {
  const { profile, classes, people } = useMe();
  const [sel, setSel] = useState(0);
  const c = classes[Math.min(sel, classes.length - 1)];

  if (!c) {
    return (
      <SkyScreen>
        <QText variant="display">Squad</QText>
        <Empty title="Your squad is your class" text="Join a class to team up, climb the leaderboard and beat the boss together." image={images.squad}>
          <Button label="Enter class code" icon="plus" onPress={() => router.push('/join-class')} />
        </Empty>
      </SkyScreen>
    );
  }

  const members = people.filter((p) => c.studentIds.includes(p.id)).sort((a, b) => b.xp - a.xp);
  const total = members.reduce((s, m) => s + m.xp, 0);
  const hpLeft = 1 - (total % BOSS_HP) / BOSS_HP;
  const beaten = Math.floor(total / BOSS_HP);

  return (
    <SkyScreen>
      <QText variant="display">Squad</QText>
      {classes.length > 1 ? (
        <Row gap={8} style={{ flexWrap: 'wrap' }}>
          {classes.map((k, i) => (
            <Chip key={k.id} label={k.name} selected={k.id === c.id} onPress={() => setSel(i)} />
          ))}
        </Row>
      ) : null}
      <Card style={{ backgroundColor: colors.purple }}>
        <Image source={images.boss} style={{ width: '100%', height: 180, borderRadius: 16 }} contentFit="cover" />
        <QText variant="h2" color={colors.white}>
          {c.name} vs Gloop {beaten ? `· round ${beaten + 1}` : ''}
        </QText>
        <QText variant="caption" color={colors.sky100}>
          Gloop has {Math.round(hpLeft * 100)}% HP left. Every XP your class earns is one point of damage.
        </QText>
        <Progress value={hpLeft} color={colors.coral} track="#ffffff40" height={12} />
      </Card>
      <QText variant="h2">Leaderboard</QText>
      {members.map((m, i) => {
        const you = m.id === profile.id;
        return (
          <Card key={m.id} style={you ? { borderWidth: 2, borderColor: colors.primary } : undefined}>
            <Row>
              <QText variant="h2" color={colors.ink300} style={{ width: 24 }}>
                {i + 1}
              </QText>
              <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: AVATAR[i % AVATAR.length], alignItems: 'center', justifyContent: 'center' }}>
                <QText variant="bodyStrong" color={colors.white}>
                  {m.name.slice(0, 1).toUpperCase()}
                </QText>
              </View>
              <View style={{ flex: 1 }}>
                <QText variant="h3">{you ? `${firstName(m.name)} (you)` : firstName(m.name)}</QText>
                <QText variant="caption">{m.streak ? `${m.streak}-day streak` : 'No streak yet'}</QText>
              </View>
              <QText variant="bodyStrong">{m.xp.toLocaleString()} XP</QText>
            </Row>
          </Card>
        );
      })}
    </SkyScreen>
  );
}
