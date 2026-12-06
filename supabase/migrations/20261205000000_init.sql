-- =============================================================================
-- PURPLE CHRISTMAS · Esquema inicial
-- Calendario de Adviento digital (24 días) · Supabase / PostgreSQL
-- =============================================================================
-- Principios:
--   * El desbloqueo se calcula con `now()` en PostgreSQL (fuente de verdad).
--   * El contenido futuro nunca se expone al cliente: el servidor de Next.js
--     lo lee con la service role SOLO después de validar la fecha.
--   * RLS activo en todas las tablas. Políticas de administrador explícitas.
--   * Multimedia privada en Storage; se sirve con URLs firmadas.
-- =============================================================================

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- Enums
-- -----------------------------------------------------------------------------
create type public.profile_role as enum ('admin', 'recipient');
create type public.content_kind as enum (
  'message',
  'image',
  'gallery',
  'video',
  'link',
  'experience',
  'finale'
);

-- -----------------------------------------------------------------------------
-- Utilidades
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- profiles
-- -----------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  display_name text not null default 'Invitada',
  role public.profile_role not null default 'recipient',
  avatar_asset_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'Perfiles de administradores y de la destinataria.';

-- -----------------------------------------------------------------------------
-- advent_calendars
-- -----------------------------------------------------------------------------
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
  updated_at timestamptz not null default now(),
  constraint advent_calendars_slug_format check (slug ~ '^[a-z0-9-]{3,64}$')
);

comment on table public.advent_calendars is 'Configuración del calendario de Adviento.';

-- -----------------------------------------------------------------------------
-- advent_days
-- -----------------------------------------------------------------------------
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
  updated_at timestamptz not null default now(),
  constraint advent_days_number_range check (day_number between 1 and 24),
  constraint advent_days_calendar_day_unique unique (calendar_id, day_number)
);

comment on table public.advent_days is 'Las 24 casillas del calendario.';

-- -----------------------------------------------------------------------------
-- advent_contents
-- -----------------------------------------------------------------------------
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
  updated_at timestamptz not null default now(),
  constraint advent_contents_position_positive check (position >= 0),
  constraint advent_contents_config_object check (jsonb_typeof(config) = 'object')
);

comment on table public.advent_contents is 'Bloques de contenido combinables dentro de un día.';

-- -----------------------------------------------------------------------------
-- media_assets
-- -----------------------------------------------------------------------------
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
  created_at timestamptz not null default now(),
  constraint media_assets_size_positive check (size_bytes is null or size_bytes >= 0),
  constraint media_assets_bucket_path_unique unique (bucket, path)
);

comment on table public.media_assets is 'Metadatos de archivos guardados en Supabase Storage.';

-- -----------------------------------------------------------------------------
-- day_views
-- -----------------------------------------------------------------------------
create table public.day_views (
  id uuid primary key default gen_random_uuid(),
  calendar_id uuid not null references public.advent_calendars (id) on delete cascade,
  day_id uuid not null references public.advent_days (id) on delete cascade,
  viewer_id uuid references auth.users (id) on delete cascade,
  device_id text,
  opened_at timestamptz not null default now(),
  constraint day_views_identity check (viewer_id is not null or device_id is not null),
  constraint day_views_device_format check (
    device_id is null or device_id ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  )
);

comment on table public.day_views is 'Registro de aperturas (progreso de la destinataria).';

-- -----------------------------------------------------------------------------
-- Índices
-- -----------------------------------------------------------------------------
create index advent_days_calendar_idx on public.advent_days (calendar_id, day_number);
create index advent_days_unlock_idx on public.advent_days (unlock_at);
create index advent_contents_day_idx on public.advent_contents (day_id, position);
create index media_assets_owner_idx on public.media_assets (owner_id, created_at desc);
create index day_views_calendar_idx on public.day_views (calendar_id, opened_at desc);
create index day_views_day_idx on public.day_views (day_id);
create unique index day_views_viewer_unique on public.day_views (day_id, viewer_id)
  where viewer_id is not null;
create unique index day_views_device_unique on public.day_views (day_id, device_id)
  where viewer_id is null and device_id is not null;

-- -----------------------------------------------------------------------------
-- Triggers updated_at
-- -----------------------------------------------------------------------------
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger advent_calendars_set_updated_at
  before update on public.advent_calendars
  for each row execute function public.set_updated_at();

create trigger advent_days_set_updated_at
  before update on public.advent_days
  for each row execute function public.set_updated_at();

create trigger advent_contents_set_updated_at
  before update on public.advent_contents
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Perfil automático al registrarse
-- -----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, display_name, role)
  values (
    new.id,
    new.email,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'display_name', ''),
      split_part(coalesce(new.email, ''), '@', 1),
      'Invitada'
    ),
    'recipient'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Impide que un usuario no administrador cambie su propio rol.
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Sin sesión (service_role / postgres / SQL directo) no aplica la restricción.
  if auth.uid() is not null and not public.is_admin() then
    if new.role is distinct from old.role then
      raise exception 'No autorizado para cambiar el rol del perfil';
    end if;
  end if;
  return new;
