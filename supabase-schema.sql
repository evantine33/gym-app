-- ============================================================
-- Gymi — complete, idempotent Supabase schema + security
-- Safe to run on a new project OR on top of the existing one.
-- Run in: Supabase Dashboard → SQL Editor → New query → Run
-- ============================================================
begin;

-- ─── Core tables ──────────────────────────────────────────────
create table if not exists public.profiles (
  id          uuid references auth.users(id) on delete cascade primary key,
  name        text not null,
  phone       text,
  role        text not null default 'member',
  gym_id      text,
  join_date   date default current_date,
  initials    text,
  created_at  timestamptz default now()
);

create table if not exists public.gyms (
  id          text primary key,
  name        text not null,
  join_code   text unique not null,
  staff_code  text,
  created_by  uuid references public.profiles(id),
  created_at  timestamptz default now()
);

do $$ begin
  alter table public.profiles
    add constraint profiles_gym_id_fkey
    foreign key (gym_id) references public.gyms(id) on delete set null not valid;
exception when duplicate_object then null; end $$;

create table if not exists public.workouts (
  id          text primary key,
  title       text not null,
  date        date not null,
  gym_id      text references public.gyms(id) on delete cascade,
  created_by  uuid references public.profiles(id),
  exercises   jsonb not null default '[]'::jsonb,
  warmup      jsonb default '[]'::jsonb,
  created_at  timestamptz default now()
);
alter table public.workouts add column if not exists assigned_to  uuid;
alter table public.workouts add column if not exists from_program text;
alter table public.workouts add column if not exists week_number  int;

create table if not exists public.workout_logs (
  id            text primary key,
  user_id       uuid references public.profiles(id) on delete cascade,
  exercise_id   text not null,
  workout_id    text references public.workouts(id) on delete cascade,
  gym_id        text references public.gyms(id) on delete cascade,
  exercise_name text default '',
  sets          jsonb,
  notes         text default '',
  logged_at     timestamptz default now(),
  unique (user_id, workout_id, exercise_id)
);

create table if not exists public.programs (
  id           text primary key,
  gym_id       text,
  created_by   uuid references auth.users(id) on delete cascade,
  name         text not null,
  description  text default '',
  total_weeks  int default 12,
  weeks        jsonb default '{}'::jsonb,
  created_at   timestamptz default now()
);

-- ─── Personal data tables ─────────────────────────────────────
create table if not exists public.habit_defs (
  id text primary key, user_id uuid references public.profiles(id) on delete cascade,
  name text not null, description text default '', emoji text default '✅',
  created_at timestamptz default now()
);
create table if not exists public.habit_logs (
  id text primary key, habit_id text, user_id uuid references public.profiles(id) on delete cascade,
  date date not null, completed boolean default true,
  unique (habit_id, user_id, date)
);
create table if not exists public.health_entries (
  id text primary key, user_id uuid references public.profiles(id) on delete cascade,
  metric text not null, value numeric, value2 numeric, date date not null, notes text default ''
);
create table if not exists public.progress_photos (
  id text primary key, user_id uuid references public.profiles(id) on delete cascade,
  date date, caption text default '', data_url text
);
create table if not exists public.nutrition_goals (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  calories numeric, protein numeric, carbs numeric, fat numeric, fiber numeric
);
create table if not exists public.nutrition_logs (
  id text primary key, user_id uuid references public.profiles(id) on delete cascade,
  date date, meal text, food_name text, calories numeric, protein numeric,
  carbs numeric, fat numeric, fiber numeric, notes text default ''
);
create table if not exists public.journal_entries (
  id text primary key, user_id uuid not null references public.profiles(id) on delete cascade,
  date date, title text default '', content text default '', mood text,
  created_at timestamptz default now()
);

