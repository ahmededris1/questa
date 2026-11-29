-- Questa database. Paste this whole file into Supabase → SQL Editor → Run.
-- Safe to run once on a new project.

-- ── Tables ────────────────────────────────────────────────────────────────

create table public.schools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  join_code text not null unique,
  admin_id uuid not null references auth.users on delete cascade,
  settings jsonb not null default '{"hints":true,"think":true,"chat":false,"filter":true,"ksa":true}',
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text not null default '',
  email text not null default '',
  role text not null check (role in ('student', 'teacher', 'admin')),
  school_id uuid references public.schools on delete set null, -- optional: teachers can be independent
  xp int not null default 0,
  streak int not null default 0,
  last_played date,
  created_at timestamptz not null default now()
);

create table public.classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles on delete cascade,
  school_id uuid references public.schools on delete set null,
  name text not null,
  subject text not null default '',
  join_code text not null unique,
  color text not null default '#2F7BF6',
  created_at timestamptz not null default now()
);

create table public.class_members (
  class_id uuid not null references public.classes on delete cascade,
  student_id uuid not null references public.profiles on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (class_id, student_id)
);

create table public.quests (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes on delete cascade,
  author_id uuid not null references public.profiles on delete cascade,
  title text not null,
  subject text not null default '',
  xp int not null default 45,
  questions jsonb not null,
  due_date date,
  created_at timestamptz not null default now()
);

create table public.attempts (
  id uuid primary key default gen_random_uuid(),
  quest_id uuid not null references public.quests on delete cascade,
  student_id uuid not null references public.profiles on delete cascade,
  correct int not null,
  total int not null,
  hints int not null default 0,
  xp int not null default 0 check (xp between 0 and 500),
  first_try jsonb not null default '[]',
  created_at timestamptz not null default now()
);

create index on public.classes (teacher_id);
create index on public.classes (school_id);
create index on public.class_members (student_id);
create index on public.quests (class_id);
create index on public.attempts (quest_id);
create index on public.attempts (student_id);

