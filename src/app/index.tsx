import { Image } from 'expo-image';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { QText } from '@/components/QText';
import { Card, ErrorText, Row, SkyScreen } from '@/components/ui';
import { DEMO } from '@/lib/api';
import { useApp } from '@/lib/store';
import { images } from '@/theme/images';
import { colors, shadow } from '@/theme/tokens';

// Welcome. Signed-in people go straight to their area.
const DEMO_ACCOUNTS = [
  { label: 'Student', sub: 'Sara · class 6A', email: 's0@demo.questa', img: images.squad },
  { label: 'Teacher', sub: 'Ms. Noura · 2 classes', email: 'noura@demo.questa', img: images.teacher },
  { label: 'School admin', sub: 'Al Noor International', email: 'admin@demo.questa', img: images.school },
];

export default function Welcome() {
  const { ready, data, mode, signIn } = useApp();
  const [error, setError] = useState<string | null>(null);

  if (!ready) return null;
  if (data) return <Redirect href={`/${data.profile.role}`} />;

  const tryDemo = async (email: string) => {
    setError(null);
    try {
      await signIn(email, DEMO.password);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <SkyScreen skyHeight={520}>
      <View style={styles.hero}>
        <Image source={images.hero} style={styles.owl} contentFit="cover" />
        <QText variant="display" center style={styles.title}>
          Questa
        </QText>
        <QText center color={colors.ink700}>
          Every lesson can be a quest.
        </QText>
      </View>

      <View style={{ gap: 10 }}>
        <Button label="Create an account" onPress={() => router.push('/auth/sign-up')} />
        <Button label="I already have an account" variant="soft" onPress={() => router.push('/auth/sign-in')} />
      </View>

      {mode === 'local' ? (
        <>
          <View style={{ gap: 2 }}>
            <QText variant="h2">Look around first</QText>
            <QText variant="caption">Sample accounts with classes and quests already in them. Saved on this phone only.</QText>
          </View>
          <ErrorText text={error} />
          {DEMO_ACCOUNTS.map((a) => (
            <Card key={a.email} onPress={() => tryDemo(a.email)}>
              <Row>
                <Image source={a.img} style={styles.roleImg} contentFit="cover" />
                <View style={{ flex: 1, gap: 2 }}>
                  <QText variant="h3">{a.label}</QText>
                  <QText variant="caption">{a.sub}</QText>
                </View>
                <Icon name="chevron" size={16} color={colors.ink300} />
              </Row>
            </Card>
          ))}
        </>
      ) : null}
    </SkyScreen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 6, paddingTop: 20, paddingBottom: 10 },
  owl: { width: 200, height: 200, borderRadius: 100, boxShadow: shadow.float },
  title: { fontSize: 48, lineHeight: 54, marginTop: 12 },
  roleImg: { width: 56, height: 56, borderRadius: 16 },
});
