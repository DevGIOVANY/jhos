-- =============================================================================
-- DÍA 9: «Un vale de verdad»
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
    and d.day_number = 9
  limit 1;

  if v_day_id is null then
    raise notice 'No se encontró el día 9 para el calendario purple-christmas.';
    return;
  end if;

  update public.advent_days
  set
    title = 'Un vale de verdad',
    teaser = 'Guárdalo para cuando regreses.',
    accent = '#e8c878',
    is_special = false,
    is_published = true
  where id = v_day_id;

  if not exists (
    select 1 from public.advent_contents
    where day_id = v_day_id and kind = 'message'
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
      'message',
      'Para cuando por fin descanses',
      E'Sé que en el SERUMS los días se van entre turnos, pacientes y kilómetros lejos de tu rutina. Por eso hoy no toca solo leer algo bonito: hoy toca darte un **vale real**, sin fecha de vencimiento y hecho exactamente a tu gusto.\n\nElige el que más te provoque, guárdalo en tu celular y cóbralo apenas regreses.',
      '{"signature": "Guardado especialmente para ti"}'::jsonb,
      0,
      true
    );
  end if;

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
      'Vale por tu descanso merecido',
      null,
      '{
        "type": "coupon",
        "title": "Vale por tu descanso merecido",
        "description": "Válido por un plan sin apuros ni horarios de guardia, pensado para celebrar todo tu esfuerzo como obstetra.",
        "recipient": "Jhoselyn",
        "options": [
          "🍽️ Salida a tu comida favorita (sin mirar el reloj y con el postre incluido).",
          "🍓 Tarde libre de antojos (tus snacks favoritos + buena charla / risas al estilo Habla Good).",
          "💜 Noche BTS + cine/película (canchita grande y playlist elegida por ti).",
          "✨ Deseo libre (tú decides el plan apenas vuelvas de tu posta)."
        ],
        "code": "JHOS-SERUMS-09",
        "expires": "Cuando regreses y estés libre",
        "note": "Sin restricciones · Incluye aplausos extra por todo lo fuerte que eres.",
        "whatsappPhone": "51956261852",
        "autoRedirect": true
      }'::jsonb,
      1,
      true
    );
  end if;
end;
$$;