-- ── Helpers (security definer so policies don't loop into each other) ───────

create or replace function public.my_school() returns uuid
language sql stable security definer set search_path = public as $$
  select school_id from profiles where id = auth.uid()
$$;

create or replace function public.is_school_admin(s uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from schools where id = s and admin_id = auth.uid())
$$;

create or replace function public.teaches(c uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from classes where id = c and teacher_id = auth.uid())
$$;

create or replace function public.in_class(c uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from class_members where class_id = c and student_id = auth.uid())
$$;

create or replace function public.admin_sees_class(c uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from classes k join schools s on s.id = k.school_id where k.id = c and s.admin_id = auth.uid())
$$;

create or replace function public.can_see_class(c uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.teaches(c) or public.in_class(c) or public.admin_sees_class(c)
$$;

-- People you share a class with (or your school, if you're its admin).
create or replace function public.can_see_person(p uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select p = auth.uid()
    or exists (
      select 1 from classes k
      left join class_members m on m.class_id = k.id
      where (k.teacher_id = p or m.student_id = p) and public.can_see_class(k.id)
    )
    or exists (select 1 from profiles x join schools s on s.id = x.school_id where x.id = p and s.admin_id = auth.uid())
$$;

-- ── Row Level Security ─────────────────────────────────────────────────────

alter table public.schools enable row level security;
alter table public.profiles enable row level security;
alter table public.classes enable row level security;
alter table public.class_members enable row level security;
alter table public.quests enable row level security;
alter table public.attempts enable row level security;

create policy "see my school" on public.schools for select using (id = public.my_school() or admin_id = auth.uid());
create policy "admin edits school" on public.schools for update using (admin_id = auth.uid());

create policy "see people I share a class with" on public.profiles for select using (public.can_see_person(id));
-- Profile changes that matter (role, school, xp) go through functions below, not direct updates.
create policy "edit my name" on public.profiles for update using (id = auth.uid())
  with check (id = auth.uid());
revoke update on public.profiles from authenticated;
grant update (full_name) on public.profiles to authenticated;

create policy "see my classes" on public.classes for select using (public.can_see_class(id));
create policy "teachers create classes" on public.classes for insert with check (
  teacher_id = auth.uid() and exists (select 1 from profiles where id = auth.uid() and role = 'teacher')
);
create policy "teachers edit own classes" on public.classes for update using (teacher_id = auth.uid());
create policy "teachers delete own classes" on public.classes for delete using (teacher_id = auth.uid());

create policy "see class members" on public.class_members for select using (public.can_see_class(class_id));
create policy "teachers remove members" on public.class_members for delete using (public.teaches(class_id) or student_id = auth.uid());

create policy "see class quests" on public.quests for select using (public.can_see_class(class_id));
create policy "teachers add quests" on public.quests for insert with check (author_id = auth.uid() and public.teaches(class_id));
create policy "teachers edit quests" on public.quests for update using (public.teaches(class_id));
create policy "teachers delete quests" on public.quests for delete using (public.teaches(class_id));

create policy "see attempts" on public.attempts for select using (
  student_id = auth.uid()
  or exists (select 1 from quests q where q.id = quest_id and (public.teaches(q.class_id) or public.admin_sees_class(q.class_id)))
);
create policy "students save attempts" on public.attempts for insert with check (
  student_id = auth.uid() and exists (select 1 from quests q where q.id = quest_id and public.in_class(q.class_id))
);

-- ── Automatic jobs ─────────────────────────────────────────────────────────

-- New account → profile, using the name and role picked at sign-up.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.email, ''),
    case when new.raw_user_meta_data->>'role' in ('student', 'teacher', 'admin') then new.raw_user_meta_data->>'role' else 'student' end
  );
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Finished quest → add XP and update the daily streak.
create or replace function public.apply_attempt() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update profiles set
    xp = xp + new.xp,
    streak = case
      when last_played = current_date then greatest(streak, 1)
      when last_played = current_date - 1 then streak + 1
      else 1 end,
    last_played = current_date
  where id = new.student_id;
  return new;
end $$;

create trigger on_attempt_saved after insert on public.attempts
  for each row execute function public.apply_attempt();

-- New class inherits the teacher's school (or none, for independent teachers).
create or replace function public.class_school() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.school_id := (select school_id from profiles where id = new.teacher_id);
  return new;
end $$;

create trigger on_class_created before insert on public.classes
  for each row execute function public.class_school();

-- ── Actions the app calls ──────────────────────────────────────────────────

create or replace function public.join_class(code text) returns void
language plpgsql security definer set search_path = public as $$
declare c uuid;
begin
  if (select role from profiles where id = auth.uid()) <> 'student' then
    raise exception 'Only student accounts can join a class.';
  end if;
  select id into c from classes where join_code = upper(replace(trim(code), ' ', ''));
  if c is null then raise exception 'That code didn''t match a class. Ask your teacher to check it.'; end if;
  if exists (select 1 from class_members where class_id = c and student_id = auth.uid()) then
    raise exception 'You''re already in this class.';
  end if;
  insert into class_members (class_id, student_id) values (c, auth.uid());
end $$;

create or replace function public.create_school(school_name text, code text) returns void
language plpgsql security definer set search_path = public as $$
declare s uuid;
begin
  if (select role from profiles where id = auth.uid()) <> 'admin' then
    raise exception 'Only school admin accounts can create a school.';
  end if;
  insert into schools (name, join_code, admin_id) values (school_name, code, auth.uid()) returning id into s;
  update profiles set school_id = s where id = auth.uid();
end $$;

create or replace function public.join_school(code text) returns void
language plpgsql security definer set search_path = public as $$
declare s uuid;
begin
  select id into s from schools where join_code = upper(replace(trim(code), ' ', ''));
  if s is null then raise exception 'We couldn''t find a school with that code. Check it with your school admin.'; end if;
  update profiles set school_id = s where id = auth.uid();
  update classes set school_id = s where teacher_id = auth.uid();
end $$;

create or replace function public.leave_school() returns void
language plpgsql security definer set search_path = public as $$
begin
  update profiles set school_id = null where id = auth.uid();
  update classes set school_id = null where teacher_id = auth.uid();
end $$;

grant execute on function public.join_class(text), public.create_school(text, text), public.join_school(text), public.leave_school() to authenticated;
