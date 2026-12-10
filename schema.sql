-- =============================================================
-- ALDY FIRMANSYAH PORTFOLIO — SUPABASE DATABASE SETUP
-- =============================================================
-- Intended for a NEW / EMPTY Supabase project.
-- Review existing tables and RLS policies before running this in
-- a project that already contains data. This script does not drop
-- existing tables or rows.
--
-- Admin sign-in uses Supabase Auth (auth.users). The public.admin_users
-- table below is only an allow-list that marks which Auth users are
-- administrators. Do NOT store passwords in public.admin_users.
-- =============================================================

-- -------------------------------------------------------------
-- 1. PORTFOLIO TABLES
-- -------------------------------------------------------------

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text,
  long_description text,
  category text,
  technologies text[] not null default '{}',
  image_url text,
  live_url text,
  github_url text,
  sort_order integer not null default 0,
  is_featured boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuer text,
  description text,
  image_url text,
  certificate_url text,
  issued_at text,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tech_stack (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text,
  icon_url text,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 60),
  avatar_url text,
  message text not null check (char_length(trim(message)) between 2 and 1000),
  status text not null default 'pending'
    check (status in ('pending', 'approved')),
  is_pinned boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id smallint primary key default 1 check (id = 1),
  full_name text,
  profession text,
  bio text,
  profile_image_url text,
  profile_front_image_url text,
  profile_back_image_url text,
  email text,
  location text,
  github_url text,
  linkedin_url text,
  instagram_url text,
  site_title text,
  site_description text,
  updated_at timestamptz not null default now()
);

-- Ensure the single settings row exists. Fill its values from Admin > Settings.
insert into public.site_settings (id)
values (1)
on conflict (id) do nothing;

-- -------------------------------------------------------------
-- 2. ADMIN ACCOUNT ALLOW-LIST
-- -------------------------------------------------------------
-- Create the actual login user in Supabase Dashboard > Authentication
-- > Users. Then copy that user's UID and insert it into this table.
-- This table stores the Auth user's UUID, NOT an email/password pair.

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
revoke all on table public.admin_users from anon, authenticated;

-- Safe helper used by RLS policies to check whether the signed-in
-- Supabase Auth user is in public.admin_users.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users as admin
    where admin.user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- -------------------------------------------------------------
-- 3. ROW LEVEL SECURITY (RLS)
-- -------------------------------------------------------------

alter table public.projects enable row level security;
alter table public.certificates enable row level security;
alter table public.tech_stack enable row level security;
alter table public.comments enable row level security;
alter table public.site_settings enable row level security;

-- Remove only this script's policy names before recreating them.
-- Other pre-existing policies are deliberately not deleted.
drop policy if exists projects_public_read on public.projects;
drop policy if exists projects_admin_manage on public.projects;
drop policy if exists certificates_public_read on public.certificates;
drop policy if exists certificates_admin_manage on public.certificates;
drop policy if exists tech_stack_public_read on public.tech_stack;
drop policy if exists tech_stack_admin_manage on public.tech_stack;
drop policy if exists comments_public_read_approved on public.comments;
drop policy if exists comments_public_insert_pending on public.comments;
drop policy if exists comments_admin_manage on public.comments;
drop policy if exists site_settings_public_read on public.site_settings;
drop policy if exists site_settings_admin_manage on public.site_settings;

-- Public visitors can read published portfolio content.
create policy projects_public_read
on public.projects for select
 to anon, authenticated
using (is_published = true);

create policy certificates_public_read
on public.certificates for select
 to anon, authenticated
using (is_published = true);

create policy tech_stack_public_read
on public.tech_stack for select
 to anon, authenticated
using (is_published = true);

-- Only administrators can create, edit, or delete portfolio content.
create policy projects_admin_manage
on public.projects for all
 to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy certificates_admin_manage
on public.certificates for all
 to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy tech_stack_admin_manage
on public.tech_stack for all
 to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

-- Visitors can only read approved comments.
create policy comments_public_read_approved
on public.comments for select
 to anon, authenticated
using (status = 'approved');

-- Visitors can submit comments, but cannot pre-approve or pin them.
create policy comments_public_insert_pending
on public.comments for insert
 to anon, authenticated
with check (status = 'pending' and is_pinned = false);

