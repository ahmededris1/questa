import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Button } from '@/components/Button';
import { QText } from '@/components/QText';
import { ErrorText, Field, Floating, Header, SkyScreen } from '@/components/ui';
import { useApp } from '@/lib/store';
import { images } from '@/theme/images';
import { colors } from '@/theme/tokens';

export default function SignIn() {
  const { signIn } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (!email.trim() || !password) return setError('Enter your email and password.');
    setBusy(true);
    setError(null);
    try {
      await signIn(email, password);
      router.replace('/');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <SkyScreen>
      <Header title="Welcome back" kind="back" />
      <View style={{ alignItems: 'center' }}>
        <Floating source={images.nuriEncourage} size={150} />
      </View>
      <Field label="Email" icon="mail" placeholder="name@school.com" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
      <Field label="Password" icon="lock" placeholder="Your password" value={password} onChangeText={setPassword} secureTextEntry autoComplete="current-password" onSubmitEditing={submit} />
      <ErrorText text={error} />
      <Button label={busy ? 'Signing in…' : 'Sign in'} onPress={submit} disabled={busy} />
      <Pressable onPress={() => router.replace('/auth/sign-up')} hitSlop={10}>
        <QText center color={colors.primary} variant="bodyStrong">
          New here? Create an account
        </QText>
      </Pressable>
    </SkyScreen>
  );
}
