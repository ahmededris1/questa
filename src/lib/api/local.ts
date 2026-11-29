import AsyncStorage from '@react-native-async-storage/async-storage';

import { FRICTION, GRAVITY } from '@/data/quests';
import { CLASS_COLORS, cleanCode, makeCode, nextStreak, today } from '@/lib/game';
import type { Api, Attempt, ClassRoom, Profile, Quest, School, Snapshot } from '@/lib/types';

// On-device backend used when Supabase isn't set up yet. Everything lives in one
// JSON blob on the phone, seeded with a demo school so every screen has content.
// Passwords here are demo-only and stay on the device; the cloud uses Supabase Auth.

type User = Profile & { password: string };
type Db = {
  users: User[];
  schools: School[];
  classes: ClassRoom[];
  quests: Quest[];
  attempts: Attempt[];
  currentUserId: string | null;
};

const KEY = 'questa.db.v1';
const id = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const daysFromNow = (n: number) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);

export const DEMO = { classCode: 'CLS-6A', schoolCode: 'SCH-NOOR', password: 'demo1234' };

function seed(): Db {
  const u = (p: Partial<User> & Pick<User, 'id' | 'name' | 'email' | 'role'>): User => ({
    schoolId: 'school-noor', xp: 0, streak: 0, lastPlayed: null, password: DEMO.password, ...p,
  });
  const kids = [
    ['Sara Al-Otaibi', 1980], ['Omar Hassan', 1760], ['Lina Faisal', 1540], ['Khalid Nasser', 1320], ['Maha Saleh', 1110],
  ] as const;
  const students = kids.map(([name, xp], i) => u({ id: `s${i}`, name, email: `s${i}@demo.questa`, role: 'student', xp, streak: 3 + i, lastPlayed: today() }));
  const classes: ClassRoom[] = [
    { id: 'class-6a', teacherId: 't-noura', schoolId: 'school-noor', name: '6A', subject: 'Science', joinCode: DEMO.classCode, color: CLASS_COLORS[0], studentIds: students.map((s) => s.id) },
    { id: 'class-6b', teacherId: 't-noura', schoolId: 'school-noor', name: '6B', subject: 'Science', joinCode: 'CLS-6B', color: CLASS_COLORS[1], studentIds: [] },
  ];
  const quests: Quest[] = [
    { id: 'q-friction', classId: 'class-6a', authorId: 't-noura', title: 'Friction Frenzy', subject: 'Science', xp: 45, questions: FRICTION, dueDate: daysFromNow(1), createdAt: new Date().toISOString() },
    { id: 'q-gravity', classId: 'class-6a', authorId: 't-noura', title: 'Gravity Drop', subject: 'Science', xp: 45, questions: GRAVITY, dueDate: daysFromNow(4), createdAt: new Date().toISOString() },
  ];
  const pattern = [[true, true, true], [true, false, true], [false, false, true], [true, false, false], [true, true, false]];
  const attempts: Attempt[] = students.map((s, i) => {
    const firstTry = pattern[i];
    const correct = firstTry.filter(Boolean).length;
    return { id: id(), questId: 'q-friction', studentId: s.id, correct, total: 3, hints: 3 - correct, xp: correct * 15 + (3 - correct) * 10, firstTry, createdAt: new Date().toISOString() };
  });
  return {
    users: [
      u({ id: 'a-noor', name: 'Huda Al-Rashid', email: 'admin@demo.questa', role: 'admin' }),
      u({ id: 't-noura', name: 'Noura Al-Qahtani', email: 'noura@demo.questa', role: 'teacher' }),
      ...students,
    ],
    schools: [{ id: 'school-noor', name: 'Al Noor International', joinCode: DEMO.schoolCode, adminId: 'a-noor', settings: { hints: true, think: true, chat: false, filter: true, ksa: true } }],
    classes,
    quests,
    attempts,
    currentUserId: null,
  };
}

let cache: Db | null = null;
async function read(): Promise<Db> {
  if (cache) return cache;
  try {
    const raw = await AsyncStorage.getItem(KEY);
    cache = raw ? (JSON.parse(raw) as Db) : seed();
  } catch {
    cache = seed();
  }
  return cache;
}
async function write(db: Db) {
  cache = db;
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    // Storage can fail in rare contexts (private web tabs). The app keeps working in memory.
  }
}
async function me(db: Db): Promise<User> {
  const u = db.users.find((x) => x.id === db.currentUserId);
  if (!u) throw new Error('Please sign in again.');
  return u;
}
const strip = ({ password: _p, ...p }: User): Profile => p;

