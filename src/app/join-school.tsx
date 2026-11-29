import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import { QText } from '@/components/QText';
import { ErrorText, Field, Floating, Header, SkyScreen } from '@/components/ui';
import { DEMO } from '@/lib/api';
import { useApp } from '@/lib/store';
import { images } from '@/theme/images';

// Optional: independent teachers can link to a school later. Their classes come along.
export default function JoinSchool() {
  const { joinSchool, mode } = useApp();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await joinSchool(code);
      router.back();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <SkyScreen>
      <Header title="Join a school" />
      <View style={{ alignItems: 'center' }}>
        <Floating source={images.school} size={150} />
      </View>
      <QText center>Your school admin can see your classes and progress once you join. You can leave any time.</QText>
      <Field label="School code" placeholder="SCH-XXXX" value={code} onChangeText={setCode} autoCapitalize="characters" autoCorrect={false} autoFocus onSubmitEditing={submit} />
      {mode === 'local' ? <QText variant="caption">Trying it out? Use {DEMO.schoolCode}.</QText> : null}
      <ErrorText text={error} />
      <Button label={busy ? 'Joining…' : 'Join school'} disabled={busy || !code.trim()} onPress={submit} />
    </SkyScreen>
  );
}
