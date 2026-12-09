import "dotenv/config";
import { config as loadEnv } from "dotenv";
import { createClient } from "@supabase/supabase-js";

import type { Database } from "../src/lib/database.types";
import {
  DAY_9_COUPON_CONFIG,
  DAY_9_COUPON_TITLE,
  DAY_9_MESSAGE,
  DAY_9_META,
} from "../src/lib/day9-coupon";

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
    .eq("day_number", DAY_9_META.dayNumber)
    .maybeSingle();

  if (dayError || !day) {
    throw new Error(`No se encontró el día 9: ${dayError?.message ?? "sin filas"}`);
  }

  const { error: updateDayError } = await supabase
    .from("advent_days")
    .update({
      title: DAY_9_META.title,
      teaser: DAY_9_META.teaser,
      accent: DAY_9_META.accent,
      is_special: DAY_9_META.isSpecial,
      is_published: true,
    })
    .eq("id", day.id);

  if (updateDayError) {
    throw new Error(`No se pudo actualizar el día 9: ${updateDayError.message}`);
  }

  const { data: existingMessage } = await supabase
    .from("advent_contents")
    .select("id")
    .eq("day_id", day.id)
    .eq("kind", "message")
    .order("position", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (existingMessage) {
    const { error } = await supabase
      .from("advent_contents")
      .update({
        title: DAY_9_MESSAGE.title,
        body: DAY_9_MESSAGE.body,
        config: DAY_9_MESSAGE.config as never,
        is_published: true,
      })
      .eq("id", existingMessage.id);

    if (error) throw new Error(`Error actualizando mensaje del día 9: ${error.message}`);
  } else {
    const { error } = await supabase.from("advent_contents").insert({
      day_id: day.id,
      kind: "message",
      title: DAY_9_MESSAGE.title,
      body: DAY_9_MESSAGE.body,
      config: DAY_9_MESSAGE.config as never,
      position: 0,
      is_published: true,
    });

    if (error) throw new Error(`Error creando mensaje del día 9: ${error.message}`);
  }

  const { data: existingCoupon } = await supabase
    .from("advent_contents")
    .select("id")
    .eq("day_id", day.id)
    .eq("kind", "experience")
    .order("position", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (existingCoupon) {
    const { error } = await supabase
      .from("advent_contents")
      .update({
        title: DAY_9_COUPON_TITLE,
        body: null,
        config: DAY_9_COUPON_CONFIG as never,
        position: 1,
        is_published: true,
      })
      .eq("id", existingCoupon.id);

    if (error) throw new Error(`Error actualizando cupón del día 9: ${error.message}`);
    console.log("✓ Día 9 actualizado en Supabase con «Un vale de verdad»");
    return;
  }

  const { error: insertCouponError } = await supabase.from("advent_contents").insert({
    day_id: day.id,
    kind: "experience",
    title: DAY_9_COUPON_TITLE,
    body: null,
    config: DAY_9_COUPON_CONFIG as never,
    position: 1,
    is_published: true,
  });

  if (insertCouponError) {
    throw new Error(`Error creando cupón del día 9: ${insertCouponError.message}`);
  }

  console.log("✓ Día 9 creado en Supabase con «Un vale de verdad»");
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
