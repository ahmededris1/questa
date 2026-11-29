// Small game rules shared by both backends and the screens.

export const today = () => new Date().toISOString().slice(0, 10);

export function nextStreak(streak: number, lastPlayed: string | null): number {
  const t = today();
  if (lastPlayed === t) return Math.max(streak, 1);
  const y = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  return lastPlayed === y ? streak + 1 : 1;
}

/** Streak only counts if you played today or yesterday. */
export function liveStreak(streak: number, lastPlayed: string | null): number {
  if (!lastPlayed) return 0;
  const y = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  return lastPlayed === today() || lastPlayed === y ? streak : 0;
}

const LEVEL_XP = 150;
export function level(xp: number) {
  const n = Math.floor(xp / LEVEL_XP) + 1;
  const into = xp % LEVEL_XP;
  const title = n < 3 ? 'Rookie' : n < 6 ? 'Scout' : n < 10 ? 'Explorer' : n < 15 ? 'Ranger' : 'Legend';
  return { n, title, into, need: LEVEL_XP, pct: into / LEVEL_XP };
}

// Codes people type in: no 0/O or 1/I to avoid mix-ups.
export function makeCode(prefix: string) {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 4; i++) s += abc[Math.floor(Math.random() * abc.length)];
  return `${prefix}-${s}`;
}

export const cleanCode = (c: string) => c.trim().toUpperCase().replace(/\s+/g, '');

export const CLASS_COLORS = ['#2F7BF6', '#8B5CF6', '#22C55E', '#FF8A3D', '#FF7AB6', '#FF6B6B'];

export function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

export function dueLabel(d: string | null) {
  if (!d) return 'Anytime';
  const diff = Math.round((new Date(d + 'T00:00:00').getTime() - new Date(today() + 'T00:00:00').getTime()) / 86400000);
  if (diff < 0) return 'Overdue';
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff < 7) return new Date(d + 'T00:00:00').toLocaleDateString('en', { weekday: 'short' });
  return new Date(d + 'T00:00:00').toLocaleDateString('en', { month: 'short', day: 'numeric' });
}

export const firstName = (n: string) => n.trim().split(/\s+/)[0] ?? n;
