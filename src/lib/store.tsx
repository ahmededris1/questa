import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { api } from '@/lib/api';
import type { Api, Attempt, Profile, Quest, Snapshot } from '@/lib/types';

// App-wide state: who is signed in and everything they can see.
// Screens read from useApp() and call its actions; each action saves, then reloads.

type Actions = Omit<Api, 'mode' | 'currentUserId' | 'load'>;

type Ctx = {
  ready: boolean;
  mode: Api['mode'];
  data: Snapshot | null;
  refresh: () => Promise<void>;
} & Actions;

const AppContext = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<Snapshot | null>(null);

  const refresh = useCallback(async () => {
    try {
      setData(await api.load());
    } catch {
      setData(null);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo<Ctx>(() => {
    // Wrap every write so the screen updates right after it succeeds.
    const then =
      <A extends unknown[], R>(fn: (...a: A) => Promise<R>) =>
      async (...a: A) => {
        const r = await fn(...a);
        await refresh();
        return r;
      };
    return {
      ready,
      mode: api.mode,
      data,
      refresh,
      signUp: then(api.signUp),
      signIn: then(api.signIn),
      signOut: then(api.signOut),
      createSchool: then(api.createSchool),
      joinSchool: then(api.joinSchool),
      leaveSchool: then(api.leaveSchool),
      saveSchoolSettings: then(api.saveSchoolSettings),
      createClass: then(api.createClass),
      joinClass: then(api.joinClass),
      createQuest: then(api.createQuest),
      saveAttempt: then(api.saveAttempt),
    };
  }, [ready, data, refresh]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be inside AppProvider');
  return ctx;
}

/** Signed-in snapshot. Role screens are only shown when someone is signed in. */
export function useMe() {
  const { data } = useApp();
  if (!data) throw new Error('Not signed in');
  return data;
}

// ── Small lookups used across screens ──

export const personName = (people: Profile[], id: string) => people.find((p) => p.id === id)?.name ?? 'Unknown';

export const bestAttempt = (attempts: Attempt[], questId: string, studentId: string) =>
  attempts.filter((a) => a.questId === questId && a.studentId === studentId).sort((a, b) => b.correct - a.correct)[0];

/** Share of students who got each question right on the first try. */
export function questionStats(quest: Quest, attempts: Attempt[]) {
  const firsts = new Map<string, Attempt>();
  attempts
    .filter((a) => a.questId === quest.id)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .forEach((a) => { if (!firsts.has(a.studentId)) firsts.set(a.studentId, a); });
  const list = [...firsts.values()];
  return {
    players: list.length,
    perQuestion: quest.questions.map((q, i) => ({
      q: q.text,
      pct: list.length ? Math.round((list.filter((a) => a.firstTry[i]).length / list.length) * 100) : 0,
      wrongCount: list.filter((a) => !a.firstTry[i]).length,
    })),
    avgHints: list.length ? list.reduce((s, a) => s + a.hints, 0) / list.length : 0,
    mastery: list.length ? Math.round((list.reduce((s, a) => s + a.correct / a.total, 0) / list.length) * 100) : 0,
  };
}
