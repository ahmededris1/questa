import { useState } from 'react';
import { Switch, View } from 'react-native';

import { QText } from '@/components/QText';
import { Card, ErrorText, Floating, Row, SkyScreen } from '@/components/ui';
import { useApp, useMe } from '@/lib/store';
import { images } from '@/theme/images';
import { colors } from '@/theme/tokens';

const RULES = [
  { k: 'hints', t: 'Hints only, never answers', d: 'Nuri guides with questions' },
  { k: 'think', t: 'Require show-your-thinking', d: 'On homework quests' },
  { k: 'chat', t: 'Open chat with AI tutor', d: 'Free conversation outside quests' },
  { k: 'filter', t: 'Strict content filter', d: 'Blocks off-topic and unsafe requests' },
  { k: 'ksa', t: 'Store data in Saudi Arabia', d: 'Required for public-sector partners' },
];

export default function AiSafety() {
  const { saveSchoolSettings } = useApp();
  const { school } = useMe();
  const [error, setError] = useState<string | null>(null);
  const on = school?.settings ?? {};
  const toggle = async (k: string, v: boolean) => {
    setError(null);
    try {
      await saveSchoolSettings({ ...on, [k]: v });
    } catch (e) {
      setError((e as Error).message);
    }
  };
  return (
    <SkyScreen>
      <QText variant="display">AI safety</QText>
      <Card style={{ backgroundColor: colors.sky50 }}>
        <Row>
          <Floating source={images.nuriHint} size={64} />
          <QText style={{ flex: 1 }}>Decide how Nuri behaves for every student. Teachers can be stricter, never looser.</QText>
        </Row>
      </Card>
      {!school ? <QText variant="caption">Create your school first to save these rules.</QText> : null}
      <ErrorText text={error} />
      <Card>
        {RULES.map((r) => (
          <Row key={r.k} style={{ paddingVertical: 6 }}>
            <View style={{ flex: 1 }}>
              <QText variant="bodyStrong">{r.t}</QText>
              <QText variant="caption">{r.d}</QText>
            </View>
            <Switch value={!!on[r.k]} disabled={!school} onValueChange={(v) => toggle(r.k, v)} trackColor={{ true: colors.mint, false: colors.line }} />
          </Row>
        ))}
      </Card>
    </SkyScreen>
  );
}
