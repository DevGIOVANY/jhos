"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import type { ActionState } from "@/lib/action-state";
import { requireAdmin } from "@/lib/auth";
import {
  calendarUpdateSchema,
  contentFormSchema,
  dayUpdateSchema,
  formatZodError,
  loginSchema,
  parseContentConfig,
} from "@/lib/schemas";
import { defaultUnlockAt, zonedDateTimeToUtc } from "@/lib/dates";
import { getCalendarSlug } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function checked(formData: FormData, key: string): boolean {
  return formData.get(key) === "on" || formData.get(key) === "true";
}

function numberValue(formData: FormData, key: string): number {
  return Number(text(formData, key));
}

function revalidateAll(dayNumber?: number) {
  revalidatePath("/");
  revalidatePath("/calendario");
  revalidatePath("/final");
  revalidatePath("/admin");
  revalidatePath("/admin/dias");
  revalidatePath("/admin/calendario");
  revalidatePath("/admin/media");
  if (dayNumber) {
    revalidatePath(`/dia/${dayNumber}`);
    revalidatePath(`/admin/dias/${dayNumber}`);
    revalidatePath(`/admin/dias/${dayNumber}/preview`);
  }
}

export async function loginAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: text(formData, "email"),
    password: text(formData, "password"),
  });

  if (!parsed.success) {
    return { status: "error", message: formatZodError(parsed.error) };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    return { status: "error", message: "Correo o contraseña incorrectos." };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { status: "error", message: "No se pudo iniciar la sesión. Inténtalo de nuevo." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || profile.role !== "admin") {
    await supabase.auth.signOut();
    return {
      status: "error",
      message: "Esta cuenta no tiene acceso al panel de administración.",
    };
  }

  const requested = text(formData, "next");
  const destination = requested.startsWith("/admin") ? requested : "/admin";
  redirect(destination);
}

export async function logoutAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function updateCalendarAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireAdmin();

  const parsed = calendarUpdateSchema.safeParse({
    title: text(formData, "title"),
    recipientName: text(formData, "recipientName"),
    subtitle: text(formData, "subtitle"),
    welcomeMessage: text(formData, "welcomeMessage"),
    finaleMessage: text(formData, "finaleMessage"),
    startDate: text(formData, "startDate"),
    isPublished: checked(formData, "isPublished"),
    recalculateDates: checked(formData, "recalculateDates"),
  });

  if (!parsed.success) {
    return { status: "error", message: formatZodError(parsed.error) };
  }

  const { data: calendar } = await supabase
    .from("advent_calendars")
    .select("*")
    .eq("slug", getCalendarSlug())
    .maybeSingle();

  if (!calendar) {
    return { status: "error", message: "No se encontró el calendario." };
  }

  const { error } = await supabase
    .from("advent_calendars")
    .update({
      title: parsed.data.title,
      recipient_name: parsed.data.recipientName,
      subtitle: parsed.data.subtitle || null,
      welcome_message: parsed.data.welcomeMessage || null,
      finale_message: parsed.data.finaleMessage || null,
      start_date: parsed.data.startDate,
      is_published: parsed.data.isPublished,
    })
    .eq("id", calendar.id);

  if (error) {
    console.error(error.message);
    return { status: "error", message: "No se pudo guardar la configuración." };
  }

  if (parsed.data.recalculateDates) {
    const { data: days } = await supabase
      .from("advent_days")
      .select("id, day_number")
      .eq("calendar_id", calendar.id);

    await Promise.all(
      (days ?? []).map((day) =>
        supabase
          .from("advent_days")
          .update({
            unlock_at: defaultUnlockAt(
              parsed.data.startDate,
              day.day_number,
              calendar.timezone,
            ).toISOString(),
          })
          .eq("id", day.id),
      ),
    );
  }

  revalidateAll();
  return { status: "success", message: "Calendario actualizado." };
}

