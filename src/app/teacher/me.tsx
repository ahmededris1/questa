import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import { QText } from '@/components/QText';
import { Card, ErrorText, Floating, IconCircle, Row, SkyScreen } from '@/components/ui';
import { useApp, useMe } from '@/lib/store';
import { images } from '@/theme/images';
import { colors } from '@/theme/tokens';

export default function TeacherMe() {
  const { signOut, leaveSchool } = useApp();
  const { profile, school, classes, quests } = useMe();
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const students = new Set(classes.flatMap((c) => c.studentIds)).size;

  const leave = async () => {
    setError(null);
    try {
      await leaveSchool();
      setConfirm(false);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <SkyScreen>
      <QText variant="display">Me</QText>
      <View style={{ alignItems: 'center', gap: 4 }}>
        <Floating source={images.nuriHint} size={150} />
        <QText variant="h1" center>
          {profile.name}
        </QText>
        <QText variant="caption">{profile.email}</QText>
      </View>

      <Row>
        {[
          { n: classes.length, l: 'classes', i: 'classes' as const, c: colors.primary },
          { n: students, l: 'students', i: 'squad' as const, c: colors.purple },
          { n: quests.length, l: 'quests', i: 'map' as const, c: colors.mint },
        ].map((s) => (
          <Card key={s.l} style={{ flex: 1, alignItems: 'center' }}>
            <IconCircle name={s.i} color={s.c} size={38} />
            <QText variant="h1">{s.n}</QText>
            <QText variant="caption">{s.l}</QText>
          </Card>
        ))}
      </Row>

      <Card>
        <Row>
          <IconCircle name="building" color={school ? colors.primary : colors.ink300} />
          <View style={{ flex: 1 }}>
            <QText variant="h3">{school ? school.name : 'Independent teacher'}</QText>
            <QText variant="caption">
              {school ? 'Your school admin can see your classes.' : 'Your classes are yours alone. Link a school any time.'}
            </QText>
          </View>
        </Row>
        {school ? (
          confirm ? (
            <>
              <QText>Leave {school.name}? Your classes and students stay with you. The admin stops seeing them.</QText>
              <ErrorText text={error} />
              <Row>
                <View style={{ flex: 1 }}>
                  <Button label="Cancel" small variant="soft" onPress={() => setConfirm(false)} />
                </View>
                <View style={{ flex: 1 }}>
                  <Button label="Leave school" small variant="dark" onPress={leave} />
                </View>
              </Row>
            </>
          ) : (
            <Button label="Leave school" small variant="soft" onPress={() => setConfirm(true)} />
          )
        ) : (
          <Button label="Join a school" small variant="tinted" icon="plus" onPress={() => router.push('/join-school')} />
        )}
      </Card>

      <Button label="Sign out" variant="soft" icon="logout" onPress={signOut} />
    </SkyScreen>
  );
}
