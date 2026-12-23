import "dotenv/config";
import { config as loadEnv } from "dotenv";
import { createClient } from "@supabase/supabase-js";

import type { Database } from "../src/lib/database.types";
import { PRESERVED_EXISTING_DAYS, REMAINING_DAYS_SEED } from "../src/lib/remaining-days";

loadEnv({ path: ".env.local", override: true });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
const slug = process.env.ADVENT_CALENDAR_SLUG?.trim() || "purple-christmas";
const refreshGeneratedDays = process.argv.includes("--refresh");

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
    throw new Error(
      `No se encontró el calendario "${slug}": ${calendarError?.message ?? "sin filas"}`,
    );
  }

  const { data: days, error: daysError } = await supabase
    .from("advent_days")
    .select("id, day_number, title")
    .eq("calendar_id", calendar.id)
    .order("day_number");

  if (daysError || !days) {
    throw new Error(`No se pudieron leer los días: ${daysError?.message ?? "sin filas"}`);
  }

  const dayByNumber = new Map(days.map((day) => [day.day_number, day]));

  let seededCount = 0;
  let skippedCount = 0;

  for (const seed of REMAINING_DAYS_SEED) {
    if (PRESERVED_EXISTING_DAYS.has(seed.dayNumber)) {
      console.log(`↷ Día ${seed.dayNumber} está en la lista protegida; intacto.`);
      skippedCount += 1;
      continue;
    }

    const day = dayByNumber.get(seed.dayNumber);
    if (!day) {
      console.warn(`⚠ No existe fila para el día ${seed.dayNumber}`);
      continue;
    }

    const { data: existingContents, error: contentCheckError } = await supabase
      .from("advent_contents")
      .select("id")
      .eq("day_id", day.id);

    if (contentCheckError) {
      throw new Error(
        `Error verificando contenido del día ${seed.dayNumber}: ${contentCheckError.message}`,
      );
    }

    if (existingContents && existingContents.length > 0 && !refreshGeneratedDays) {
      console.log(`↷ Día ${seed.dayNumber} ya tiene contenido cargado; intacto.`);
      skippedCount += 1;
      continue;
    }

    if (existingContents && existingContents.length > 0 && refreshGeneratedDays) {
      const { error: deleteError } = await supabase
        .from("advent_contents")
        .delete()
        .eq("day_id", day.id);

      if (deleteError) {
        throw new Error(`Error reemplazando día ${seed.dayNumber}: ${deleteError.message}`);
      }
    }

    const { error: updateDayError } = await supabase
      .from("advent_days")
      .update({
        title: seed.title,
        teaser: seed.teaser,
        accent: seed.accent,
        is_special: seed.isSpecial,
        is_published: true,
      })
      .eq("id", day.id);

    if (updateDayError) {
      throw new Error(`Error actualizando día ${seed.dayNumber}: ${updateDayError.message}`);
    }

    const rows = seed.contents.map((block, index) => ({
      day_id: day.id,
      kind: block.kind,
      title: block.title,
      body: block.body,
      config: block.config as never,
      position: index,
      is_published: true,
    }));

    const { error: insertError } = await supabase.from("advent_contents").insert(rows);
    if (insertError) {
      throw new Error(`Error insertando bloques del día ${seed.dayNumber}: ${insertError.message}`);
    }

    console.log(`✓ Día ${seed.dayNumber} («${seed.title}») actualizado con ${rows.length} bloque(s).`);
    seededCount += 1;
  }

  // Asegurar que el Día 24 quede vacío por ahora
  const day24 = dayByNumber.get(24);
  if (day24) {
    const { error: clearContentsError } = await supabase
      .from("advent_contents")
      .delete()
      .eq("day_id", day24.id);

    if (clearContentsError) {
      throw new Error(`Error vaciando contenidos del día 24: ${clearContentsError.message}`);
    }

    const { error: resetDay24Error } = await supabase
      .from("advent_days")
      .update({
        title: null,
        teaser: null,
        accent: null,
        is_special: true,
        is_published: true,
      })
      .eq("id", day24.id);

    if (resetDay24Error) {
      throw new Error(`Error reseteando día 24: ${resetDay24Error.message}`);
    }

    console.log("✓ Día 24 vaciado y dejado listo para cuando quieras completarlo.");
  }

  console.log(`\nResumen: ${seededCount} días actualizados, ${skippedCount} días omitidos/protegidos.`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
