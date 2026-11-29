import { SymbolView } from 'expo-symbols';
import type { ColorValue } from 'react-native';

import { colors } from '@/theme/tokens';

// One name per icon, mapped to Apple SF Symbols (iOS) and Material Symbols (Android/web).
const MAP = {
  home: { ios: 'house.fill', android: 'home' },
  map: { ios: 'map.fill', android: 'map' },
  squad: { ios: 'person.3.fill', android: 'groups' },
  me: { ios: 'person.crop.circle.fill', android: 'person' },
  classes: { ios: 'graduationcap.fill', android: 'school' },
  insights: { ios: 'chart.bar.fill', android: 'bar_chart' },
  settings: { ios: 'gearshape.fill', android: 'settings' },
  plus: { ios: 'plus', android: 'add' },
  close: { ios: 'xmark', android: 'close' },
  back: { ios: 'chevron.left', android: 'arrow_back' },
  star: { ios: 'star.fill', android: 'star' },
  check: { ios: 'checkmark', android: 'check' },
  hint: { ios: 'lightbulb.fill', android: 'lightbulb' },
  flame: { ios: 'flame.fill', android: 'local_fire_department' },
  camera: { ios: 'camera.fill', android: 'photo_camera' },
  sparkles: { ios: 'sparkles', android: 'auto_awesome' },
  trophy: { ios: 'trophy.fill', android: 'emoji_events' },
  refresh: { ios: 'arrow.clockwise', android: 'refresh' },
  play: { ios: 'play.fill', android: 'play_arrow' },
  mic: { ios: 'mic.fill', android: 'mic' },
  shield: { ios: 'shield.fill', android: 'shield' },
  bell: { ios: 'bell.fill', android: 'notifications' },
  mail: { ios: 'envelope.fill', android: 'mail' },
  lock: { ios: 'lock.fill', android: 'lock' },
  copy: { ios: 'doc.on.doc', android: 'content_copy' },
  logout: { ios: 'rectangle.portrait.and.arrow.right', android: 'logout' },
  link: { ios: 'link', android: 'link' },
  calendar: { ios: 'calendar', android: 'calendar_today' },
  building: { ios: 'building.2.fill', android: 'apartment' },
  chevron: { ios: 'chevron.right', android: 'chevron_right' },
  user: { ios: 'person.fill', android: 'person' },
} as const;

export type IconName = keyof typeof MAP;

export function Icon({ name, size = 22, color = colors.ink900 }: { name: IconName; size?: number; color?: ColorValue }) {
  const n = MAP[name];
  return <SymbolView name={{ ios: n.ios, android: n.android, web: n.android }} size={size} tintColor={color} />;
}
