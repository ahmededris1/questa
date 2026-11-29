import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { images } from '@/theme/images';
import { colors, radius, shadow, space } from '@/theme/tokens';
import { Icon, type IconName } from './Icon';
import { QText } from './QText';

/** Screen with the Questa sky at the top and scrollable content. */
export function SkyScreen({ children, skyHeight = 380, scroll = true }: { children: ReactNode; skyHeight?: number; scroll?: boolean }) {
  return (
    <View style={styles.screen}>
      <Image source={images.sky} style={[styles.sky, { height: skyHeight }]} contentFit="fill" />
      <SafeAreaView edges={['top']} style={styles.flex}>
        {scroll ? (
          <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              {children}
            </ScrollView>
          </KeyboardAvoidingView>
        ) : (
          <View style={[styles.flex, styles.scroll]}>{children}</View>
        )}
      </SafeAreaView>
    </View>
  );
}

export function Card({ children, style, onPress }: { children: ReactNode; style?: ViewStyle | ViewStyle[]; onPress?: () => void }) {
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [styles.card, style, { transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Row({ children, gap = space.m, style }: { children: ReactNode; gap?: number; style?: ViewStyle }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]}>{children}</View>;
}

export function Pill({ label, icon, bg = colors.white, fg = colors.ink900 }: { label: string; icon?: IconName; bg?: string; fg?: string }) {
  return (
    <View style={[styles.pill, { backgroundColor: bg }]}>
      {icon ? <Icon name={icon} size={14} color={fg} /> : null}
      <QText variant="caption" color={fg} style={{ fontFamily: 'Jakarta-Bold' }}>
        {label}
      </QText>
    </View>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress?: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[styles.chip, selected ? styles.chipOn : styles.chipOff]}>
      <QText variant="bodyStrong" color={selected ? colors.white : colors.ink700} style={{ fontSize: 14 }}>
        {label}
      </QText>
    </Pressable>
  );
}

/** Progress bar that animates to its value. */
export function Progress({ value, color = colors.primary, track = colors.sky100, height = 10 }: { value: number; color?: string; track?: string; height?: number }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: value, duration: 600, useNativeDriver: false }).start();
  }, [value, anim]);
  const width = anim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  return (
    <View style={{ height, borderRadius: height / 2, backgroundColor: track, overflow: 'hidden', flex: 1 }}>
      <Animated.View style={{ width, height: '100%', borderRadius: height / 2, backgroundColor: color }} />
    </View>
  );
}

/** Illustration that gently floats up and down. */
export function Floating({ source, size, style }: { source: number; size: number; style?: ViewStyle }) {
  const y = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(y, { toValue: -8, duration: 1600, useNativeDriver: true }),
        Animated.timing(y, { toValue: 0, duration: 1600, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [y]);
  return (
    <Animated.View style={[{ transform: [{ translateY: y }] }, style]}>
      <Image source={source} style={{ width: size, height: size }} contentFit="contain" />
    </Animated.View>
  );
}

export function IconCircle({ name, color, size = 44 }: { name: IconName; color: string; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color + '26', alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={name} size={size * 0.46} color={color} />
    </View>
  );
}

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <Row style={{ justifyContent: 'space-between' }}>
      <QText variant="h2">{title}</QText>
      {action ? (
        <Pressable onPress={onAction} hitSlop={10}>
          <QText variant="bodyStrong" color={colors.primary}>
            {action}
          </QText>
        </Pressable>
      ) : null}
    </Row>
  );
}

/** Title row with a close (modal) or back button. */
export function Header({ title, kind = 'close' }: { title: string; kind?: 'close' | 'back' }) {
  return (
    <Row style={{ justifyContent: 'space-between' }}>
      {kind === 'back' ? <RoundButton icon="back" label="Go back" onPress={() => router.back()} /> : null}
      <QText variant="h1" style={{ flex: 1 }}>
        {title}
      </QText>
      {kind === 'close' ? <RoundButton icon="close" label="Close" onPress={() => router.back()} /> : null}
    </Row>
  );
}

export function RoundButton({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.round} accessibilityRole="button" accessibilityLabel={label} hitSlop={6}>
      <Icon name={icon} size={18} />
    </Pressable>
  );
}

/** Labeled text input. */
export function Field({ label, icon, ...rest }: TextInputProps & { label: string; icon?: IconName }) {
  return (
    <View style={{ gap: 6 }}>
      <QText variant="bodyStrong" style={{ fontSize: 14 }}>
        {label}
      </QText>
      <View style={styles.field}>
        {icon ? <Icon name={icon} size={18} color={colors.ink300} /> : null}
        <TextInput placeholderTextColor={colors.ink300} style={styles.input} accessibilityLabel={label} {...rest} />
      </View>
    </View>
  );
}

export function ErrorText({ text }: { text: string | null }) {
  if (!text) return null;
  return (
    <View style={styles.error} accessibilityRole="alert">
      <QText variant="bodyStrong" color={colors.coral} style={{ fontSize: 14 }}>
        {text}
      </QText>
    </View>
  );
}

/** Empty state: what this place is for, and the one thing to do next. */
export function Empty({ title, text, image = images.nuriHint, children }: { title: string; text: string; image?: number; children?: ReactNode }) {
  return (
    <Card style={{ alignItems: 'center', paddingVertical: space.xxl }}>
      <Floating source={image} size={120} />
      <QText variant="h2" center>
        {title}
      </QText>
      <QText center>{text}</QText>
      {children ? <View style={{ alignSelf: 'stretch', gap: space.s }}>{children}</View> : null}
    </Card>
  );
}

/** Big code people read out or type in, e.g. a class join code. */
export function CodeBox({ label, code, note }: { label: string; code: string; note?: string }) {
  return (
    <Card style={{ alignItems: 'center', gap: 4 }}>
      <QText variant="caption">{label}</QText>
      <QText variant="display" color={colors.primary} style={{ letterSpacing: 3 }} selectable>
        {code}
      </QText>
      {note ? (
        <QText variant="caption" center>
          {note}
        </QText>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  round: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', boxShadow: shadow.card },
  field: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 54, borderRadius: radius.s, backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.line, paddingHorizontal: 14 },
  input: { flex: 1, height: '100%', fontFamily: 'Jakarta-Medium', fontSize: 16, color: colors.ink900 },
  error: { backgroundColor: '#FFF0F0', borderRadius: radius.s, padding: 12 },
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.bg },
  sky: { position: 'absolute', top: 0, left: 0, right: 0 },
  scroll: { padding: space.xl, gap: space.xl, paddingBottom: 120 },
  card: { backgroundColor: colors.white, borderRadius: radius.m, padding: space.l, gap: space.m, boxShadow: shadow.card },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.pill, alignSelf: 'flex-start' },
  chip: { height: 40, paddingHorizontal: 16, borderRadius: radius.pill, justifyContent: 'center' },
  chipOn: { backgroundColor: colors.ink900 },
  chipOff: { backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.line },
});
