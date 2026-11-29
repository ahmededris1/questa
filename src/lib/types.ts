// Shapes the app works with. Both the on-device store and Supabase return these.

export type Role = 'student' | 'teacher' | 'admin';

export type Profile = {
  id: string;
  name: string;
  email: string;
  role: Role;
  schoolId: string | null;
  xp: number;
  streak: number;
  lastPlayed: string | null; // YYYY-MM-DD
};

export type SchoolSettings = Record<string, boolean>;

export type School = {
  id: string;
  name: string;
  joinCode: string;
  adminId: string;
  settings: SchoolSettings;
};

export type ClassRoom = {
  id: string;
  teacherId: string;
  schoolId: string | null;
  name: string;
  subject: string;
  joinCode: string;
  color: string;
  studentIds: string[];
};

export type Question = {
  text: string;
  options: string[];
  answer: number;
  hints: [string, string, string];
  explain: string;
};

export type Quest = {
  id: string;
  classId: string;
  authorId: string;
  title: string;
  subject: string;
  xp: number;
  questions: Question[];
  dueDate: string | null; // YYYY-MM-DD
  createdAt: string;
};

export type Attempt = {
  id: string;
  questId: string;
  studentId: string;
  correct: number;
  total: number;
  hints: number;
  xp: number;
  firstTry: boolean[]; // one per question: right on the first try?
  createdAt: string;
};

/** Everything the signed-in person is allowed to see. */
export type Snapshot = {
  profile: Profile;
  school: School | null;
  classes: ClassRoom[];
  quests: Quest[];
  attempts: Attempt[];
  people: Profile[];
};

export type NewQuest = Pick<Quest, 'classId' | 'title' | 'subject' | 'xp' | 'questions' | 'dueDate'>;
export type NewAttempt = Pick<Attempt, 'questId' | 'correct' | 'total' | 'hints' | 'xp' | 'firstTry'>;

/** One interface, two backends: on-device (demo) and Supabase (cloud). */
export interface Api {
  mode: 'local' | 'cloud';
  currentUserId(): Promise<string | null>;
  signUp(input: { name: string; email: string; password: string; role: Role }): Promise<void>;
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
  load(): Promise<Snapshot | null>;
  createSchool(name: string): Promise<void>;
  joinSchool(code: string): Promise<void>;
  leaveSchool(): Promise<void>;
  saveSchoolSettings(settings: SchoolSettings): Promise<void>;
  createClass(name: string, subject: string): Promise<string>;
  joinClass(code: string): Promise<void>;
  createQuest(q: NewQuest): Promise<string>;
  saveAttempt(a: NewAttempt): Promise<void>;
}