export async function updateDayAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireAdmin();

  const parsed = dayUpdateSchema.safeParse({
    dayId: text(formData, "dayId"),
    dayNumber: numberValue(formData, "dayNumber"),
    title: text(formData, "title"),
    teaser: text(formData, "teaser"),
    accent: text(formData, "accent"),
    unlockAtLocal: text(formData, "unlockAtLocal"),
    isSpecial: checked(formData, "isSpecial"),
    isPublished: checked(formData, "isPublished"),
  });

  if (!parsed.success) {
    return { status: "error", message: formatZodError(parsed.error) };
  }

  let unlockAt: string;
  try {
    unlockAt = zonedDateTimeToUtc(parsed.data.unlockAtLocal).toISOString();
  } catch {
    return { status: "error", message: "La fecha de desbloqueo no es válida." };
  }

  const { error } = await supabase
    .from("advent_days")
    .update({
      title: parsed.data.title || null,
      teaser: parsed.data.teaser || null,
      accent: parsed.data.accent ? parsed.data.accent : null,
      unlock_at: unlockAt,
      is_special: parsed.data.isSpecial,
      is_published: parsed.data.isPublished,
    })
    .eq("id", parsed.data.dayId);

  if (error) {
    console.error(error.message);
    return { status: "error", message: "No se pudo guardar el día." };
  }

  revalidateAll(parsed.data.dayNumber);
  return { status: "success", message: "Día actualizado." };
}

export async function toggleDayPublishedAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const dayId = text(formData, "dayId");
  const dayNumber = numberValue(formData, "dayNumber");
  const publish = checked(formData, "publish");

  const { error } = await supabase
    .from("advent_days")
    .update({ is_published: publish })
    .eq("id", dayId);

  if (error) return { status: "error", message: "No se pudo cambiar la publicación." };

  revalidateAll(dayNumber);
  return {
    status: "success",
    message: publish ? "Día publicado." : "Día despublicado.",
  };
}

export async function publishAllDaysAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const calendarId = text(formData, "calendarId");
  const publish = checked(formData, "publish");

  const { error } = await supabase
    .from("advent_days")
    .update({ is_published: publish })
    .eq("calendar_id", calendarId);

  if (error) return { status: "error", message: "No se pudieron actualizar los días." };

  revalidateAll();
  return {
    status: "success",
    message: publish ? "Los 24 días están publicados." : "Los 24 días están en borrador.",
  };
}

export async function saveContentAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireAdmin();

  const parsed = contentFormSchema.safeParse({
    contentId: text(formData, "contentId") || undefined,
    dayId: text(formData, "dayId"),
    dayNumber: numberValue(formData, "dayNumber"),
    kind: text(formData, "kind"),
    title: text(formData, "title"),
    body: text(formData, "body"),
    configJson: text(formData, "configJson"),
    isPublished: checked(formData, "isPublished"),
  });

  if (!parsed.success) {
    return { status: "error", message: formatZodError(parsed.error) };
  }

  let rawConfig: unknown;
  try {
    rawConfig = JSON.parse(parsed.data.configJson || "{}");
  } catch {
    return { status: "error", message: "La configuración JSON no es válida." };
  }

  const config = parseContentConfig(parsed.data.kind, rawConfig);
  if (!config.success) {
    return { status: "error", message: `Configuración: ${config.error}` };
  }

  if (
    (parsed.data.kind === "message" || parsed.data.kind === "finale") &&
    parsed.data.body.length === 0
  ) {
    return { status: "error", message: "Escribe el texto del mensaje." };
  }

  const { data: day } = await supabase
    .from("advent_days")
    .select("id, day_number")
    .eq("id", parsed.data.dayId)
    .maybeSingle();

  if (!day) {
    return { status: "error", message: "El día ya no existe." };
  }

  if (parsed.data.kind === "finale" && day.day_number !== 24) {
    return { status: "error", message: "La sorpresa final solo puede ir en el día 24." };
  }

  const payload = {
    day_id: parsed.data.dayId,
    kind: parsed.data.kind,
    title: parsed.data.title || null,
    body: parsed.data.body || null,
    config: config.data as never,
    is_published: parsed.data.isPublished,
  };

  if (parsed.data.contentId) {
    const { error } = await supabase
      .from("advent_contents")
      .update(payload)
      .eq("id", parsed.data.contentId);

    if (error) {
      console.error(error.message);
      return { status: "error", message: "No se pudo guardar el contenido." };
    }
  } else {
    const { data: last } = await supabase
      .from("advent_contents")
      .select("position")
      .eq("day_id", parsed.data.dayId)
      .order("position", { ascending: false })
      .limit(1)
      .maybeSingle();

    const { error } = await supabase.from("advent_contents").insert({
      ...payload,
      position: (last?.position ?? -1) + 1,
    });

    if (error) {
      console.error(error.message);
      return { status: "error", message: "No se pudo crear el contenido." };
    }
  }

  revalidateAll(day.day_number);
  return {
    status: "success",
    message: parsed.data.contentId ? "Contenido actualizado." : "Contenido añadido.",
  };
}

