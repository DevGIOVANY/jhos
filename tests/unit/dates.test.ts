import { describe, expect, it } from "vitest";

import {
  addDaysToDateOnly,
  countdownParts,
  dateOnlyInZone,
  defaultUnlockAt,
  formatDateOnlyLong,
  isUnlocked,
  resolveDayStatus,
  utcToZonedInput,
  zonedDateTimeToUtc,
} from "@/lib/dates";

describe("zonas horarias de Lima", () => {
  it("convierte la medianoche de Lima a 05:00 UTC", () => {
    expect(zonedDateTimeToUtc("2026-12-01T00:00").toISOString()).toBe(
      "2026-12-01T05:00:00.000Z",
    );
  });

  it("calcula el desbloqueo del día 1 y del día 24", () => {
    expect(defaultUnlockAt("2026-12-01", 1).toISOString()).toBe("2026-12-01T05:00:00.000Z");
    expect(defaultUnlockAt("2026-12-01", 24).toISOString()).toBe("2026-12-24T05:00:00.000Z");
  });

  it("hace round-trip entre UTC y datetime-local de Lima", () => {
    const utc = zonedDateTimeToUtc("2026-12-15T21:30");
    expect(utc.toISOString()).toBe("2026-12-16T02:30:00.000Z");
    expect(utcToZonedInput(utc.toISOString())).toBe("2026-12-15T21:30");
  });

  it("obtiene la fecha civil correcta en Lima", () => {
    // 02:00 UTC del 1 de diciembre todavía es 30 de noviembre en Lima.
    expect(dateOnlyInZone(new Date("2026-12-01T02:00:00Z"))).toBe("2026-11-30");
    expect(dateOnlyInZone(new Date("2026-12-01T06:00:00Z"))).toBe("2026-12-01");
  });

  it("suma días cruzando meses y años", () => {
    expect(addDaysToDateOnly("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDaysToDateOnly("2026-02-28", 1)).toBe("2026-03-01");
    expect(addDaysToDateOnly("2026-12-01", 23)).toBe("2026-12-24");
  });

  it("formatea una fecha sin desfase de zona", () => {
    expect(formatDateOnlyLong("2026-12-24")).toContain("24");
    expect(formatDateOnlyLong("2026-12-24")).toContain("diciembre");
  });
});

describe("estado de desbloqueo", () => {
  const unlockAt = "2026-12-10T05:00:00.000Z";

  it("bloquea antes de la fecha aunque esté publicado", () => {
    expect(
      resolveDayStatus(
        { isPublished: true, unlockAt },
        false,
        new Date("2026-12-09T23:59:00Z"),
      ),
    ).toBe("locked");
  });

  it("marca disponible justo al desbloquear", () => {
    expect(
      resolveDayStatus({ isPublished: true, unlockAt }, false, new Date(unlockAt)),
    ).toBe("available");
  });

  it("marca abierto si ya fue descubierto", () => {
    expect(
      resolveDayStatus(
        { isPublished: true, unlockAt },
        true,
        new Date("2026-12-11T00:00:00Z"),
      ),
    ).toBe("opened");
  });

  it("nunca desbloquea un día no publicado", () => {
    expect(
      resolveDayStatus(
        { isPublished: false, unlockAt: "2020-01-01T00:00:00Z" },
        true,
        new Date(),
      ),
    ).toBe("locked");
  });

  it("isUnlocked compara correctamente", () => {
    expect(isUnlocked("2026-12-10T05:00:00Z", new Date("2026-12-10T04:59:59Z"))).toBe(false);
    expect(isUnlocked("2026-12-10T05:00:00Z", new Date("2026-12-10T05:00:00Z"))).toBe(true);
  });
});

describe("cuenta regresiva", () => {
  it("descompone días, horas, minutos y segundos", () => {
    const parts = countdownParts(
      "2026-12-10T05:00:00Z",
      new Date("2026-12-08T03:30:20Z"),
    );
    expect(parts.days).toBe(2);
    expect(parts.hours).toBe(1);
    expect(parts.minutes).toBe(29);
    expect(parts.seconds).toBe(40);
    expect(parts.done).toBe(false);
  });

  it("no baja de cero", () => {
    const parts = countdownParts("2026-12-10T05:00:00Z", new Date("2026-12-11T00:00:00Z"));
    expect(parts.total).toBe(0);
    expect(parts.done).toBe(true);
  });
});
