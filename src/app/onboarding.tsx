import { Image } from 'expo-image';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { QText } from '@/components/QText';
import { Chip, CodeBox, ErrorText, Field, Floating, Row, SkyScreen } from '@/components/ui';
import { DEMO } from '@/lib/api';
import { firstName } from '@/lib/game';
import { useApp } from '@/lib/store';
import { images } from '@/theme/images';
import { colors, radius, shadow } from '@/theme/tokens';

// First run after sign-up. Every step can be skipped, so nobody hits a dead end.
export default function Onboarding() {
  const { ready, data } = useApp();
  if (!ready) return null;
  if (!data) return <Redirect href="/" />;
  const name = firstName(data.profile.name);
  if (data.profile.role === 'student') return <StudentStart name={name} />;
  if (data.profile.role === 'teacher') return <TeacherStart name={name} />;
  return <AdminStart name={name} />;
}

function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = async (fn: () => Promise<unknown>, after?: () => void) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      after?.();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, setError, run };
}

function Hello({ title, text, image = images.nuriCelebrate }: { title: string; text: string; image?: number }) {
  return (
    <View style={{ alignItems: 'center', gap: 6, paddingTop: 20 }}>
      <Floating source={image} size={170} />
      <QText variant="display" center>
        {title}
      </QText>
      <QText center>{text}</QText>
    </View>
  );
}

function StudentStart({ name }: { name: string }) {
  const { joinClass, mode } = useApp();
  const [code, setCode] = useState('');
  const a = useAction();
  return (
    <SkyScreen>
      <Hello title={`Hi ${name}!`} text="Type the class code your teacher gave you to see your quests." />
      <Field label="Class code" placeholder="CLS-XXXX" value={code} onChangeText={setCode} autoCapitalize="characters" autoCorrect={false} />
      {mode === 'local' ? <QText variant="caption">Trying it out? Use {DEMO.classCode}.</QText> : null}
      <ErrorText text={a.error} />
      <Button label={a.busy ? 'Joining…' : 'Join class'} disabled={a.busy || !code.trim()} onPress={() => a.run(() => joinClass(code), () => router.replace('/student'))} />
      <Button label="I don't have a code yet" variant="soft" onPress={() => router.replace('/student')} />
    </SkyScreen>
  );
}

const SUBJECTS = ['Science', 'Math', 'Reading', 'English', 'Arabic', 'Other'];

function TeacherStart({ name }: { name: string }) {
  const { joinSchool, createClass, mode } = useApp();
  const [step, setStep] = useState<'school' | 'code' | 'class'>('school');
  const [code, setCode] = useState('');
  const [className, setClassName] = useState('');
  const [subject, setSubject] = useState('Science');
  const a = useAction();

  if (step === 'school' || step === 'code') {
    return (
      <SkyScreen>
        <Hello title={`Welcome, ${name}`} text="Do you teach at a school? It's optional. Questa works the same either way." image={images.nuriHint} />
        <Choice
          img={images.school}
          title="Yes, I have a school code"
          sub="Your school admin sees your classes"
          on={step === 'code'}
          onPress={() => setStep('code')}
        />
        {step === 'code' ? (
          <>
            <Field label="School code" placeholder="SCH-XXXX" value={code} onChangeText={setCode} autoCapitalize="characters" autoCorrect={false} />
            {mode === 'local' ? <QText variant="caption">Trying it out? Use {DEMO.schoolCode}.</QText> : null}
            <ErrorText text={a.error} />
            <Button label={a.busy ? 'Joining…' : 'Join school'} disabled={a.busy || !code.trim()} onPress={() => a.run(() => joinSchool(code), () => setStep('class'))} />
          </>
        ) : null}
        <Choice img={images.teacher} title="No, I teach on my own" sub="Tutors, clubs, home school. Add a school any time." onPress={() => setStep('class')} />
      </SkyScreen>
    );
  }

  return (
    <SkyScreen>
      <Hello title="Make your first class" text="Students join with a code. You can add more classes later." image={images.squad} />
      <Field label="Class name" placeholder="6A, Grade 4 Science, Saturday club…" value={className} onChangeText={setClassName} />
      <QText variant="bodyStrong" style={{ fontSize: 14 }}>
        Subject
      </QText>
      <Row gap={8} style={{ flexWrap: 'wrap' }}>
        {SUBJECTS.map((s) => (
          <Chip key={s} label={s} selected={s === subject} onPress={() => setSubject(s)} />
        ))}
      </Row>
      <ErrorText text={a.error} />
      <Button
        label={a.busy ? 'Creating…' : 'Create class'}
        disabled={a.busy || !className.trim()}
        onPress={() => a.run(() => createClass(className, subject), () => router.replace('/teacher/classes'))}
      />
      <Button label="Skip for now" variant="soft" onPress={() => router.replace('/teacher')} />
    </SkyScreen>
  );
}

function AdminStart({ name }: { name: string }) {
  const { createSchool, data } = useApp();
  const [school, setSchool] = useState('');
  const a = useAction();
  const created = data?.school;

  if (created) {
    return (
      <SkyScreen>
        <Hello title="Your school is ready" text="Share this code with your teachers. They type it in Me → Join a school." />
        <CodeBox label="SCHOOL CODE" code={created.joinCode} note={created.name} />
        <Button label="Go to my school" onPress={() => router.replace('/admin')} />
      </SkyScreen>
    );
  }
  return (
    <SkyScreen>
      <Hello title={`Welcome, ${name}`} text="Set up your school. Teachers join with a code, and you see adoption and set AI rules." image={images.nuriHint} />
      <Field label="School name" placeholder="Al Noor International" value={school} onChangeText={setSchool} />
      <ErrorText text={a.error} />
      <Button label={a.busy ? 'Creating…' : 'Create school'} disabled={a.busy || !school.trim()} onPress={() => a.run(() => createSchool(school))} />
    </SkyScreen>
  );
}

function Choice({ img, title, sub, on, onPress }: { img: number; title: string; sub: string; on?: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={[styles.choice, on && styles.choiceOn]}>
      <Row>
        <Image source={img} style={styles.img} contentFit="cover" />
        <View style={{ flex: 1 }}>
          <QText variant="h3">{title}</QText>
          <QText variant="caption">{sub}</QText>
        </View>
      </Row>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  choice: { backgroundColor: colors.white, borderRadius: radius.m, padding: 14, borderWidth: 2, borderColor: 'transparent', boxShadow: shadow.card },
  choiceOn: { borderColor: colors.primary },
  img: { width: 56, height: 56, borderRadius: 16 },
});