export async function deleteContentAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const contentId = text(formData, "contentId");

  const { data: content } = await supabase
    .from("advent_contents")
    .select("id, day_id")
    .eq("id", contentId)
    .maybeSingle();

  if (!content) return { status: "error", message: "El contenido ya no existe." };

  const { data: day } = await supabase
    .from("advent_days")
    .select("day_number")
    .eq("id", content.day_id)
    .maybeSingle();

  const { error } = await supabase.from("advent_contents").delete().eq("id", contentId);
  if (error) return { status: "error", message: "No se pudo eliminar el contenido." };

  revalidateAll(day?.day_number);
  return { status: "success", message: "Contenido eliminado." };
}

export async function moveContentAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const contentId = text(formData, "contentId");
  const direction = text(formData, "direction");

  const { data: content } = await supabase
    .from("advent_contents")
    .select("id, day_id")
    .eq("id", contentId)
    .maybeSingle();

  if (!content) return { status: "error", message: "El contenido ya no existe." };

  const { data: siblings } = await supabase
    .from("advent_contents")
    .select("id, position")
    .eq("day_id", content.day_id)
    .order("position", { ascending: true })
    .order("created_at", { ascending: true });

  const list = siblings ?? [];
  const index = list.findIndex((item) => item.id === contentId);
  const target = direction === "up" ? index - 1 : index + 1;

  if (index < 0 || target < 0 || target >= list.length) {
    return { status: "success", message: "No hay cambios." };
  }

  const reordered = [...list];
  const [moved] = reordered.splice(index, 1);
  reordered.splice(target, 0, moved);

  await Promise.all(
    reordered.map((item, position) =>
      supabase.from("advent_contents").update({ position }).eq("id", item.id),
    ),
  );

  const { data: day } = await supabase
    .from("advent_days")
    .select("day_number")
    .eq("id", content.day_id)
    .maybeSingle();

  revalidateAll(day?.day_number);
  return { status: "success", message: "Orden actualizado." };
}

export async function toggleContentPublishedAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const contentId = text(formData, "contentId");
  const publish = checked(formData, "publish");

  const { data: content } = await supabase
    .from("advent_contents")
    .select("day_id")
    .eq("id", contentId)
    .maybeSingle();

  if (!content) return { status: "error", message: "El contenido ya no existe." };

  const { error } = await supabase
    .from("advent_contents")
    .update({ is_published: publish })
    .eq("id", contentId);

  if (error) return { status: "error", message: "No se pudo actualizar la visibilidad." };

  const { data: day } = await supabase
    .from("advent_days")
    .select("day_number")
    .eq("id", content.day_id)
    .maybeSingle();

  revalidateAll(day?.day_number);
  return {
    status: "success",
    message: publish ? "Contenido publicado." : "Contenido oculto.",
  };
}

export async function deleteMediaAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const mediaId = text(formData, "mediaId");

  const { data: asset } = await supabase
    .from("media_assets")
    .select("*")
    .eq("id", mediaId)
    .maybeSingle();

  if (!asset) return { status: "error", message: "El archivo ya no existe." };

  const { data: contents } = await supabase
    .from("advent_contents")
    .select("id, config")
    .limit(5000);

  const inUse = (contents ?? []).some((row) => JSON.stringify(row.config).includes(mediaId));
  if (inUse) {
    return {
      status: "error",
      message: "Este archivo está en uso dentro de un día. Quítalo del contenido antes de eliminarlo.",
    };
  }

  const { error: storageError } = await supabase.storage.from(asset.bucket).remove([asset.path]);
  if (storageError) {
    console.error(storageError.message);
    return { status: "error", message: "No se pudo eliminar el archivo del almacenamiento." };
  }

  const { error } = await supabase.from("media_assets").delete().eq("id", mediaId);
  if (error) return { status: "error", message: "No se pudo eliminar el registro del archivo." };

  revalidatePath("/admin/media");
  return { status: "success", message: "Archivo eliminado." };
}
