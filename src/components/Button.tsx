import { Pressable, StyleSheet, View } from 'react-native';

import { colors, fonts, radius, shadow } from '@/theme/tokens';
import { Icon, type IconName } from './Icon';
import { QText } from './QText';

type Variant = 'primary' | 'soft' | 'dark' | 'tinted';

const LOOK: Record<Variant, { bg: string; fg: string; border?: string; shadow?: string }> = {
  primary: { bg: colors.primary, fg: colors.white, shadow: shadow.button },
  soft: { bg: colors.white, fg: colors.ink900, border: colors.line },
  dark: { bg: colors.ink900, fg: colors.white },
  tinted: { bg: colors.sky100, fg: colors.primary },
};

type Props = {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  icon?: IconName;
  disabled?: boolean;
  small?: boolean;
};

export function Button({ label, onPress, variant = 'primary', icon, disabled, small }: Props) {
  const look = LOOK[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        small && styles.small,
        {
          backgroundColor: look.bg,
          borderColor: look.border ?? 'transparent',
          boxShadow: look.shadow,
          opacity: disabled ? 0.5 : 1,
          transform: [{ scale: pressed ? 0.97 : 1 }],
        },
      ]}>
      <View style={styles.row}>
        {icon ? <Icon name={icon} size={small ? 16 : 18} color={look.fg} /> : null}
        <QText style={[styles.label, small && styles.smallLabel]} color={look.fg}>
          {label}
        </QText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 56,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    paddingHorizontal: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  small: { height: 40, paddingHorizontal: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { fontFamily: fonts.bodyBold, fontSize: 16 },
  smallLabel: { fontSize: 14 },
});
