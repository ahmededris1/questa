import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { QText } from '@/components/QText';
import { Card, Pill, Progress, Row } from '@/components/ui';
import type { Quest } from '@/lib/types';
import { liveStreak } from '@/lib/game';
import { useApp } from '@/lib/store';
import { images } from '@/theme/images';
import { colors, fonts, radius, shadow, space } from '@/theme/tokens';

type Sheet = { kind: 'hint' | 'right' | 'wrong'; level?: number } | null;

export default function QuestPlayer() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data } = useApp();
  const quest = data?.quests.find((x) => x.id === id);
  if (!quest || !data) return <Missing />;
  return <Player key={quest.id} quest={quest} isStudent={data.profile.role === 'student'} />;
}

function Missing() {
  return (
    <View style={[styles.screen, { justifyContent: 'center', padding: space.xl, gap: space.l }]}>
      <Image source={images.nuriHint} style={{ width: 160, height: 160, alignSelf: 'center' }} contentFit="contain" />
      <QText variant="h1" center>
        This quest isn't here anymore
      </QText>
      <QText center>Your teacher may have removed it. Pick another one from your quest map.</QText>
      <Button label="Back" onPress={() => router.back()} />
    </View>
  );
}

function Player({ quest, isStudent }: { quest: Quest; isStudent: boolean }) {
  const { saveAttempt, data } = useApp();

  const [qi, setQi] = useState(0);
  const [xp, setXp] = useState(0);
  const [tries, setTries] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [hintLevel, setHintLevel] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [done, setDone] = useState(false);
  const [firstTry, setFirstTry] = useState<boolean[]>([]);
  const [saveError, setSaveError] = useState<string | null>(null);

  const q = quest.questions[qi];
  const total = quest.questions.length;

  // bottom sheet slide
  const slide = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(slide, { toValue: sheet ? 1 : 0, useNativeDriver: true, bounciness: 6 }).start();
  }, [sheet, slide]);

  // shake for wrong answers
  const shake = useRef(new Animated.Value(0)).current;
  const doShake = () => {
    shake.setValue(0);
    Animated.sequence(
      [-8, 8, -6, 4, 0].map((v) => Animated.timing(shake, { toValue: v, duration: 60, useNativeDriver: true })),
    ).start();
  };

  const choose = (i: number) => {
    if (picked !== null) return;
    if (i === q.answer) {
      setPicked(i);
      setFirstTry((f) => { const n = [...f]; n[qi] = tries === 0 && hintLevel === 0; return n; });
      const gain = tries ? 10 : 15;
      setXp((x) => x + gain);
      setSheet({ kind: 'right' });
    } else {
      setTries((t) => t + 1);
      setWrong((w) => [...w, i]);
      doShake();
      setSheet({ kind: 'wrong' });
    }
  };

  const showHint = () => {
    if (picked !== null) return;
    const level = Math.min(3, hintLevel + 1);
    setHintLevel(level);
    setHintsUsed((h) => h + 1);
    setSheet({ kind: 'hint', level });
  };

  const next = () => {
    setSheet(null);
    if (qi + 1 >= total) {
      setDone(true);
      if (isStudent) {
        const ft = quest.questions.map((_, i) => !!firstTry[i]);
        saveAttempt({ questId: quest.id, correct: ft.filter(Boolean).length, total, hints: hintsUsed, xp, firstTry: ft }).catch((e: Error) =>
          setSaveError(`Your score didn't save: ${e.message}`),
        );
      }
      return;
    }
    setQi(qi + 1);
    setPicked(null);
    setWrong([]);
    setTries(0);
    setHintLevel(0);
  };

  const restart = () => {
    setQi(0); setXp(0); setTries(0); setWrong([]); setPicked(null); setHintLevel(0); setHintsUsed(0); setDone(false); setFirstTry([]); setSaveError(null);
  };

  if (done) {
    const streak = data ? liveStreak(data.profile.streak, data.profile.lastPlayed) : 0;
    return <Complete xp={xp} hints={hintsUsed} streak={streak} isStudent={isStudent} error={saveError} onAgain={restart} title={quest.title} />;
  }

  const nuri = sheet?.kind === 'right' ? images.nuriCelebrate : sheet?.kind === 'wrong' ? images.nuriEncourage : images.nuriHint;
  const progress = (qi + (picked !== null ? 1 : 0)) / total;

  return (
    <View style={styles.screen}>
      <Image source={images.sky} style={styles.sky} contentFit="fill" />
      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.body}>
          <Row>
            <Pressable onPress={() => router.back()} style={styles.iconBtn} accessibilityLabel="Close quest">
              <Icon name="close" size={18} />
            </Pressable>
            <Progress value={progress} track={colors.white} height={12} />
            <Pill label={String(xp)} icon="star" />
          </Row>

          <Card>
            <Row style={{ justifyContent: 'space-between' }}>
              <QText variant="label">
                QUESTION {qi + 1} OF {total}
              </QText>
              <Pressable onPress={showHint} style={styles.hintBtn} accessibilityLabel="Get a hint">
                <Icon name="hint" size={14} color={colors.orange} />
                <QText variant="caption" color={colors.ink900} style={{ fontFamily: fonts.bodyBold }}>
                  Hint
                </QText>
              </Pressable>
            </Row>
            <QText variant="h1" style={{ fontSize: 22, lineHeight: 28 }}>
              {q.text}
            </QText>
          </Card>

          <Animated.View style={{ gap: space.s + 2, transform: [{ translateX: shake }] }}>
            {q.options.map((o, i) => {
              const isRight = picked === i;
              const isWrong = wrong.includes(i);
              return (
                <Pressable
                  key={o}
                  disabled={isWrong || picked !== null}
                  onPress={() => choose(i)}
                  style={({ pressed }) => [
                    styles.opt,
                    isRight && styles.optRight,
                    isWrong && styles.optWrong,
                    { transform: [{ scale: pressed ? 0.98 : 1 }] },
                  ]}>
                  <View style={[styles.key, isRight && { backgroundColor: colors.mint }, isWrong && { backgroundColor: colors.coral }]}>
                    <QText variant="bodyStrong" color={isRight || isWrong ? colors.white : colors.primary}>
                      {'ABCD'[i]}
                    </QText>
                  </View>
                  <QText style={{ flex: 1, fontSize: 16 }} color={colors.ink900}>
                    {o}
                  </QText>
                  {isRight ? <Icon name="check" size={20} color={colors.mint} /> : null}
                </Pressable>
              );
            })}
          </Animated.View>
        </View>
      </SafeAreaView>

      <Animated.View
        pointerEvents={sheet ? 'auto' : 'none'}
        style={[styles.sheet, { transform: [{ translateY: slide.interpolate({ inputRange: [0, 1], outputRange: [420, 0] }) }] }]}>
        <Row>
          <Image source={nuri} style={{ width: 80, height: 80 }} contentFit="contain" />
          <View style={{ flex: 1, gap: 4 }}>
            {sheet?.kind === 'hint' ? (
              <>
                <QText variant="label" color={colors.orange}>
                  HINT {sheet.level} OF 3
                </QText>
                <QText variant="h2">{q.hints[(sheet.level ?? 1) - 1]}</QText>
              </>
            ) : sheet?.kind === 'right' ? (
              <>
                <QText variant="display" color={colors.mint} style={{ fontSize: 28 }}>
                  Brilliant!
                </QText>
                <QText>{q.explain}</QText>
              </>
            ) : (
              <>
                <QText variant="display" color={colors.orange} style={{ fontSize: 28 }}>
                  Not quite!
                </QText>
                <QText>No XP lost. Try again, or ask Nuri for a hint.</QText>
              </>
            )}
          </View>
        </Row>
        {sheet?.kind === 'right' ? (
          <Button label={qi + 1 < total ? 'Next question' : 'See my reward'} onPress={next} />
        ) : sheet?.kind === 'hint' ? (
          <View style={{ gap: 8 }}>
            <Button label="Got it, let me try" onPress={() => setSheet(null)} />
            {(sheet.level ?? 1) < 3 ? <Button label={`Show hint ${(sheet.level ?? 1) + 1}`} variant="soft" icon="hint" onPress={showHint} /> : null}
          </View>
        ) : (
          <View style={{ gap: 8 }}>
            <Button label="Try again" icon="refresh" onPress={() => setSheet(null)} />
            <Button label="Get a hint" variant="soft" icon="hint" onPress={showHint} />
          </View>
        )}
      </Animated.View>
    </View>
  );
}

