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

async function seed() {
  const sql = `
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
        slug, title, recipient_name, subtitle, welcome_message, finale_message,
        start_date, timezone, is_published
      ) values (
        'purple-christmas',
        'Purple Christmas',
        '',
        'Veinticuatro días, veinticuatro razones para celebrarte.',
        'Hay regalos que no caben en una caja. Este es uno de ellos.',
        'Gracias por existir. Feliz Navidad.',
        v_start_date,
        'America/Lima',
        false
      ) returning id into v_calendar_id;

      insert into public.advent_days (
        calendar_id, day_number, unlock_at, title, is_special, is_published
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
  `;

  const { error } = await supabase.rpc('exec_sql', { sql });

  if (error) {
    console.error('Error al ejecutar seed:', error.message);
    process.exit(1);
  }

  console.log('✓ Calendario y días creados');
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});