import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { QText } from '@/components/QText';
import { Card, Chip, CodeBox, ErrorText, Row, SkyScreen } from '@/components/ui';
import { useApp, useMe } from '@/lib/store';
import { SNAP_SUBJECTS, type SnapSubject } from '@/data/quests';
import { images } from '@/theme/images';
import { colors, space } from '@/theme/tokens';

// Snap-to-Quest. The camera and AI are simulated for now; the flow and timing are real.
type Phase = 'pick' | 'scan' | 'build' | 'ready' | 'published';
const STEPS = ['Reading the page', 'Finding the key ideas', 'Writing questions', "Adding Nuri's hints"];
const DUE = [
  { label: 'Tomorrow', days: 1 },
  { label: 'In 3 days', days: 3 },
  { label: 'Next week', days: 7 },
  { label: 'No due date', days: null },
] as const;

export default function Create() {
  const [subject, setSubject] = useState<SnapSubject>('Science');
  const [phase, setPhase] = useState<Phase>('pick');
  const [stepsDone, setStepsDone] = useState(0);
  const scan = useRef(new Animated.Value(0)).current;
  const s = SNAP_SUBJECTS[subject];
  const params = useLocalSearchParams<{ classId?: string }>();
  const { createQuest } = useApp();
  const { classes } = useMe();
  const [classId, setClassId] = useState<string | null>(params.classId ?? classes[0]?.id ?? null);
  const [due, setDue] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const target = classes.find((c) => c.id === classId);

  const publish = async () => {
    if (!target) return setError('Pick a class for this quest.');
    setBusy(true);
    setError(null);
    try {
      const days = DUE[due].days;
      await createQuest({
        classId: target.id,
        title: s.title.replace(/^Unit \d+ · /, ''),
        subject,
        xp: 45,
        questions: [...s.questions],
        dueDate: days === null ? null : new Date(Date.now() + days * 86400000).toISOString().slice(0, 10),
      });
      setPhase('published');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (phase !== 'scan') return;
    scan.setValue(0);
    const anim = Animated.loop(Animated.timing(scan, { toValue: 1, duration: 1100, useNativeDriver: true }));
    anim.start();
    const t = setTimeout(() => setPhase('build'), 2200);
    return () => { anim.stop(); clearTimeout(t); };
  }, [phase, scan]);

  useEffect(() => {
    if (phase !== 'build') return;
    setStepsDone(0);
    const timers = STEPS.map((_, i) => setTimeout(() => setStepsDone(i + 1), 550 * (i + 1)));
    const end = setTimeout(() => setPhase('ready'), 550 * STEPS.length + 400);
    return () => { timers.forEach(clearTimeout); clearTimeout(end); };
  }, [phase]);

  return (
    <SkyScreen>
      <Row style={{ justifyContent: 'space-between' }}>
        <QText variant="h1">Snap a page</QText>
        <Pressable onPress={() => router.back()} style={styles.close} accessibilityLabel="Close">
          <Icon name="close" size={18} />
        </Pressable>
      </Row>

      {phase === 'pick' || phase === 'scan' ? (
        <>
          <QText>Pick a worksheet, then snap it. Questa turns it into a playable quest.</QText>
          <Row gap={8} style={{ flexWrap: 'wrap' }}>
            {(Object.keys(SNAP_SUBJECTS) as SnapSubject[]).map((k) => (
              <Chip key={k} label={k} selected={k === subject} onPress={() => phase === 'pick' && setSubject(k)} />
            ))}
          </Row>
          <View style={styles.camera}>
            <View style={styles.paper}>
              <QText variant="h3">{s.title}</QText>
              {[92, 78, 88, 64, 90, 72, 84].map((w, i) => (
                <View key={i} style={[styles.line, { width: `${w}%` }]} />
              ))}
              {phase === 'scan' ? (
                <Animated.View style={[styles.scanLine, { transform: [{ translateY: scan.interpolate({ inputRange: [0, 1], outputRange: [-40, 280] }) }] }]} />
              ) : null}
            </View>
            <QText variant="bodyStrong" color={colors.white} style={{ marginTop: 18 }}>
              {phase === 'scan' ? 'Page found. Reading…' : 'Point at a worksheet'}
            </QText>
          </View>
          <Button label={phase === 'scan' ? 'Snapping…' : 'Snap this page'} icon="camera" disabled={phase === 'scan'} onPress={() => setPhase('scan')} />
        </>
      ) : null}

      {phase === 'build' || phase === 'ready' ? (
        <>
          <View style={{ alignItems: 'center', gap: 4 }}>
            <Image source={images.aiBuilder} style={{ width: 150, height: 150 }} contentFit="contain" />
            <QText variant="h1">{phase === 'ready' ? 'Your quest is ready' : 'Building your quest…'}</QText>
            <QText variant="caption">{s.title}</QText>
          </View>
          <Card>
            {STEPS.map((st, i) => (
              <Row key={st}>
                <View style={[styles.tick, i < stepsDone && { backgroundColor: colors.mint }]}>
                  {i < stepsDone ? <Icon name="check" size={14} color={colors.white} /> : null}
                </View>
                <QText variant={i < stepsDone ? 'bodyStrong' : 'body'} color={i < stepsDone ? colors.ink900 : colors.ink300}>
                  {st}
                </QText>
              </Row>
            ))}
          </Card>
          {phase === 'ready' ? (
            <>
              {s.questions.map((q, i) => (
                <Card key={q.text}>
                  <QText variant="label">QUESTION {i + 1}</QText>
                  <QText variant="bodyStrong">{q.text}</QText>
                  <QText variant="caption">Answer: {q.options[q.answer]} · 3 hints ready</QText>
                </Card>
              ))}
              {classes.length === 0 ? (
                <Card>
                  <QText variant="h3">One more step</QText>
                  <QText>Quests live in a class. Make one, then come back to publish.</QText>
                  <Button label="Create a class" icon="plus" variant="tinted" onPress={() => router.replace('/class/new')} />
                </Card>
              ) : (
                <>
                  <QText variant="h3">Post to</QText>
                  <Row gap={8} style={{ flexWrap: 'wrap' }}>
                    {classes.map((c) => (
                      <Chip key={c.id} label={`${c.name} · ${c.subject}`} selected={c.id === classId} onPress={() => setClassId(c.id)} />
                    ))}
                  </Row>
                  <QText variant="h3">Due</QText>
                  <Row gap={8} style={{ flexWrap: 'wrap' }}>
                    {DUE.map((d, i) => (
                      <Chip key={d.label} label={d.label} selected={i === due} onPress={() => setDue(i)} />
                    ))}
                  </Row>
                  <ErrorText text={error} />
                  <Button label={busy ? 'Publishing…' : 'Publish quest'} icon="sparkles" disabled={busy} onPress={publish} />
                </>
              )}
              <Button label="Snap another page" variant="soft" icon="refresh" onPress={() => setPhase('pick')} />
            </>
          ) : null}
        </>
      ) : null}

      {phase === 'published' ? (
        <View style={{ alignItems: 'center', gap: space.m, paddingTop: 30 }}>
          <Image source={images.nuriCelebrate} style={{ width: 200, height: 200 }} contentFit="contain" />
          <QText variant="display" center>
            Quest is live!
          </QText>
          <QText center>Everyone in {target?.name ?? 'your class'} can play it now. New students join with this code.</QText>
          <View style={{ alignSelf: 'stretch' }}>
            <CodeBox label="CLASS CODE" code={target?.joinCode ?? ''} />
          </View>
          <View style={{ alignSelf: 'stretch' }}>
            <Button label="Done" onPress={() => router.back()} />
          </View>
        </View>
      ) : null}
    </SkyScreen>
  );
}

const styles = StyleSheet.create({
  close: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  camera: { backgroundColor: '#18202E', borderRadius: 28, padding: 28, alignItems: 'center' },
  paper: { width: '86%', height: 280, backgroundColor: '#FFFDF6', borderRadius: 12, padding: 20, gap: 10, overflow: 'hidden', borderWidth: 3, borderColor: colors.primary },
  line: { height: 7, borderRadius: 4, backgroundColor: '#D9DEE7' },
  scanLine: { position: 'absolute', left: 0, right: 0, height: 40, backgroundColor: 'rgba(47,123,246,0.35)', borderBottomWidth: 3, borderBottomColor: colors.primary },
  tick: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.line, alignItems: 'center', justifyContent: 'center' },
});