type CompleteProps = { xp: number; hints: number; streak: number; isStudent: boolean; error: string | null; onAgain: () => void; title: string };
function Complete({ xp, hints, streak, isStudent, error, onAgain, title }: CompleteProps) {
  const pop = useRef(new Animated.Value(0.3)).current;
  useEffect(() => {
    Animated.spring(pop, { toValue: 1, useNativeDriver: true, bounciness: 14 }).start();
  }, [pop]);
  return (
    <View style={styles.screen}>
      <Image source={images.sky} style={[styles.sky, { height: 560 }]} contentFit="fill" />
      <SafeAreaView style={[styles.body, { justifyContent: 'center', alignItems: 'center' }]}>
        <Animated.View style={{ transform: [{ scale: pop }] }}>
          <Image source={images.chest} style={{ width: 220, height: 220 }} contentFit="contain" />
        </Animated.View>
        <QText variant="display" center>
          Quest complete!
        </QText>
        <QText center>{isStudent ? `${title} · all questions done` : `${title} · preview only, nothing saved`}</QText>
        {error ? (
          <QText center color={colors.coral} variant="bodyStrong">
            {error}
          </QText>
        ) : null}
        <Row style={{ alignSelf: 'stretch' }}>
          {[
            { n: `+${xp}`, l: 'XP earned' },
            { n: String(hints), l: 'hints used' },
            { n: String(streak), l: 'day streak' },
          ].map((s) => (
            <Card key={s.l} style={{ flex: 1, alignItems: 'center', gap: 2 }}>
              <QText variant="h1">{s.n}</QText>
              <QText variant="caption">{s.l}</QText>
            </Card>
          ))}
        </Row>
        <View style={{ alignSelf: 'stretch', gap: 10, marginTop: 10 }}>
          <Button label="Collect reward" icon="sparkles" onPress={() => router.back()} />
          <Button label="Play again" variant="soft" icon="refresh" onPress={onAgain} />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  sky: { position: 'absolute', top: 0, left: 0, right: 0, height: 320 },
  body: { flex: 1, padding: space.xl, gap: space.l },
  iconBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  hintBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#FFF1D1', paddingHorizontal: 12, paddingVertical: 7, borderRadius: radius.pill },
  opt: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.white, borderRadius: 20, padding: 14, borderWidth: 1.5, borderColor: colors.line },
  optRight: { backgroundColor: '#E9F9EF', borderColor: colors.mint, borderWidth: 2.5 },
  optWrong: { backgroundColor: '#FFF0F0', borderColor: colors.coral, borderWidth: 2.5 },
  key: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.sky50, alignItems: 'center', justifyContent: 'center' },
  sheet: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    backgroundColor: colors.white, borderTopLeftRadius: 32, borderTopRightRadius: 32,
    padding: space.xxl, paddingBottom: 44, gap: space.l, boxShadow: shadow.float,
  },
});