end;
$$;

create trigger profiles_protect_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();

-- -----------------------------------------------------------------------------
-- Funciones de autorización / desbloqueo
-- -----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  );
$$;

create or replace function public.day_is_unlocked(p_day_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.advent_days d
    join public.advent_calendars c on c.id = d.calendar_id
    where d.id = p_day_id
      and d.is_published
      and c.is_published
      and d.unlock_at <= now()
  );
$$;

create or replace function public.next_unlock_at(p_calendar_id uuid)
returns timestamptz
language sql
stable
security definer
set search_path = ''
as $$
  select min(d.unlock_at)
  from public.advent_days d
  where d.calendar_id = p_calendar_id
    and d.is_published
    and d.unlock_at > now();
$$;

-- -----------------------------------------------------------------------------
-- Row Level Security
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.advent_calendars enable row level security;
alter table public.advent_days enable row level security;
alter table public.advent_contents enable row level security;
alter table public.media_assets enable row level security;
alter table public.day_views enable row level security;

-- profiles -------------------------------------------------------------------
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()) or public.is_admin());

create policy "profiles_update_own_or_admin"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()) or public.is_admin())
  with check (id = (select auth.uid()) or public.is_admin());

create policy "profiles_admin_all"
  on public.profiles for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- advent_calendars ------------------------------------------------------------
create policy "calendars_select_published"
  on public.advent_calendars for select
  to anon, authenticated
  using (is_published);

create policy "calendars_admin_all"
  on public.advent_calendars for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- advent_days -----------------------------------------------------------------
-- Solo se exponen días publicados, ya desbloqueados y de calendarios publicados.
create policy "days_select_unlocked"
  on public.advent_days for select
  to anon, authenticated
  using (
    is_published
    and unlock_at <= now()
    and exists (
      select 1 from public.advent_calendars c
      where c.id = calendar_id and c.is_published
    )
  );

create policy "days_admin_all"
  on public.advent_days for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- advent_contents -------------------------------------------------------------
create policy "contents_select_unlocked"
  on public.advent_contents for select
  to anon, authenticated
  using (is_published and public.day_is_unlocked(day_id));

create policy "contents_admin_all"
  on public.advent_contents for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- media_assets ----------------------------------------------------------------
-- Los archivos se sirven con URLs firmadas generadas en el servidor.
create policy "media_admin_all"
  on public.media_assets for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- day_views -------------------------------------------------------------------
create policy "views_select_own_or_admin"
  on public.day_views for select
  to authenticated
  using (viewer_id = (select auth.uid()) or public.is_admin());

create policy "views_insert_own"
  on public.day_views for insert
  to authenticated
  with check (
    viewer_id = (select auth.uid())
    and public.day_is_unlocked(day_id)
  );

create policy "views_admin_all"
  on public.day_views for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- Permisos (Supabase concede por defecto; los hacemos explícitos y mínimos)
-- -----------------------------------------------------------------------------
revoke all on all tables in schema public from anon, authenticated;

-- Visitantes: solo lectura de contenido publicado y desbloqueado (RLS filtra).
-- En el calendario se omiten columnas que revelarían el cierre antes de tiempo.
grant select (
  id, slug, title, recipient_name, subtitle, welcome_message,
  start_date, timezone, is_published, created_at, updated_at
) on public.advent_calendars to anon;
grant select on public.advent_calendars to authenticated;
grant select on public.advent_days to anon, authenticated;
grant select on public.advent_contents to anon, authenticated;

-- Usuarios autenticados: operaciones de administrador (RLS exige is_admin()).
grant select, insert, update, delete
  on public.advent_calendars,
     public.advent_days,
     public.advent_contents,
     public.media_assets
  to authenticated;

grant select, insert, update on public.profiles to authenticated;
grant select, insert on public.day_views to authenticated;

grant all on all tables in schema public to service_role;

grant execute on function public.is_admin() to anon, authenticated, service_role;
grant execute on function public.day_is_unlocked(uuid) to anon, authenticated, service_role;
grant execute on function public.next_unlock_at(uuid) to anon, authenticated, service_role;

-- -----------------------------------------------------------------------------
-- Storage
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'advent-media',
  'advent-media',
  false,
  209715200, -- 200 MB
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/avif',
    'image/gif',
    'video/mp4',
    'video/webm',
    'video/quicktime',
    'audio/mpeg',
    'audio/mp4',
    'audio/ogg'
  ]
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "advent_media_admin_select"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'advent-media' and public.is_admin());

create policy "advent_media_admin_insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'advent-media' and public.is_admin());

create policy "advent_media_admin_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'advent-media' and public.is_admin())
  with check (bucket_id = 'advent-media' and public.is_admin());

create policy "advent_media_admin_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'advent-media' and public.is_admin());