-- ─── Shared gym tables (previously browser-only) ──────────────
create table if not exists public.community_messages (
  id text primary key,
  gym_id text not null references public.gyms(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  user_name text, initials text,
  text text not null,
  created_at timestamptz default now()
);
create index if not exists community_messages_gym_idx on public.community_messages (gym_id, created_at);

create table if not exists public.direct_messages (
  id text primary key,
  gym_id text references public.gyms(id) on delete cascade,
  from_id uuid not null references public.profiles(id) on delete cascade,
  to_id uuid not null references public.profiles(id) on delete cascade,
  text text not null,
  read boolean default false,
  created_at timestamptz default now()
);
create index if not exists direct_messages_from_idx on public.direct_messages (from_id);
create index if not exists direct_messages_to_idx on public.direct_messages (to_id);

create table if not exists public.benchmark_defs (
  id text primary key,
  gym_id text not null references public.gyms(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete cascade,
  name text not null, description text default '',
  type text, unit text, higher_is_better boolean default true,
  scope text default 'gym',
  created_at timestamptz default now()
);
create table if not exists public.benchmark_entries (
  id text primary key,
  gym_id text not null references public.gyms(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  benchmark_id text not null references public.benchmark_defs(id) on delete cascade,
  value numeric not null, notes text default '', date date,
  created_at timestamptz default now()
);

-- ─── Roles & codes ────────────────────────────────────────────
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check
  check (role in ('coach', 'staff', 'member', 'nonmember', 'admin'));

-- staff join with their own code so a member can't sign up as staff
alter table public.gyms add column if not exists staff_code text;
update public.gyms
   set staff_code = upper(substr(md5(random()::text || id), 1, 6))
 where staff_code is null;
create unique index if not exists gyms_staff_code_key on public.gyms (staff_code);

-- ─── Helper functions (security definer = no RLS recursion) ───
create or replace function public.get_my_gym_id() returns text
  language sql stable security definer set search_path = public as
$$ select gym_id from public.profiles where id = auth.uid() $$;

create or replace function public.get_my_role() returns text
  language sql stable security definer set search_path = public as
$$ select role from public.profiles where id = auth.uid() $$;

-- ─── Row level security ───────────────────────────────────────
alter table public.profiles           enable row level security;
alter table public.gyms               enable row level security;
alter table public.workouts           enable row level security;
alter table public.workout_logs       enable row level security;
alter table public.programs           enable row level security;
alter table public.habit_defs         enable row level security;
alter table public.habit_logs         enable row level security;
alter table public.health_entries     enable row level security;
alter table public.progress_photos    enable row level security;
alter table public.nutrition_goals    enable row level security;
alter table public.nutrition_logs     enable row level security;
alter table public.journal_entries    enable row level security;
alter table public.community_messages enable row level security;
alter table public.direct_messages    enable row level security;
alter table public.benchmark_defs     enable row level security;
alter table public.benchmark_entries  enable row level security;

-- Tables whose rules are fully managed here: wipe old (duplicate / too-open) policies first
do $$ declare r record; begin
  for r in select policyname, tablename from pg_policies
            where schemaname = 'public'
              and tablename in ('profiles','gyms','workouts','community_messages',
                                'direct_messages','benchmark_defs','benchmark_entries','journal_entries')
  loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

-- profiles
create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or gym_id = public.get_my_gym_id());
create policy profiles_insert on public.profiles for insert to authenticated
  with check (id = auth.uid() and role in ('coach','staff','member','nonmember') and gym_id is null);
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- gyms (no more public listing of join codes)
create policy gyms_select on public.gyms for select to authenticated
  using (id = public.get_my_gym_id() or created_by = auth.uid());
create policy gyms_insert on public.gyms for insert to authenticated
  with check (created_by = auth.uid() and public.get_my_role() = 'coach');
create policy gyms_update on public.gyms for update to authenticated
  using (created_by = auth.uid()) with check (created_by = auth.uid());

-- workouts: whole gym sees gym-wide workouts; individual programs only reach that member
create policy workouts_select on public.workouts for select to authenticated
  using (
    gym_id = public.get_my_gym_id()
    and ( assigned_to is null
          or assigned_to::text = auth.uid()::text
          or created_by = auth.uid()
          or public.get_my_role() in ('coach','staff') )
  );
create policy workouts_insert on public.workouts for insert to authenticated
  with check (gym_id = public.get_my_gym_id() and public.get_my_role() in ('coach','staff'));
create policy workouts_update on public.workouts for update to authenticated
  using (gym_id = public.get_my_gym_id() and public.get_my_role() in ('coach','staff'));
create policy workouts_delete on public.workouts for delete to authenticated
  using (gym_id = public.get_my_gym_id() and public.get_my_role() in ('coach','staff'));

-- community
create policy community_select on public.community_messages for select to authenticated
  using (gym_id = public.get_my_gym_id());
create policy community_insert on public.community_messages for insert to authenticated
  with check (user_id = auth.uid() and gym_id = public.get_my_gym_id());
create policy community_delete on public.community_messages for delete to authenticated
  using (user_id = auth.uid() or (gym_id = public.get_my_gym_id() and public.get_my_role() = 'coach'));

-- direct messages: only the two people involved, and only inside one gym
create policy dm_select on public.direct_messages for select to authenticated
  using (from_id = auth.uid() or to_id = auth.uid());
create policy dm_insert on public.direct_messages for insert to authenticated
  with check (
    from_id = auth.uid()
    and gym_id = public.get_my_gym_id()
    and exists (select 1 from public.profiles p where p.id = to_id and p.gym_id = public.get_my_gym_id())
  );
create policy dm_update on public.direct_messages for update to authenticated
  using (to_id = auth.uid()) with check (to_id = auth.uid());

-- benchmarks
create policy bdef_select on public.benchmark_defs for select to authenticated
  using (gym_id = public.get_my_gym_id() and (scope = 'gym' or created_by = auth.uid()));
create policy bdef_insert on public.benchmark_defs for insert to authenticated
  with check (created_by = auth.uid() and gym_id = public.get_my_gym_id()
              and (scope <> 'gym' or public.get_my_role() in ('coach','staff')));
create policy bdef_delete on public.benchmark_defs for delete to authenticated
  using (created_by = auth.uid() or (gym_id = public.get_my_gym_id() and public.get_my_role() = 'coach'));
create policy bentry_select on public.benchmark_entries for select to authenticated
  using (user_id = auth.uid()
         or (gym_id = public.get_my_gym_id()
             and exists (select 1 from public.benchmark_defs d where d.id = benchmark_id and d.scope = 'gym')));
create policy bentry_insert on public.benchmark_entries for insert to authenticated
  with check (user_id = auth.uid() and gym_id = public.get_my_gym_id());
create policy bentry_delete on public.benchmark_entries for delete to authenticated
  using (user_id = auth.uid());

-- journal: private to the author
create policy journal_all on public.journal_entries for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Existing tables: only add rules if the table has none yet (keeps what already works)
do $$ declare t text; begin
  foreach t in array array['habit_defs','habit_logs','health_entries','progress_photos','nutrition_goals','nutrition_logs']
  loop
    if not exists (select 1 from pg_policies where schemaname='public' and tablename=t) then
      execute format('create policy %I on public.%I for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())', t || '_own', t);
    end if;
  end loop;

  if not exists (select 1 from pg_policies where schemaname='public' and tablename='workout_logs') then
    create policy logs_select on public.workout_logs for select to authenticated
      using (gym_id = public.get_my_gym_id());
    create policy logs_insert on public.workout_logs for insert to authenticated
      with check (user_id = auth.uid());
    create policy logs_update on public.workout_logs for update to authenticated
      using (user_id = auth.uid());
  end if;

  if not exists (select 1 from pg_policies where schemaname='public' and tablename='programs') then
    create policy programs_select on public.programs for select to authenticated
      using (gym_id = public.get_my_gym_id());
    create policy programs_insert on public.programs for insert to authenticated
      with check (created_by = auth.uid());
    create policy programs_update on public.programs for update to authenticated
      using (created_by = auth.uid());
    create policy programs_delete on public.programs for delete to authenticated
      using (created_by = auth.uid());
  end if;
end $$;

-- ─── Profile guard: no self-promotion, no joining a gym without its code ───
create or replace function public.guard_profile_update() returns trigger
  language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return new; end if;            -- dashboard / service role
  if new.role is distinct from old.role then
    raise exception 'Your account type cannot be changed';
  end if;
  if new.gym_id is distinct from old.gym_id then
    if old.gym_id is not null then
      raise exception 'You are already in a gym';
    end if;
    if new.gym_id is not null
       and coalesce(current_setting('app.join_ok', true), '') <> '1'
       and not exists (select 1 from public.gyms where id = new.gym_id and created_by = auth.uid()) then
      raise exception 'Use a join code to join a gym';
    end if;
  end if;
  return new;
end $$;

drop trigger if exists guard_profile_update on public.profiles;
create trigger guard_profile_update before update on public.profiles
  for each row execute function public.guard_profile_update();

-- ─── Join a gym by code (the only way a member can get into a gym) ───
create or replace function public.join_gym_by_code(p_code text) returns json
  language plpgsql security definer set search_path = public as $$
declare
  g    public.gyms%rowtype;
  me   public.profiles%rowtype;
  code text := upper(trim(p_code));
begin
  if auth.uid() is null then raise exception 'Please sign in first'; end if;
  select * into me from public.profiles where id = auth.uid();
  if me.id is null then raise exception 'Account setup is incomplete. Sign out and back in.'; end if;
  if me.gym_id is not null then raise exception 'You are already in a gym'; end if;
  if me.role = 'coach' then raise exception 'Coach accounts create a gym instead of joining one'; end if;

  select * into g from public.gyms where join_code = code or staff_code = code limit 1;
  if g.id is null then raise exception 'That code does not match any gym. Check with your coach.'; end if;
  if g.staff_code = code and me.role <> 'staff' then
    raise exception 'That is a staff code. Members use the member join code.';
  end if;
  if g.join_code = code and me.role = 'staff' then
    raise exception 'Staff accounts need the staff code from the gym owner.';
  end if;

  perform set_config('app.join_ok', '1', true);
  update public.profiles set gym_id = g.id where id = me.id;
  return json_build_object('id', g.id, 'name', g.name, 'join_code', g.join_code,
                           'staff_code', g.staff_code, 'created_by', g.created_by, 'created_at', g.created_at);
end $$;
revoke all on function public.join_gym_by_code(text) from public;
grant execute on function public.join_gym_by_code(text) to authenticated;

-- ─── Platform owner dashboard ─────────────────────────────────
-- Who can see the owner dashboard. To add an owner (run once, as a dashboard admin):
--   insert into public.platform_admins (user_id) select id from auth.users where email = 'you@example.com';
create table if not exists public.platform_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.platform_admins enable row level security;   -- no policies: not readable by apps

-- What each gym pays. Edited from the owner dashboard now; a Stripe webhook can write here later.
create table if not exists public.gym_billing (
  gym_id text primary key references public.gyms(id) on delete cascade,
  plan text default '',
  status text not null default 'free' check (status in ('free','trial','active','past_due','canceled')),
  monthly_price_cents int not null default 0 check (monthly_price_cents >= 0),
  trial_ends date,
  notes text default '',
  updated_at timestamptz default now()
);
alter table public.gym_billing enable row level security;       -- no policies: only the owner functions below touch it

create or replace function public.is_platform_admin() returns boolean
  language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.platform_admins where user_id = auth.uid()) $$;
revoke all on function public.is_platform_admin() from public;
grant execute on function public.is_platform_admin() to authenticated;

create or replace function public.admin_overview() returns json
  language plpgsql stable security definer set search_path = public as $$
declare result json;
begin
  if not public.is_platform_admin() then raise exception 'Not authorized'; end if;
  select json_build_object(
    'generated_at', now(),
    'totals', json_build_object(
      'gyms',        (select count(*) from public.gyms),
      'gyms_30d',    (select count(*) from public.gyms where created_at > now() - interval '30 days'),
      'people',      (select count(*) from public.profiles),
      'members',     (select count(*) from public.profiles where role in ('member','nonmember')),
      'coaches',     (select count(*) from public.profiles where role in ('coach','staff')),
      'signups_30d', (select count(*) from public.profiles where created_at > now() - interval '30 days'),
      'active_gyms_14d', (
        select count(distinct gym_id) from (
          select gym_id from public.workouts where created_at > now() - interval '14 days'
          union select gym_id from public.workout_logs where logged_at > now() - interval '14 days'
          union select gym_id from public.community_messages where created_at > now() - interval '14 days'
        ) a where gym_id is not null)
    ),
    'billing', json_build_object(
      'mrr_cents',     (select coalesce(sum(monthly_price_cents), 0) from public.gym_billing where status = 'active'),
      'trial_cents',   (select coalesce(sum(monthly_price_cents), 0) from public.gym_billing where status = 'trial'),
      'past_due_cents',(select coalesce(sum(monthly_price_cents), 0) from public.gym_billing where status = 'past_due'),
      'paying',        (select count(*) from public.gym_billing where status = 'active'),
      'trials',        (select count(*) from public.gym_billing where status = 'trial'),
      'past_due',      (select count(*) from public.gym_billing where status = 'past_due'),
      'canceled',      (select count(*) from public.gym_billing where status = 'canceled')
    ),
    'gyms', (
      select coalesce(json_agg(g order by g.created_at desc), '[]'::json) from (
        select gy.id, gy.name, gy.created_at,
          (select name from public.profiles where id = gy.created_by) as owner_name,
          (select count(*) from public.profiles p where p.gym_id = gy.id and p.role in ('member','nonmember')) as members,
          (select count(*) from public.profiles p where p.gym_id = gy.id and p.role in ('coach','staff')) as coaches,
          (select count(*) from public.workouts w where w.gym_id = gy.id and w.created_at > now() - interval '30 days') as workouts_30d,
          (select count(*) from public.workout_logs l where l.gym_id = gy.id and l.logged_at > now() - interval '30 days') as logs_30d,
          greatest(
            (select max(created_at) from public.workouts w where w.gym_id = gy.id),
            (select max(logged_at)  from public.workout_logs l where l.gym_id = gy.id),
            (select max(created_at) from public.community_messages c where c.gym_id = gy.id)
          ) as last_activity,
          coalesce(b.status, 'free') as status,
          coalesce(b.monthly_price_cents, 0) as monthly_price_cents,
          coalesce(b.plan, '') as plan,
          b.trial_ends,
          coalesce(b.notes, '') as notes
        from public.gyms gy left join public.gym_billing b on b.gym_id = gy.id
      ) g),
    'weekly', (
      select coalesce(json_agg(w order by w.week), '[]'::json) from (
        select to_char(d.week, 'YYYY-MM-DD') as week,
          (select count(*) from public.gyms where date_trunc('week', created_at) = d.week) as gyms,
          (select count(*) from public.profiles where date_trunc('week', created_at) = d.week) as signups
        from generate_series(date_trunc('week', now()) - interval '11 weeks', date_trunc('week', now()), interval '1 week') as d(week)
      ) w)
  ) into result;
  return result;
end $$;
revoke all on function public.admin_overview() from public;
grant execute on function public.admin_overview() to authenticated;

create or replace function public.admin_set_billing(
  p_gym_id text, p_status text, p_price_cents int, p_plan text, p_notes text, p_trial_ends date
) returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_platform_admin() then raise exception 'Not authorized'; end if;
  insert into public.gym_billing (gym_id, status, monthly_price_cents, plan, notes, trial_ends, updated_at)
  values (p_gym_id, p_status, greatest(coalesce(p_price_cents, 0), 0), coalesce(p_plan, ''), coalesce(p_notes, ''), p_trial_ends, now())
  on conflict (gym_id) do update
    set status = excluded.status, monthly_price_cents = excluded.monthly_price_cents, plan = excluded.plan,
        notes = excluded.notes, trial_ends = excluded.trial_ends, updated_at = now();
end $$;
revoke all on function public.admin_set_billing(text, text, int, text, text, date) from public;
grant execute on function public.admin_set_billing(text, text, int, text, text, date) to authenticated;

-- ─── Realtime ─────────────────────────────────────────────────
do $$ declare t text; begin
  foreach t in array array['workouts','workout_logs','programs','community_messages',
                           'direct_messages','benchmark_defs','benchmark_entries']
  loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception when duplicate_object then null; when undefined_object then null; end;
  end loop;
end $$;

-- make the API pick up new columns/tables/functions immediately
notify pgrst, 'reload schema';

commit;
