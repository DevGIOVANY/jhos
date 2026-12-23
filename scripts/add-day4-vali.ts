import "dotenv/config";
import { config as loadEnv } from "dotenv";
import { createClient } from "@supabase/supabase-js";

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

const DAY_NUMBER = 4;
const VALI_TITLE = "Vali (Vali Valilón) — Habla Good";
const VALI_CONFIG = {
  provider: "tiktok",
  url: "https://www.tiktok.com/player/v1/7717276063658822930",
  caption:
    "Vali (Vali Valilón), uno de tus personajes favoritos de Habla Good, para sacarte una sonrisa hoy.",
};

async function main() {
  const { data: calendar, error: calendarError } = await supabase
    .from("advent_calendars")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();

  if (calendarError || !calendar) {
    throw new Error(
      `No se encontró el calendario "${slug}": ${calendarError?.message ?? "sin filas"}`,
    );
  }

  const { data: day, error: dayError } = await supabase
    .from("advent_days")
    .select("id")
    .eq("calendar_id", calendar.id)
    .eq("day_number", DAY_NUMBER)
    .maybeSingle();

  if (dayError || !day) {
    throw new Error(`No se encontró el día ${DAY_NUMBER}: ${dayError?.message ?? "sin filas"}`);
  }

  const { data: contents, error: contentsError } = await supabase
    .from("advent_contents")
    .select("id, kind, title, position, config")
    .eq("day_id", day.id)
    .order("position", { ascending: true });

  if (contentsError) {
    throw new Error(`No se pudo leer el contenido del día ${DAY_NUMBER}: ${contentsError.message}`);
  }

  const existing = (contents ?? []).find((item) => {
    const cfg = item.config as { provider?: string } | null;
    return item.kind === "video" && cfg?.provider === "tiktok";
  });

  if (existing) {
    const { error: updateError } = await supabase
      .from("advent_contents")
      .update({
        title: VALI_TITLE,
        body: null,
        config: VALI_CONFIG as never,
        is_published: true,
      })
      .eq("id", existing.id);

    if (updateError) {
      throw new Error(`No se pudo actualizar el bloque TikTok: ${updateError.message}`);
    }
    console.log(`✓ Bloque de Vali actualizado en el día ${DAY_NUMBER}.`);
    return;
  }

  // Desplazar los bloques existentes para que Vali aparezca primero.
  const ordered = [...(contents ?? [])].sort((a, b) => b.position - a.position);
  for (const item of ordered) {
    const { error: shiftError } = await supabase
      .from("advent_contents")
      .update({ position: item.position + 1 })
      .eq("id", item.id);
    if (shiftError) {
      throw new Error(`No se pudo reordenar el bloque ${item.id}: ${shiftError.message}`);
    }
  }

  const { error: insertError } = await supabase.from("advent_contents").insert({
    day_id: day.id,
    kind: "video",
    title: VALI_TITLE,
    body: null,
    config: VALI_CONFIG as never,
    position: 0,
    is_published: true,
  });

  if (insertError) {
    throw new Error(`No se pudo insertar el bloque de Vali: ${insertError.message}`);
  }

  console.log(`✓ Bloque de Vali agregado como primer contenido del día ${DAY_NUMBER}.`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
