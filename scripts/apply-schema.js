require('dotenv').config({ path: '.env.local' });

const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env.local');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function exec(sql) {
  const { error } = await supabase.rpc('supabase_admin_query', { sql });
  if (error) throw new Error(error.message);
}

async function main() {
  console.log('Creando esquema...');

  // Extensions
  await exec("create extension if not exists pgcrypto");

  // Enums
  await exec("create type public.profile_role as enum ('admin', 'recipient')");
  await exec(`create type public.content_kind as enum (
    'message', 'image', 'gallery', 'video', 'link', 'experience', 'finale'
  )`);

  // Tables
  await exec(`
    create table public.profiles (
      id uuid primary key references auth.users (id) on delete cascade,
      email text,
      display_name text not null default 'Invitada',
      role public.profile_role not null default 'recipient',
      avatar_asset_id uuid,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    )
  `);

  await exec(`
    create table public.advent_calendars (
      id uuid primary key default gen_random_uuid(),
      slug text not null unique default 'purple-christmas',
      title text not null default 'Purple Christmas',
      recipient_name text not null default '',
      subtitle text,
      welcome_message text,
      finale_message text,
      start_date date not null default date '2026-12-01',
      timezone text not null default 'America/Lima',
      theme jsonb not null default '{}'::jsonb,
      is_published boolean not null default false,
      created_by uuid references auth.users (id) on delete set null,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    )
  `);

  await exec(`
    create table public.advent_days (
      id uuid primary key default gen_random_uuid(),
      calendar_id uuid not null references public.advent_calendars (id) on delete cascade,
      day_number integer not null,
      unlock_at timestamptz not null,
      title text,
      teaser text,
      accent text,
      is_special boolean not null default false,
      is_published boolean not null default false,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    )
  `);

  await exec(`
    create table public.advent_contents (
      id uuid primary key default gen_random_uuid(),
      day_id uuid not null references public.advent_days (id) on delete cascade,
      kind public.content_kind not null,
      title text,
      body text,
      config jsonb not null default '{}'::jsonb,
      position integer not null default 0,
      is_published boolean not null default true,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    )
  `);

  await exec(`
    create table public.media_assets (
      id uuid primary key default gen_random_uuid(),
      owner_id uuid references auth.users (id) on delete set null,
      bucket text not null default 'advent-media',
      path text not null,
      file_name text,
      mime_type text,
      size_bytes bigint,
      width integer,
      height integer,
      alt_text text,
      created_at timestamptz not null default now()
    )
  `);

  await exec(`
    create table public.day_views (
      id uuid primary key default gen_random_uuid(),
      calendar_id uuid not null references public.advent_calendars (id) on delete cascade,
      day_id uuid not null references public.advent_days (id) on delete cascade,
      viewer_id uuid references auth.users (id) on delete cascade,
      device_id text,
      opened_at timestamptz not null default now()
    )
  `);

  console.log('✓ Tablas creadas');
  console.log('⚠️  SQL manualmente desde Supabase Dashboard → SQL editor si falla');
}

main().catch((e) => {
  console.error('Error:', e.message);
  process.exit(1);
});