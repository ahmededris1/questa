import { CLASS_COLORS, makeCode } from '@/lib/game';
import { supabase } from '@/lib/supabase';
import type { Api, Attempt, ClassRoom, Profile, Quest, School, Snapshot } from '@/lib/types';

// Supabase backend. Row Level Security (supabase/schema.sql) decides what each
// person can read, so load() simply asks for everything and gets only what's allowed.

const db = () => {
  if (!supabase) throw new Error('Supabase is not configured.');
  return supabase;
};

function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}

type Row = Record<string, any>;
const toProfile = (r: Row): Profile => ({
  id: r.id, name: r.full_name ?? '', email: r.email ?? '', role: r.role, schoolId: r.school_id, xp: r.xp ?? 0, streak: r.streak ?? 0, lastPlayed: r.last_played,
});
const toSchool = (r: Row): School => ({ id: r.id, name: r.name, joinCode: r.join_code, adminId: r.admin_id, settings: r.settings ?? {} });
const toQuest = (r: Row): Quest => ({
  id: r.id, classId: r.class_id, authorId: r.author_id, title: r.title, subject: r.subject, xp: r.xp, questions: r.questions ?? [], dueDate: r.due_date, createdAt: r.created_at,
});
const toAttempt = (r: Row): Attempt => ({
  id: r.id, questId: r.quest_id, studentId: r.student_id, correct: r.correct, total: r.total, hints: r.hints, xp: r.xp, firstTry: r.first_try ?? [], createdAt: r.created_at,
});

async function uid() {
  const { data } = await db().auth.getSession();
  const id = data.session?.user.id;
  if (!id) throw new Error('Please sign in again.');
  return id;
}

export const cloudApi: Api = {
  mode: 'cloud',

  async currentUserId() {
    const { data } = await db().auth.getSession();
    return data.session?.user.id ?? null;
  },

  async signUp({ name, email, password, role }) {
    const res = await db().auth.signUp({ email: email.trim(), password, options: { data: { full_name: name.trim(), role } } });
    if (res.error) throw new Error(res.error.message);
    if (!res.data.session) throw new Error('Check your email to confirm your account, then sign in.');
  },

  async signIn(email, password) {
    const res = await db().auth.signInWithPassword({ email: email.trim(), password });
    if (res.error) throw new Error(res.error.message === 'Invalid login credentials' ? 'Email or password is wrong.' : res.error.message);
  },

  async signOut() {
    await db().auth.signOut();
  },

  async load(): Promise<Snapshot | null> {
    const { data } = await db().auth.getSession();
    const me = data.session?.user.id;
    if (!me) return null;
    const [people, schools, classes, members, quests, attempts] = await Promise.all([
      db().from('profiles').select('*'),
      db().from('schools').select('*'),
      db().from('classes').select('*'),
      db().from('class_members').select('class_id, student_id'),
      db().from('quests').select('*').order('created_at', { ascending: false }),
      db().from('attempts').select('*'),
    ]);
    const all = (check(people) as Row[]).map(toProfile);
    const profile = all.find((p) => p.id === me);
    if (!profile) return null;
    const memberRows = check(members) as Row[];
    return {
      profile,
      school: (check(schools) as Row[]).map(toSchool).find((s) => s.id === profile.schoolId) ?? null,
      classes: (check(classes) as Row[]).map(
        (r): ClassRoom => ({
          id: r.id, teacherId: r.teacher_id, schoolId: r.school_id, name: r.name, subject: r.subject, joinCode: r.join_code, color: r.color,
          studentIds: memberRows.filter((m) => m.class_id === r.id).map((m) => m.student_id),
        }),
      ),
      quests: (check(quests) as Row[]).map(toQuest),
      attempts: (check(attempts) as Row[]).map(toAttempt),
      people: all,
    };
  },

  async createSchool(name) {
    check(await db().rpc('create_school', { school_name: name.trim(), code: makeCode('SCH') }));
  },

  async joinSchool(code) {
    check(await db().rpc('join_school', { code }));
  },

  async leaveSchool() {
    check(await db().rpc('leave_school'));
  },

  async saveSchoolSettings(settings) {
    const me = await uid();
    check(await db().from('schools').update({ settings }).eq('admin_id', me));
  },

  async createClass(name, subject) {
    const me = await uid();
    const { count } = await db().from('classes').select('id', { count: 'exact', head: true }).eq('teacher_id', me);
    const row = check(
      await db()
        .from('classes')
        .insert({ teacher_id: me, name: name.trim(), subject: subject.trim(), join_code: makeCode('CLS'), color: CLASS_COLORS[(count ?? 0) % CLASS_COLORS.length] })
        .select('id')
        .single(),
    ) as Row;
    return row.id as string;
  },

  async joinClass(code) {
    check(await db().rpc('join_class', { code }));
  },

  async createQuest(q) {
    const me = await uid();
    const row = check(
      await db()
        .from('quests')
        .insert({ class_id: q.classId, author_id: me, title: q.title, subject: q.subject, xp: q.xp, questions: q.questions, due_date: q.dueDate })
        .select('id')
        .single(),
    ) as Row;
    return row.id as string;
  },

  async saveAttempt(a) {
    const me = await uid();
    check(
      await db().from('attempts').insert({
        quest_id: a.questId, student_id: me, correct: a.correct, total: a.total, hints: a.hints, xp: a.xp, first_try: a.firstTry,
      }),
    );
  },
};
