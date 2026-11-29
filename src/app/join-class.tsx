import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import { QText } from '@/components/QText';
import { ErrorText, Field, Floating, Header, SkyScreen } from '@/components/ui';
import { DEMO } from '@/lib/api';
import { useApp } from '@/lib/store';
import { images } from '@/theme/images';

export default function JoinClass() {
  const { joinClass, mode } = useApp();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await joinClass(code);
      router.back();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <SkyScreen>
      <Header title="Join a class" />
      <View style={{ alignItems: 'center' }}>
        <Floating source={images.nuriEncourage} size={150} />
      </View>
      <QText center>Your teacher shares a code like CLS-7K2P. Type it here to see the class quests.</QText>
      <Field label="Class code" placeholder="CLS-XXXX" value={code} onChangeText={setCode} autoCapitalize="characters" autoCorrect={false} autoFocus onSubmitEditing={submit} />
      {mode === 'local' ? <QText variant="caption">Trying it out? Use {DEMO.classCode}.</QText> : null}
      <ErrorText text={error} />
      <Button label={busy ? 'Joining…' : 'Join class'} disabled={busy || !code.trim()} onPress={submit} />
    </SkyScreen>
  );
}
