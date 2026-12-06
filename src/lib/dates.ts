export const LIMA_TIME_ZONE = "America/Lima";

export type ZonedParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
};

const partsFormatterCache = new Map<string, Intl.DateTimeFormat>();

function getFormatter(timeZone: string) {
  const cached = partsFormatterCache.get(timeZone);
  if (cached) return cached;
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  partsFormatterCache.set(timeZone, formatter);
  return formatter;
}

export function getZonedParts(date: Date, timeZone = LIMA_TIME_ZONE): ZonedParts {
  const values: Record<string, string> = {};
  for (const part of getFormatter(timeZone).formatToParts(date)) {
    if (part.type !== "literal") values[part.type] = part.value;
  }
  return {
    year: Number(values.year),
    month: Number(values.month),
    day: Number(values.day),
    hour: Number(values.hour),
    minute: Number(values.minute),
    second: Number(values.second),
  };
}

function timeZoneOffsetMs(date: Date, timeZone: string) {
  const parts = getZonedParts(date, timeZone);
  const asUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
  );
  return asUtc - date.getTime();
}

/**
 * Convierte un valor `datetime-local` interpretado en la zona indicada a UTC.
 * Para America/Lima (sin horario de verano) es equivalente a sumar 5 horas.
 */
export function zonedDateTimeToUtc(local: string, timeZone = LIMA_TIME_ZONE): Date {
  const match =
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(local.trim());
  if (!match) {
    throw new Error(`Fecha local inválida: ${local}`);
  }
  const [, year, month, day, hour, minute, second] = match;
  const desired = Date.UTC(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hour),
    Number(minute),
    second ? Number(second) : 0,
  );

  let timestamp = desired;
  // Dos iteraciones resuelven el offset incluso cerca de un cambio de horario.
  for (let index = 0; index < 2; index += 1) {
    timestamp = desired - timeZoneOffsetMs(new Date(timestamp), timeZone);
  }
  return new Date(timestamp);
}

export function utcToZonedInput(iso: string, timeZone = LIMA_TIME_ZONE): string {
  const parts = getZonedParts(new Date(iso), timeZone);
  return `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}T${String(parts.hour).padStart(2, "0")}:${String(parts.minute).padStart(2, "0")}`;
}

export function dateOnlyInZone(date: Date, timeZone = LIMA_TIME_ZONE): string {
  const parts = getZonedParts(date, timeZone);
  return `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`;
}

export function addDaysToDateOnly(dateOnly: string, days: number): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateOnly);
  if (!match) throw new Error(`Fecha inválida: ${dateOnly}`);
  const utc = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]) + days);
  const date = new Date(utc);
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

/** Medianoche de Lima para un día concreto del calendario. */
export function defaultUnlockAt(
  startDate: string,
  dayNumber: number,
  timeZone = LIMA_TIME_ZONE,
): Date {
  return zonedDateTimeToUtc(`${addDaysToDateOnly(startDate, dayNumber - 1)}T00:00`, timeZone);
}

const dayShortFormatter = new Intl.DateTimeFormat("es-PE", {
  day: "2-digit",
  month: "short",
  timeZone: LIMA_TIME_ZONE,
});

const dateLongFormatter = new Intl.DateTimeFormat("es-PE", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: LIMA_TIME_ZONE,
});

const dateTimeFormatter = new Intl.DateTimeFormat("es-PE", {
  weekday: "long",
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: LIMA_TIME_ZONE,
});

const dateOnlyLongFormatter = new Intl.DateTimeFormat("es-PE", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: LIMA_TIME_ZONE,
});

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function formatDayShort(iso: string | Date): string {
  const date = typeof iso === "string" ? new Date(iso) : iso;
  return dayShortFormatter.format(date).replace(/\.$/, "").replace(/\s+/g, " ").trim();
}

export function formatDateLong(iso: string | Date): string {
  const date = typeof iso === "string" ? new Date(iso) : iso;
  return capitalize(dateLongFormatter.format(date));
}

export function formatDateTimeLong(iso: string | Date): string {
  const date = typeof iso === "string" ? new Date(iso) : iso;
  return capitalize(dateTimeFormatter.format(date)).replace(",", " ·");
}

export function formatDateOnlyLong(dateOnly: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateOnly);
  if (!match) return dateOnly;
  return capitalize(
    dateOnlyLongFormatter.format(
      new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12)),
    ),
  );
}

export function isUnlocked(unlockAt: string | Date, now: Date = new Date()): boolean {
  const date = typeof unlockAt === "string" ? new Date(unlockAt) : unlockAt;
  return date.getTime() <= now.getTime();
}

export type DayStatus = "locked" | "available" | "opened";

export function resolveDayStatus(
  day: { isPublished: boolean; unlockAt: string | Date },
  opened: boolean,
  now: Date = new Date(),
): DayStatus {
  if (!day.isPublished || !isUnlocked(day.unlockAt, now)) return "locked";
  return opened ? "opened" : "available";
}

export type CountdownParts = {
  total: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  done: boolean;
};

export function countdownParts(target: string | Date, now: Date = new Date()): CountdownParts {
  const targetDate = typeof target === "string" ? new Date(target) : target;
  const total = Math.max(0, targetDate.getTime() - now.getTime());
  const seconds = Math.floor(total / 1000);
  return {
    total,
    days: Math.floor(seconds / 86400),
    hours: Math.floor((seconds % 86400) / 3600),
    minutes: Math.floor((seconds % 3600) / 60),
    seconds: seconds % 60,
    done: total <= 0,
  };
}

export function formatCountdown(parts: CountdownParts): string {
  if (parts.done) return "¡Ya está disponible!";
  if (parts.days > 0) {
    return `${parts.days} d ${String(parts.hours).padStart(2, "0")} h ${String(parts.minutes).padStart(2, "0")} min`;
  }
  return `${String(parts.hours).padStart(2, "0")} h ${String(parts.minutes).padStart(2, "0")} min ${String(parts.seconds).padStart(2, "0")} s`;
}
