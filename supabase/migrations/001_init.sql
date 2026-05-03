-- Profiles table (extends auth.users)
create table if not exists public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  username text,
  avatar_url text,
  xp_total integer not null default 0,
  streak_current integer not null default 0,
  streak_best integer not null default 0,
  last_read_date date
);

alter table public.profiles enable row level security;
drop policy if exists "Users can view own profile" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;
drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);

-- Posts table
create table if not exists public.posts (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  url text not null,
  platform text not null default 'other',
  title text,
  description text,
  image_url text,
  author text,
  status text not null default 'unread' check (status in ('unread','reading','read','archived')),
  priority text not null default 'later' check (priority in ('urgent','later','someday')),
  read_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.posts enable row level security;
drop policy if exists "Users can manage own posts" on public.posts;
create policy "Users can manage own posts" on public.posts using (auth.uid() = user_id);

-- Categories
create table if not exists public.categories (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  color text not null default '#7C3AED',
  emoji text not null default '📌'
);

alter table public.categories enable row level security;
drop policy if exists "Users can manage own categories" on public.categories;
create policy "Users can manage own categories" on public.categories using (auth.uid() = user_id);

-- Post Categories junction
create table if not exists public.post_categories (
  post_id uuid references public.posts(id) on delete cascade,
  category_id uuid references public.categories(id) on delete cascade,
  primary key (post_id, category_id)
);

alter table public.post_categories enable row level security;
drop policy if exists "Users can manage own post categories" on public.post_categories;
create policy "Users can manage own post categories" on public.post_categories
  using (exists (select 1 from public.posts where id = post_id and user_id = auth.uid()));

-- User Badges
create table if not exists public.user_badges (
  user_id uuid references auth.users(id) on delete cascade,
  badge_id text not null,
  earned_at timestamptz not null default now(),
  primary key (user_id, badge_id)
);

alter table public.user_badges enable row level security;
drop policy if exists "Users can manage own badges" on public.user_badges;
create policy "Users can manage own badges" on public.user_badges using (auth.uid() = user_id);

-- Activity Log
create table if not exists public.activity_log (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  action text not null,
  xp_gained integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.activity_log enable row level security;
drop policy if exists "Users can manage own activity" on public.activity_log;
create policy "Users can manage own activity" on public.activity_log using (auth.uid() = user_id);

-- Auto-create profile on user signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, username)
  values (new.id, split_part(new.email, '@', 1));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Atomic XP increment (avoids race conditions from client-side read-modify-write)
create or replace function public.increment_xp(uid uuid, amount integer)
returns void language plpgsql security definer as $$
begin
  update public.profiles
  set xp_total = xp_total + amount
  where id = uid;
end;
$$;