export const localApi: Api = {
  mode: 'local',

  async currentUserId() {
    return (await read()).currentUserId;
  },

  async signUp({ name, email, password, role }) {
    const db = await read();
    const e = email.trim().toLowerCase();
    if (db.users.some((u) => u.email === e)) throw new Error('That email already has an account. Try signing in.');
    const user: User = { id: id(), name: name.trim(), email: e, role, schoolId: null, xp: 0, streak: 0, lastPlayed: null, password };
    await write({ ...db, users: [...db.users, user], currentUserId: user.id });
  },

  async signIn(email, password) {
    const db = await read();
    const u = db.users.find((x) => x.email === email.trim().toLowerCase());
    if (!u || u.password !== password) throw new Error('Email or password is wrong.');
    await write({ ...db, currentUserId: u.id });
  },

  async signOut() {
    const db = await read();
    await write({ ...db, currentUserId: null });
  },

  async load(): Promise<Snapshot | null> {
    const db = await read();
    const user = db.users.find((u) => u.id === db.currentUserId);
    if (!user) return null;
    const school = db.schools.find((s) => s.id === user.schoolId) ?? null;
    const classes = db.classes.filter((c) =>
      user.role === 'teacher' ? c.teacherId === user.id : user.role === 'student' ? c.studentIds.includes(user.id) : !!school && c.schoolId === school.id,
    );
    const classIds = new Set(classes.map((c) => c.id));
    const quests = db.quests.filter((q) => classIds.has(q.classId));
    const questIds = new Set(quests.map((q) => q.id));
    const attempts = db.attempts.filter((a) => (user.role === 'student' ? a.studentId === user.id : questIds.has(a.questId)));
    const seen = new Set<string>([user.id]);
    classes.forEach((c) => { seen.add(c.teacherId); c.studentIds.forEach((s) => seen.add(s)); });
    if (user.role === 'admin' && school) db.users.filter((u) => u.schoolId === school.id).forEach((u) => seen.add(u.id));
    return { profile: strip(user), school, classes, quests, attempts, people: db.users.filter((u) => seen.has(u.id)).map(strip) };
  },

  async createSchool(name) {
    const db = await read();
    const u = await me(db);
    const school: School = { id: id(), name: name.trim(), joinCode: makeCode('SCH'), adminId: u.id, settings: { hints: true, think: true, chat: false, filter: true, ksa: true } };
    await write({ ...db, schools: [...db.schools, school], users: db.users.map((x) => (x.id === u.id ? { ...x, schoolId: school.id } : x)) });
  },

  async joinSchool(code) {
    const db = await read();
    const u = await me(db);
    const school = db.schools.find((s) => s.joinCode === cleanCode(code));
    if (!school) throw new Error("We couldn't find a school with that code. Check it with your school admin.");
    await write({
      ...db,
      users: db.users.map((x) => (x.id === u.id ? { ...x, schoolId: school.id } : x)),
      classes: db.classes.map((c) => (c.teacherId === u.id ? { ...c, schoolId: school.id } : c)),
    });
  },

  async leaveSchool() {
    const db = await read();
    const u = await me(db);
    await write({
      ...db,
      users: db.users.map((x) => (x.id === u.id ? { ...x, schoolId: null } : x)),
      classes: db.classes.map((c) => (c.teacherId === u.id ? { ...c, schoolId: null } : c)),
    });
  },

  async saveSchoolSettings(settings) {
    const db = await read();
    const u = await me(db);
    await write({ ...db, schools: db.schools.map((s) => (s.adminId === u.id ? { ...s, settings } : s)) });
  },

  async createClass(name, subject) {
    const db = await read();
    const u = await me(db);
    const mine = db.classes.filter((c) => c.teacherId === u.id).length;
    const c: ClassRoom = { id: id(), teacherId: u.id, schoolId: u.schoolId, name: name.trim(), subject: subject.trim(), joinCode: makeCode('CLS'), color: CLASS_COLORS[mine % CLASS_COLORS.length], studentIds: [] };
    await write({ ...db, classes: [...db.classes, c] });
    return c.id;
  },

  async joinClass(code) {
    const db = await read();
    const u = await me(db);
    const c = db.classes.find((x) => x.joinCode === cleanCode(code));
    if (!c) throw new Error("That code didn't match a class. Ask your teacher to check it.");
    if (c.studentIds.includes(u.id)) throw new Error("You're already in this class.");
    await write({ ...db, classes: db.classes.map((x) => (x.id === c.id ? { ...x, studentIds: [...x.studentIds, u.id] } : x)) });
  },

  async createQuest(q) {
    const db = await read();
    const u = await me(db);
    const quest: Quest = { ...q, id: id(), authorId: u.id, createdAt: new Date().toISOString() };
    await write({ ...db, quests: [...db.quests, quest] });
    return quest.id;
  },

  async saveAttempt(a) {
    const db = await read();
    const u = await me(db);
    const attempt: Attempt = { ...a, id: id(), studentId: u.id, createdAt: new Date().toISOString() };
    await write({
      ...db,
      attempts: [...db.attempts, attempt],
      users: db.users.map((x) => (x.id === u.id ? { ...x, xp: x.xp + a.xp, streak: nextStreak(x.streak, x.lastPlayed), lastPlayed: today() } : x)),
    });
  },
};
