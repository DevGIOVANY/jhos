-- =============================================================================
-- PURPLE CHRISTMAS · Seed base
-- =============================================================================
-- Crea el calendario y las 24 casillas vacías. NO inventa contenido personal:
-- los mensajes, fotos y sorpresas se cargan desde /admin.
--
-- La fecha de inicio se calcula como el 1 de diciembre del año en curso en
-- America/Lima. Puedes cambiarla luego desde el panel (Calendario → ajustes).
-- =============================================================================

do $$
declare
  v_calendar_id uuid;
  v_start_date date;
  v_year integer;
begin
  if exists (select 1 from public.advent_calendars where slug = 'purple-christmas') then
    raise notice 'El calendario purple-christmas ya existe; seed omitido.';
    return;
  end if;

  v_year := extract(year from (now() at time zone 'America/Lima'))::integer;
  v_start_date := make_date(v_year, 12, 1);

  insert into public.advent_calendars (
    slug,
    title,
    recipient_name,
    subtitle,
    welcome_message,
    finale_message,
    start_date,
    timezone,
    is_published
  )
  values (
    'purple-christmas',
    'Purple Christmas',
    '',
    'Veinticuatro días, veinticuatro razones para celebrarte.',
    'Hay regalos que no caben en una caja. Este es uno de ellos.',
    'Gracias por existir. Feliz Navidad.',
    v_start_date,
    'America/Lima',
    false
  )
  returning id into v_calendar_id;

  insert into public.advent_days (
    calendar_id,
    day_number,
    unlock_at,
    title,
    is_special,
    is_published
  )
  select
    v_calendar_id,
    n,
    (v_start_date + (n - 1))::timestamp at time zone 'America/Lima',
    null,
    (n = 24),
    false
  from generate_series(1, 24) as n;

  raise notice 'Calendario creado con 24 días a partir del %.', v_start_date;
end;
$$;
