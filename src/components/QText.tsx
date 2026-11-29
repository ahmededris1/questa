import { StyleSheet, Text, type TextProps } from 'react-native';

import { colors, fonts } from '@/theme/tokens';

type Variant = 'display' | 'h1' | 'h2' | 'h3' | 'body' | 'bodyStrong' | 'caption' | 'label';

type Props = TextProps & { variant?: Variant; color?: string; center?: boolean };

export function QText({ variant = 'body', color, center, style, ...rest }: Props) {
  return (
    <Text
      style={[styles[variant], color ? { color } : null, center ? styles.center : null, style]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  display: { fontFamily: fonts.display, fontSize: 34, lineHeight: 40, color: colors.ink900 },
  h1: { fontFamily: fonts.displaySemi, fontSize: 26, lineHeight: 32, color: colors.ink900 },
  h2: { fontFamily: fonts.displaySemi, fontSize: 20, lineHeight: 26, color: colors.ink900 },
  h3: { fontFamily: fonts.displaySemi, fontSize: 17, lineHeight: 22, color: colors.ink900 },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.ink700 },
  bodyStrong: { fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 21, color: colors.ink900 },
  caption: { fontFamily: fonts.bodyMedium, fontSize: 13, lineHeight: 18, color: colors.ink500 },
  label: { fontFamily: fonts.bodyBold, fontSize: 12, lineHeight: 16, color: colors.primary },
  center: { textAlign: 'center' },
});