-- Administrators can view, approve/reject, pin, and delete comments.
create policy comments_admin_manage
on public.comments for all
 to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

-- Site settings are displayed on the public portfolio. Treat every
-- value in this row as public information; never store secrets here.
create policy site_settings_public_read
on public.site_settings for select
 to anon, authenticated
using (id = 1);

create policy site_settings_admin_manage
on public.site_settings for all
 to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

-- Table privileges and RLS are both required for Data API access.
grant usage on schema public to anon, authenticated;

grant select on public.projects, public.certificates, public.tech_stack,
  public.comments, public.site_settings to anon, authenticated;

grant insert on public.comments to anon, authenticated;

grant insert, update, delete on public.projects, public.certificates,
  public.tech_stack, public.comments, public.site_settings to authenticated;

-- Helpful indexes for the public queries used by the portfolio.
create index if not exists projects_public_sort_idx
  on public.projects (is_published, sort_order);
create index if not exists projects_slug_idx
  on public.projects (slug);
create index if not exists certificates_public_sort_idx
  on public.certificates (is_published, sort_order);
create index if not exists tech_stack_public_sort_idx
  on public.tech_stack (is_published, sort_order);
create index if not exists comments_public_status_created_idx
  on public.comments (status, is_pinned desc, created_at desc);

-- -------------------------------------------------------------
-- 4. STORAGE BUCKETS
-- -------------------------------------------------------------
-- project-images is used by the Projects admin page (max 5 MB).
-- comment-avatars is used by the public comment form (max 1 MB).
-- Both buckets are public so saved public URLs can display on the site.

insert into storage.buckets
  (id, name, public, file_size_limit, allowed_mime_types)
values
  ('project-images', 'project-images', true, 5242880,
   array['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('comment-avatars', 'comment-avatars', true, 1048576,
   array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Remove only policies created by this script before recreating them.
drop policy if exists project_images_admin_insert on storage.objects;
drop policy if exists project_images_admin_update on storage.objects;
drop policy if exists project_images_admin_delete on storage.objects;
drop policy if exists comment_avatars_public_insert on storage.objects;
drop policy if exists comment_avatars_admin_delete on storage.objects;

-- Only administrators may upload/change/remove project thumbnails.
create policy project_images_admin_insert
on storage.objects for insert
 to authenticated
with check (
  bucket_id = 'project-images'
  and (select public.is_admin())
);

create policy project_images_admin_update
on storage.objects for update
 to authenticated
using (
  bucket_id = 'project-images'
  and (select public.is_admin())
)
with check (
  bucket_id = 'project-images'
  and (select public.is_admin())
);

create policy project_images_admin_delete
on storage.objects for delete
 to authenticated
using (
  bucket_id = 'project-images'
  and (select public.is_admin())
);

-- Visitors may upload a new avatar under the visitor-* filename pattern.
-- The bucket's limit and allowed MIME types are enforced by Storage.
create policy comment_avatars_public_insert
on storage.objects for insert
 to anon, authenticated
with check (
  bucket_id = 'comment-avatars'
  and name like 'visitor-%'
);

-- Administrators may remove avatars when moderating/deleting comments.
create policy comment_avatars_admin_delete
on storage.objects for delete
 to authenticated
using (
  bucket_id = 'comment-avatars'
  and (select public.is_admin())
);


ALTER TABLE public.site_settings
ADD COLUMN IF NOT EXISTS home_bio TEXT,
ADD COLUMN IF NOT EXISTS about_bio TEXT;

-- Pindahkan bio lama ke About agar tidak kehilangan isinya.
UPDATE public.site_settings
SET about_bio = bio
WHERE id = 1
  AND (about_bio IS NULL OR about_bio = '');

-- =============================================================
-- 5. ADD YOUR FIRST ADMIN AFTER CREATING THE AUTH USER
-- =============================================================
-- Do NOT uncomment the example below as-is.
-- 1) Dashboard > Authentication > Users > Add user.
-- 2) Copy the new user's UUID (UID).
-- 3) Replace the UUID below, then run it in SQL Editor:
--
-- insert into public.admin_users (user_id)
-- values ('PASTE-AUTH-USER-UUID-HERE');
--
-- Disable public sign-ups if this portfolio should have admin-only
-- accounts. Admin login credentials are managed by Supabase Auth.
-- =============================================================
