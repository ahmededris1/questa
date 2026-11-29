// All Questa illustrations in one place, so screens import by name.
export const images = {
  nuriHint: require('@/assets/images/questa/nuri-hint.png'),
  nuriCelebrate: require('@/assets/images/questa/nuri-cele.png'),
  nuriEncourage: require('@/assets/images/questa/nuri-enc.png'),
  chest: require('@/assets/images/questa/chest.png'),
  aiBuilder: require('@/assets/images/questa/ai-builder.png'),
  hero: require('@/assets/images/questa/hero.jpg'),
  map: require('@/assets/images/questa/map.jpg'),
  teacher: require('@/assets/images/questa/teacher.jpg'),
  school: require('@/assets/images/questa/school.jpg'),
  boss: require('@/assets/images/questa/boss.jpg'),
  squad: require('@/assets/images/questa/squad.jpg'),
  snap: require('@/assets/images/questa/snap.jpg'),
  sky: require('@/assets/images/questa/sky.png'),
} as const;

export type ImageName = keyof typeof images;
