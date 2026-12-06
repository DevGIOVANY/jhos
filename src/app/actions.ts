"use server";

import { markDayOpened } from "@/lib/data/progress";

export async function markDayOpenedAction(dayId: string) {
  return markDayOpened(dayId);
}
