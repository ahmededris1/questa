import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { QText } from '@/components/QText';
import { ErrorText, Field, Header, Row, SkyScreen } from '@/components/ui';
import { useApp } from '@/lib/store';
import type { Role } from '@/lib/types';
import { images } from '@/theme/images';
import { colors, radius, shadow } from '@/theme/tokens';

const ROLES: { role: Role; label: string; sub: string; img: number }[] = [
  { role: 'student', label: 'Student', sub: 'Join a class, play quests', img: images.squad },
  { role: 'teacher', label: 'Teacher', sub: 'With or without a school', img: images.teacher },
  { role: 'admin', label: 'School admin', sub: 'Set up your school', img: images.school },
];

export default function SignUp() {
  const { signUp } = useApp();
  const [role, setRole] = useState<Role>('student');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (!name.trim()) return setError('Add your name so your class knows who you are.');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Enter a valid email, like name@school.com.');
    if (password.length < 8) return setError('Use at least 8 characters for your password.');
    setBusy(true);
    setError(null);
    try {
      await signUp({ name, email, password, role });
      router.replace('/onboarding');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <SkyScreen>
      <Header title="Create your account" kind="back" />

      <QText variant="h3">I'm a…</QText>
      <View style={{ gap: 10 }}>
        {ROLES.map((r) => {
          const on = r.role === role;
          return (
            <Pressable
              key={r.role}
              onPress={() => setRole(r.role)}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              style={[styles.role, on && styles.roleOn]}>
              <Row>
                <Image source={r.img} style={styles.img} contentFit="cover" />
                <View style={{ flex: 1 }}>
                  <QText variant="h3">{r.label}</QText>
                  <QText variant="caption">{r.sub}</QText>
                </View>
                <View style={[styles.radio, on && styles.radioOn]}>{on ? <Icon name="check" size={14} color={colors.white} /> : null}</View>
              </Row>
            </Pressable>
          );
        })}
      </View>

      <Field label="Your name" icon="user" placeholder={role === 'student' ? 'Yousef Al-Harbi' : 'Noura Al-Qahtani'} value={name} onChangeText={setName} autoComplete="name" />
      <Field label="Email" icon="mail" placeholder="name@school.com" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
      <Field label="Password" icon="lock" placeholder="At least 8 characters" value={password} onChangeText={setPassword} secureTextEntry autoComplete="new-password" />

      <ErrorText text={error} />
      <Button label={busy ? 'Creating account…' : 'Create account'} onPress={submit} disabled={busy} />
      <Pressable onPress={() => router.replace('/auth/sign-in')} hitSlop={10}>
        <QText center color={colors.primary} variant="bodyStrong">
          I already have an account
        </QText>
      </Pressable>
    </SkyScreen>
  );
}

const styles = StyleSheet.create({
  role: { backgroundColor: colors.white, borderRadius: radius.m, padding: 12, borderWidth: 2, borderColor: 'transparent', boxShadow: shadow.card },
  roleOn: { borderColor: colors.primary },
  img: { width: 48, height: 48, borderRadius: 14 },
  radio: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  radioOn: { backgroundColor: colors.primary, borderColor: colors.primary },
});
