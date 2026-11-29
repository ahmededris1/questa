// Questa design tokens. Mirrors the "Questa · Color" and "Spacing & Radius"
// variables in the Figma file, so design and code stay in sync.

export const colors = {
  primary: '#2F7BF6',
  primaryPressed: '#1E63D8',
  sky50: '#EEF6FF',
  sky100: '#DCEBFF',
  sky300: '#8EC5FF',
  sky500: '#5AA8FF',

  ink900: '#0E1B2E',
  ink700: '#2B3A52',
  ink500: '#5B6B82',
  ink300: '#9AA7B8',

  white: '#FFFFFF',
  bg: '#F4F8FD',
  line: '#E4EBF4',

  gold: '#FFC23D',
  purple: '#8B5CF6',
  coral: '#FF6B6B',
  mint: '#22C55E',
  orange: '#FF8A3D',
  pink: '#FF7AB6',
} as const;

export const fonts = {
  display: 'Fredoka-Bold',
  displaySemi: 'Fredoka-SemiBold',
  body: 'Jakarta-Regular',
  bodyMedium: 'Jakarta-Medium',
  bodyBold: 'Jakarta-Bold',
} as const;

export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 20, xxl: 24, xxxl: 32 } as const;

export const radius = { s: 12, m: 20, l: 28, pill: 999 } as const;

export const shadow = {
  card: '0px 8px 24px rgba(31, 69, 140, 0.10)',
  float: '0px 16px 40px rgba(31, 69, 140, 0.18)',
  button: '0px 8px 20px rgba(47, 123, 246, 0.35)',
} as const;
