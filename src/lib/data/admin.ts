import "server-only";

import type { AdventCalendar, AdventContent, AdventDay } from "@/lib/database.types";
import { dateOnlyInZone, zonedDateTimeToUtc } from "@/lib/dates";
import { getCalendarSlug, isServiceRoleConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseServiceClient } from "@/lib/supabase/service";
import type { AdminMedia, AdminStats } from "@/lib/types";

export type AdminCalendarBundle = {
  calendar: AdventCalendar;
  days: AdventDay[];
};

export type AdminDayBundle = {
  calendar: AdventCalendar;
  day: AdventDay;
  contents: AdventContent[];
};

export async function fetchAdminCalendar(): Promise<AdventCalendar | null> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("advent_calendars")
    .select("*")
    .eq("slug", getCalendarSlug())
    .maybeSingle();
  return data;
}

export async function fetchAdminCalendarBundle(): Promise<AdminCalendarBundle | null> {
  const calendar = await fetchAdminCalendar();
  if (!calendar) return null;

  const supabase = await createSupabaseServerClient();
  const { data: days } = await supabase
    .from("advent_days")
    .select("*")
    .eq("calendar_id", calendar.id)
    .order("day_number", { ascending: true });

  return { calendar, days: days ?? [] };
}

export async function fetchAdminDay(dayNumber: number): Promise<AdminDayBundle | null> {
  if (!Number.isInteger(dayNumber) || dayNumber < 1 || dayNumber > 24) return null;

  const calendar = await fetchAdminCalendar();
  if (!calendar) return null;

  const supabase = await createSupabaseServerClient();
  const { data: day } = await supabase
    .from("advent_days")
    .select("*")
    .eq("calendar_id", calendar.id)
    .eq("day_number", dayNumber)
    .maybeSingle();

  if (!day) return null;

  const { data: contents } = await supabase
    .from("advent_contents")
    .select("*")
    .eq("day_id", day.id)
    .order("position", { ascending: true })
    .order("created_at", { ascending: true });

  return { calendar, day, contents: contents ?? [] };
}

export async function fetchAdminStats(calendarId: string): Promise<AdminStats> {
  const supabase = await createSupabaseServerClient();

  const { data: days } = await supabase
    .from("advent_days")
    .select("id, day_number, is_published")
    .eq("calendar_id", calendarId);

  const dayRows = days ?? [];
  const dayIds = dayRows.map((day) => day.id);
  const dayNumberById = new Map(dayRows.map((day) => [day.id, day.day_number]));

  const [contentsTotal, contentsPublished, viewsTotal, recentViews] = await Promise.all([
    dayIds.length > 0
      ? supabase
          .from("advent_contents")
          .select("id", { count: "exact", head: true })
          .in("day_id", dayIds)
      : Promise.resolve({ count: 0 }),
    dayIds.length > 0
      ? supabase
          .from("advent_contents")
          .select("id", { count: "exact", head: true })
          .in("day_id", dayIds)
          .eq("is_published", true)
      : Promise.resolve({ count: 0 }),
    supabase
      .from("day_views")
      .select("id", { count: "exact", head: true })
      .eq("calendar_id", calendarId),
    supabase
      .from("day_views")
      .select("id, day_id, device_id, viewer_id, opened_at")
      .eq("calendar_id", calendarId)
      .order("opened_at", { ascending: false })
      .limit(8),
  ]);

  const { data: visitors } = await supabase
    .from("day_views")
    .select("device_id, viewer_id")
    .eq("calendar_id", calendarId)
    .limit(5000);

  const uniqueVisitors = new Set(
    (visitors ?? []).map((row) => row.viewer_id ?? row.device_id ?? "").filter(Boolean),
  ).size;

  const todayStart = zonedDateTimeToUtc(`${dateOnlyInZone(new Date())}T00:00`).toISOString();
  const { count: openedToday } = await supabase
    .from("day_views")
    .select("id", { count: "exact", head: true })
    .eq("calendar_id", calendarId)
    .gte("opened_at", todayStart);

  return {
    totalDays: dayRows.length,
    publishedDays: dayRows.filter((day) => day.is_published).length,
    totalContents: contentsTotal.count ?? 0,
    publishedContents: contentsPublished.count ?? 0,
    totalViews: viewsTotal.count ?? 0,
    uniqueVisitors,
    openedToday: openedToday ?? 0,
    recentViews: (recentViews.data ?? []).map((view) => ({
      id: view.id,
      dayNumber: dayNumberById.get(view.day_id) ?? 0,
      openedAt: view.opened_at,
      visitor: view.viewer_id
        ? "Cuenta vinculada"
        : view.device_id
          ? `Dispositivo · ${view.device_id.slice(-6)}`
          : "Visitante",
    })),
  };
}

export async function fetchMediaLibrary(): Promise<AdminMedia[]> {
  const supabase = await createSupabaseServerClient();
  const { data: assets } = await supabase
    .from("media_assets")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  if (!assets || assets.length === 0) return [];

  if (!isServiceRoleConfigured()) {
    return assets.map((asset) => ({ ...asset, url: null }));
  }

  const service = createSupabaseServiceClient();
  const grouped = new Map<string, string[]>();
  assets.forEach((asset) => {
    const paths = grouped.get(asset.bucket) ?? [];
    paths.push(asset.path);
    grouped.set(asset.bucket, paths);
  });

  const urlByPath = new Map<string, string>();
  for (const [bucket, paths] of grouped) {
    const { data: signed } = await service.storage.from(bucket).createSignedUrls(paths, 60 * 60 * 2);
    (signed ?? []).forEach((item) => {
      if (item.path && item.signedUrl) urlByPath.set(item.path, item.signedUrl);
    });
  }

  return assets.map((asset) => ({
    ...asset,
    url: urlByPath.get(asset.path) ?? null,
  }));
}
