import "dotenv/config";
import { config as loadEnv } from "dotenv";
import { createClient } from "@supabase/supabase-js";

import {
  DAY_8_CONSTELLATION_CONFIG,
  DAY_8_CONSTELLATION_CONTENT_BODY,
  DAY_8_CONSTELLATION_CONTENT_TITLE,
  DAY_8_CONSTELLATION_META,
} from "../src/lib/day8-constellation";
import type { Database } from "../src/lib/database.types";

loadEnv({ path: ".env.local", override: true });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
const slug = process.env.ADVENT_CALENDAR_SLUG?.trim() || "purple-christmas";

if (!url || !serviceKey) {
  console.error("Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env.local");
  process.exit(1);
}

const supabase = createClient<Database>(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function main() {
  const { data: calendar, error: calendarError } = await supabase
    .from("advent_calendars")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();

  if (calendarError || !calendar) {
    throw new Error(`No se encontró el calendario "${slug}": ${calendarError?.message ?? "sin filas"}`);
  }

  const { data: day, error: dayError } = await supabase
    .from("advent_days")
    .select("id")
    .eq("calendar_id", calendar.id)
    .eq("day_number", DAY_8_CONSTELLATION_META.dayNumber)
    .maybeSingle();

  if (dayError || !day) {
    throw new Error(`No se encontró el día 8: ${dayError?.message ?? "sin filas"}`);
  }

  const { error: updateDayError } = await supabase
    .from("advent_days")
    .update({
      title: DAY_8_CONSTELLATION_META.title,
      teaser: DAY_8_CONSTELLATION_META.teaser,
      accent: DAY_8_CONSTELLATION_META.accent,
      is_special: DAY_8_CONSTELLATION_META.isSpecial,
      is_published: true,
    })
    .eq("id", day.id);

  if (updateDayError) {
    throw new Error(`No se pudo actualizar el día 8: ${updateDayError.message}`);
  }

  const { data: existing } = await supabase
    .from("advent_contents")
    .select("id")
    .eq("day_id", day.id)
    .eq("kind", "experience")
    .order("position", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from("advent_contents")
      .update({
        title: DAY_8_CONSTELLATION_CONTENT_TITLE,
        body: DAY_8_CONSTELLATION_CONTENT_BODY,
        config: DAY_8_CONSTELLATION_CONFIG as never,
        is_published: true,
      })
      .eq("id", existing.id);

    if (error) throw new Error(`Error actualizando contenido del día 8: ${error.message}`);
    console.log("✓ Día 8 actualizado en Supabase con «Constelación de Jhoselyn»");
    return;
  }

  const { error: insertError } = await supabase.from("advent_contents").insert({
    day_id: day.id,
    kind: "experience",
    title: DAY_8_CONSTELLATION_CONTENT_TITLE,
    body: DAY_8_CONSTELLATION_CONTENT_BODY,
    config: DAY_8_CONSTELLATION_CONFIG as never,
    position: 0,
    is_published: true,
  });

  if (insertError) throw new Error(`Error creando contenido del día 8: ${insertError.message}`);
  console.log("✓ Día 8 creado en Supabase con «Constelación de Jhoselyn»");
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
