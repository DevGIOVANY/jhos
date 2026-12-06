import { NextResponse } from "next/server";

import { getAdminContext } from "@/lib/auth";
import { getCalendarSlug } from "@/lib/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const context = await getAdminContext();
  if (!context) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  const supabase = context.supabase;

  const { data: calendar, error: calendarError } = await supabase
    .from("advent_calendars")
    .select("*")
    .eq("slug", getCalendarSlug())
    .maybeSingle();

  if (calendarError || !calendar) {
    return NextResponse.json({ error: "No se encontró el calendario." }, { status: 404 });
  }

  const { data: days } = await supabase
    .from("advent_days")
    .select("*")
    .eq("calendar_id", calendar.id)
    .order("day_number", { ascending: true });

  const dayIds = (days ?? []).map((day) => day.id);

  const { data: contents } = dayIds.length
    ? await supabase
        .from("advent_contents")
        .select("*")
        .in("day_id", dayIds)
        .order("position", { ascending: true })
    : { data: [] };

  const { data: media } = await supabase
    .from("media_assets")
    .select("*")
    .order("created_at", { ascending: true });

  const payload = {
    exportedAt: new Date().toISOString(),
    version: 1,
    calendar,
    days: days ?? [],
    contents: contents ?? [],
    media: media ?? [],
  };

  const date = new Date().toISOString().slice(0, 10);

  return new NextResponse(JSON.stringify(payload, null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": `attachment; filename="purple-christmas-${date}.json"`,
      "cache-control": "no-store",
    },
  });
}
