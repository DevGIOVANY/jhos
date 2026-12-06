import "server-only";

import { isUnlocked, resolveDayStatus } from "@/lib/dates";
import { getCalendarSlug, isServiceRoleConfigured } from "@/lib/env";
import { createSupabaseServiceClient } from "@/lib/supabase/service";
import type { AdventDay } from "@/lib/database.types";
import type { PublicCalendar, PublicDay, PublicDayExperience } from "@/lib/types";
import { resolveContents } from "@/lib/content";
import { getOpenedDayIds, hasOpenedDay } from "@/lib/data/progress";

function toPublicDay(
  day: AdventDay,
  opened: boolean,
  now: Date,
  calendarPublished: boolean,
): PublicDay {
  const status = resolveDayStatus(
    { isPublished: day.is_published && calendarPublished, unlockAt: day.unlock_at },
    opened,
    now,
  );
  const visible = status !== "locked";
  return {
    id: day.id,
    dayNumber: day.day_number,
    unlockAt: day.unlock_at,
    title: visible ? day.title : null,
    teaser: visible ? day.teaser : null,
    accent: visible ? day.accent : null,
    isSpecial: day.is_special,
    isPublished: day.is_published,
    status,
  };
}

export async function getPublicCalendar(): Promise<PublicCalendar | null> {
  if (!isServiceRoleConfigured()) return null;

  const supabase = createSupabaseServiceClient();
  const { data: calendar } = await supabase
    .from("advent_calendars")
    .select("*")
    .eq("slug", getCalendarSlug())
    .maybeSingle();

  if (!calendar) return null;

  const { data: dayRows } = await supabase
    .from("advent_days")
    .select("*")
    .eq("calendar_id", calendar.id)
    .order("day_number", { ascending: true });

  const opened = await getOpenedDayIds(calendar.id);
  const now = new Date();
  const days = (dayRows ?? []).map((day) =>
    toPublicDay(day, opened.has(day.id), now, calendar.is_published),
  );

  const nextUnlockAt = calendar.is_published
    ? days
        .filter((day) => day.isPublished && new Date(day.unlockAt).getTime() > now.getTime())
        .map((day) => day.unlockAt)
        .sort((a, b) => new Date(a).getTime() - new Date(b).getTime())[0] ?? null
    : null;

  return {
    id: calendar.id,
    slug: calendar.slug,
    title: calendar.title,
    recipientName: calendar.recipient_name,
    subtitle: calendar.subtitle,
    welcomeMessage: calendar.welcome_message,
    startDate: calendar.start_date,
    timezone: calendar.timezone,
    isPublished: calendar.is_published,
    days,
    openedCount: days.filter((day) => day.status === "opened").length,
    totalDays: days.length,
    nextUnlockAt,
  };
}

export async function getPublicDay(
  dayNumber: number,
  options: { preview?: boolean } = {},
): Promise<PublicDayExperience | null> {
  if (!isServiceRoleConfigured()) return null;
  if (!Number.isInteger(dayNumber) || dayNumber < 1 || dayNumber > 24) return null;

  const supabase = createSupabaseServiceClient();
  const { data: calendar } = await supabase
    .from("advent_calendars")
    .select("*")
    .eq("slug", getCalendarSlug())
    .maybeSingle();

  if (!calendar) return null;

  const { data: day } = await supabase
    .from("advent_days")
    .select("*")
    .eq("calendar_id", calendar.id)
    .eq("day_number", dayNumber)
    .maybeSingle();

  if (!day) return null;

  const now = new Date();
  const opened = await hasOpenedDay(day.id);
  const unlocked = isUnlocked(day.unlock_at, now);
  const available =
    options.preview === true ||
    (calendar.is_published && day.is_published && unlocked);

  const { data: dayRows } = await supabase
    .from("advent_days")
    .select("id, is_published, unlock_at")
    .eq("calendar_id", calendar.id)
    .order("unlock_at", { ascending: true });

  const nextUnlockAt = calendar.is_published
    ? (dayRows ?? [])
        .filter((row) => row.is_published && new Date(row.unlock_at).getTime() > now.getTime())
        .map((row) => row.unlock_at)
        .sort((a, b) => new Date(a).getTime() - new Date(b).getTime())[0] ?? null
    : null;

  if (!available) {
    return {
      state: "locked",
      day: toPublicDay(day, opened, now, calendar.is_published),
      nextUnlockAt,
      calendarTitle: calendar.title,
      recipientName: calendar.recipient_name,
    };
  }

  let query = supabase
    .from("advent_contents")
    .select("*")
    .eq("day_id", day.id)
    .order("position", { ascending: true })
    .order("created_at", { ascending: true });

  if (options.preview !== true) {
    query = query.eq("is_published", true);
  }

  const { data: contentRows } = await query;
  const contents = await resolveContents(contentRows ?? []);

  return {
    state: "unlocked",
    day: {
      ...toPublicDay(day, opened, now, calendar.is_published),
      status: unlocked ? (opened ? "opened" : "available") : "available",
    },
    contents,
    calendar: {
      title: calendar.title,
      recipientName: calendar.recipient_name,
      welcomeMessage: calendar.welcome_message,
      finaleMessage: calendar.finale_message,
      timezone: calendar.timezone,
    },
    isFinale: day.day_number === 24,
    opened,
  };
}
