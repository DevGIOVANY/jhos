import "server-only";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

import { isUnlocked } from "@/lib/dates";
import { isServiceRoleConfigured } from "@/lib/env";
import { createSupabaseServiceClient } from "@/lib/supabase/service";

const DEVICE_COOKIE = "pc_device";
const DEVICE_MAX_AGE = 60 * 60 * 24 * 365;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getDeviceId(): Promise<string | null> {
  const store = await cookies();
  const value = store.get(DEVICE_COOKIE)?.value;
  return value && UUID_RE.test(value) ? value : null;
}

export async function getOpenedDayIds(calendarId: string): Promise<Set<string>> {
  if (!isServiceRoleConfigured()) return new Set();

  const deviceId = await getDeviceId();
  if (!deviceId) return new Set();

  const supabase = createSupabaseServiceClient();
  const { data } = await supabase
    .from("day_views")
    .select("day_id")
    .eq("calendar_id", calendarId)
    .eq("device_id", deviceId);

  return new Set((data ?? []).map((row) => row.day_id));
}

export async function hasOpenedDay(dayId: string): Promise<boolean> {
  const deviceId = await getDeviceId();
  if (!deviceId) return false;

  const supabase = createSupabaseServiceClient();
  const { data } = await supabase
    .from("day_views")
    .select("id")
    .eq("day_id", dayId)
    .eq("device_id", deviceId)
    .maybeSingle();

  return Boolean(data);
}

export type MarkOpenedResult =
  | { ok: true; dayNumber: number }
  | { ok: false; error: "locked" | "not-found" | "unconfigured" | "error" };

/**
 * Registra una apertura. El desbloqueo se valida aquí, en el servidor,
 * contra la fecha real del día. El cliente no decide nada.
 */
export async function markDayOpened(dayId: string): Promise<MarkOpenedResult> {
  if (!UUID_RE.test(dayId)) return { ok: false, error: "not-found" };
  if (!isServiceRoleConfigured()) return { ok: false, error: "unconfigured" };

  const supabase = createSupabaseServiceClient();
  const { data: day } = await supabase
    .from("advent_days")
    .select("*")
    .eq("id", dayId)
    .maybeSingle();

  if (!day) return { ok: false, error: "not-found" };

  const { data: calendar } = await supabase
    .from("advent_calendars")
    .select("id, is_published")
    .eq("id", day.calendar_id)
    .maybeSingle();

  if (
    !calendar?.is_published ||
    !day.is_published ||
    !isUnlocked(day.unlock_at)
  ) {
    return { ok: false, error: "locked" };
  }

  const store = await cookies();
  let deviceId = store.get(DEVICE_COOKIE)?.value;
  if (!deviceId || !UUID_RE.test(deviceId)) {
    deviceId = crypto.randomUUID();
    try {
      store.set({
        name: DEVICE_COOKIE,
        value: deviceId,
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: DEVICE_MAX_AGE,
      });
    } catch {
      // Si no se puede escribir la cookie, la apertura no se persiste.
      return { ok: false, error: "error" };
    }
  }

  const { error } = await supabase.from("day_views").insert({
    calendar_id: day.calendar_id,
    day_id: day.id,
    device_id: deviceId,
  });

  if (error && error.code !== "23505") {
    console.error("No se pudo registrar la apertura:", error.message);
    return { ok: false, error: "error" };
  }

  revalidatePath("/");
  revalidatePath("/calendario");
  revalidatePath(`/dia/${day.day_number}`);
  revalidatePath("/admin");
  revalidatePath("/admin/dias");

  return { ok: true, dayNumber: day.day_number };
}
