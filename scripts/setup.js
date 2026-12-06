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

async function exec(sql, label) {
  const { error } = await supabase.from('_dummy').select().throwOnError();
  // We need to use POST to a valid endpoint - we'll use the REST API
  console.log(`  ${label}... `);
}

async function main() {
  console.log('Creando esquema en Supabase...');

  // Create calendar and 24 days
  const { data: calendar, error: calcError } = await supabase
    .from('advent_calendars')
    .insert({
      slug: 'purple-christmas',
      title: 'Purple Christmas',
      recipient_name: '',
      subtitle: 'Veinticuro días, veinticuatro razones para celebrarte.',
      welcome_message: 'Hay regalos que no caben en una caja. Este es uno de ellos.',
      finale_message: 'Gracias por existir. Feliz Navidad.',
      start_date: '2026-12-01',
      timezone: 'America/Lima',
      is_published: false,
    })
    .select()
    .single();

  if (calcError) {
    console.error('Error creando calendario:', calcError.message);
    console.error('\n⚠️  Las tablas no existen. Crea la base desde:');
    console.error('  1. Entra a tu proyecto en https://supabase.com/dashboard');
    console.error('  2. SQL Editor → Pega el contenido de:');
    console.error('     supabase/migrations/20261205000000_init.sql');
    console.error('     supabase/seed.sql');
    process.exit(1);
  }

  const calendarId = calendar.id;

  // Insert 24 days
  const year = new Date().getFullYear();
  const startOfDay = (day) => {
    const date = new Date(Date.UTC(year, 10, day));
    return new Date(date.getTime() + (5 * 60 * 60 * 1000)); // Lima time (UTC-5 at midnight)
  };

  const days = [];
  for (let i = 1; i <= 24; i++) {
    days.push({
      calendar_id: calendarId,
      day_number: i,
      unlock_at: startOfDay(i).toISOString(),
      is_special: i === 24,
      is_published: false,
    });
  }

  const { error: daysError } = await supabase.from('advent_days').insert(days);
  if (daysError) {
    console.error('Error creando días:', daysError.message);
    process.exit(1);
  }

  console.log('✓ Calendario y 24 días creados');
  console.log(`  Slug: ${calendar.slug}`);
  console.log(`  Inicio: 2026-12-01 (America/Lima)`);
  console.log('\n⏭️  Siguiente paso: crear usuario admin con:');
  console.log('  npm run admin:create -- --email tu@correo.com --password "clave"');
}

main().catch((e) => {
  console.error('Error:', e.message);
  process.exit(1);
});