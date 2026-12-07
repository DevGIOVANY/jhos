-- =============================================================================
-- DÍA 8: «Si tu vida fuera una película...»
-- =============================================================================
do $$
declare
  v_day_id uuid;
begin
  select d.id
  into v_day_id
  from public.advent_days d
  join public.advent_calendars c on c.id = d.calendar_id
  where c.slug = 'purple-christmas'
    and d.day_number = 8
  limit 1;

  if v_day_id is null then
    raise notice 'No se encontró el día 8 para el calendario purple-christmas.';
    return;
  end if;

  update public.advent_days
  set
    title = 'Si tu vida fuera una película...',
    teaser = 'Una historia llena de sueños, música, baile y momentos que merecen ser recordados.',
    accent = '#7b2cbf',
    is_special = true,
    is_published = true
  where id = v_day_id;

  if not exists (
    select 1 from public.advent_contents
    where day_id = v_day_id and kind = 'experience'
  ) then
    insert into public.advent_contents (
      day_id,
      kind,
      title,
      body,
      config,
      position,
      is_published
    ) values (
      v_day_id,
      'experience',
      'Si tu vida fuera una película...',
      'Hoy tú eres la protagonista. Descubre las cuatro escenas que hacen única tu historia.',
      '{
        "type": "flip_cards",
        "subtitle": "Hoy tú eres la protagonista. ¿Qué título tendría tu historia?",
        "hint": "Toca cada escena para descubrir lo que guarda",
        "cards": [
          {
            "badge": "Escena 01",
            "title": "💜 Tu lado ARMY",
            "front": "La música que siempre te acompaña.",
            "back": "Hay canciones que no solamente escuchamos, sino que nos abrazan cuando más las necesitamos. Que nunca te falte esa música que te devuelve la sonrisa.",
            "theme": "army"
          },
          {
            "badge": "Escena 02",
            "title": "💃 Tu lado Caporal",
            "front": "Hay pasos que nunca se olvidan.",
            "back": "Aunque hoy estés lejos de la pista, tu pasión sigue contigo. Que llegue pronto ese momento de volver a bailar, sentir la música y disfrutar cada zapateo.",
            "theme": "caporal"
          },
          {
            "badge": "Escena 03",
            "title": "🇬🇧 Tu lado Aventurero",
            "front": "Siempre hay algo nuevo por aprender.",
            "back": "Cada palabra nueva, cada esfuerzo y cada pequeño avance cuentan. Sigue aprendiendo, creciendo y descubriendo todo lo que eres capaz de lograr.",
            "theme": "adventurer"
          },
          {
            "badge": "Escena 04",
            "title": "✨ Tu lado Soñador",
            "front": "Tu historia todavía tiene muchas páginas.",
            "back": "Sueña con volver a bailar, viajar, disfrutar de tus canciones favoritas y crecer como profesional. No dejes que los días difíciles te hagan olvidar todo lo bonito que todavía te espera.",
            "theme": "dreamer"
          }
        ],
        "finale": {
          "headline": "Título de estreno: «Jhoselyn, valiente e inolvidable»",
          "message": "Ya descubriste las cuatro escenas de tu película, y lo mejor es que cada una vive en ti. Entre guardias de SERUMS, música de BTS, pasos de caporales, risas con Habla Good y ganas infinitas de seguir aprendiendo, estás construyendo una historia enorme.\n\nNo importa cuán exigente sea un capítulo: siempre te voy a desear lo mejor, y aquí hay alguien celebrando cada paso que das.",
          "signature": "Para la protagonista más especial"
        }
      }'::jsonb,
      0,
      true
    );
  end if;
end;
$$;
