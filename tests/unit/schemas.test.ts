import { describe, expect, it } from "vitest";

import { DAY_8_CONSTELLATION_CONFIG } from "@/lib/day8-constellation";
import { DAY_8_FLIP_CARDS_CONFIG } from "@/lib/day8-movie";
import { DAY_9_COUPON_CONFIG } from "@/lib/day9-coupon";
import { REMAINING_DAYS_SEED } from "@/lib/remaining-days";
import {
  contentFormSchema,
  dayUpdateSchema,
  loginSchema,
  parseContentConfig,
} from "@/lib/schemas";

describe("parseContentConfig", () => {
  it("acepta un mensaje con firma", () => {
    const result = parseContentConfig("message", { signature: "Con cariño" });
    expect(result.success).toBe(true);
  });

  it("exige un archivo o una URL en una imagen", () => {
    expect(parseContentConfig("image", { alt: "Foto" }).success).toBe(false);
    expect(parseContentConfig("image", { url: "https://example.com/a.jpg" }).success).toBe(true);
  });

  it("rechaza URLs que no sean http/https", () => {
    const result = parseContentConfig("image", { url: "javascript:alert(1)" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toMatch(/http/i);
    }
  });

  it("acepta un archivo de biblioteca aunque la URL llegue vacía", () => {
    const result = parseContentConfig("image", {
      assetId: "11111111-1111-4111-8111-111111111111",
      url: "",
      alt: "",
      caption: "",
    });
    expect(result.success).toBe(true);
  });

  it("acepta un video de archivo con campos opcionales vacíos", () => {
    const result = parseContentConfig("video", {
      provider: "file",
      assetId: "11111111-1111-4111-8111-111111111111",
      url: "",
      posterAssetId: "",
    });
    expect(result.success).toBe(true);
  });

  it("exige al menos una fotografía en una galería", () => {
    expect(parseContentConfig("gallery", { layout: "grid", items: [] }).success).toBe(false);
    expect(
      parseContentConfig("gallery", {
        layout: "grid",
        items: [{ url: "https://example.com/a.jpg" }],
      }).success,
    ).toBe(true);
  });

  it("valida que la respuesta correcta exista entre las opciones", () => {
    const invalid = parseContentConfig("experience", {
      type: "question",
      prompt: "¿Cuál es mi color favorito?",
      options: ["Violeta", "Dorado"],
      correctIndex: 2,
      successMessage: "¡Exacto!",
    });
    expect(invalid.success).toBe(false);

    const valid = parseContentConfig("experience", {
      type: "question",
      prompt: "¿Cuál es mi color favorito?",
      options: ["Violeta", "Dorado"],
      correctIndex: 0,
      successMessage: "¡Exacto!",
    });
    expect(valid.success).toBe(true);
  });

  it("rechaza una experiencia con un tipo desconocido", () => {
    expect(
      parseContentConfig("experience", { type: "explosion", message: "boom" }).success,
    ).toBe(false);
  });

  it("acepta una ruleta con dos premios", () => {
    expect(
      parseContentConfig("experience", { type: "roulette", prizes: ["Un abrazo", "Un café"] })
        .success,
    ).toBe(true);
  });

  it("acepta un cierre final con campos opcionales", () => {
    expect(parseContentConfig("finale", { headline: "Gracias por todo" }).success).toBe(true);
  });

  it("valida tarjetas flip simples y la experiencia completa del Día 8", () => {
    expect(
      parseContentConfig("experience", {
        type: "flip_cards",
        cards: [
          { front: "Frente 1", back: "Reverso 1" },
          { front: "Frente 2", back: "Reverso 2" },
        ],
      }).success,
    ).toBe(true);

    const day8 = parseContentConfig("experience", DAY_8_FLIP_CARDS_CONFIG);
    expect(day8.success).toBe(true);
    if (day8.success && "cards" in day8.data) {
      expect(day8.data.cards).toHaveLength(4);
      expect(day8.data.finale?.headline).toBeTruthy();
    }

    const constellation = parseContentConfig("experience", DAY_8_CONSTELLATION_CONFIG);
    expect(constellation.success).toBe(true);
    if (constellation.success && "stars" in constellation.data) {
      expect(constellation.data.stars).toHaveLength(5);
      expect(constellation.data.finale.headline).toBeTruthy();
    }
  });

  it("valida cupones simples y el cupón interactivo del Día 9 con WhatsApp", () => {
    expect(
      parseContentConfig("experience", {
        type: "coupon",
        title: "Vale simple",
        description: "Válido por un café juntos",
      }).success,
    ).toBe(true);

    const day9 = parseContentConfig("experience", DAY_9_COUPON_CONFIG);
    expect(day9.success).toBe(true);
    if (day9.success && "type" in day9.data && day9.data.type === "coupon") {
      expect(day9.data.options).toHaveLength(4);
      expect(day9.data.whatsappPhone).toBe("51956261852");
      expect(day9.data.autoRedirect).toBe(true);
    }

    const normalizedPhone = parseContentConfig("experience", {
      type: "coupon",
      title: "Vale con celular local",
      description: "Normaliza número peruano",
      whatsappPhone: "956 261 852",
    });
    expect(normalizedPhone.success).toBe(true);
    if (
      normalizedPhone.success &&
      "type" in normalizedPhone.data &&
      normalizedPhone.data.type === "coupon"
    ) {
      expect(normalizedPhone.data.whatsappPhone).toBe("51956261852");
    }
  });

  it("valida todos los bloques de los 14 días pendientes sin tocar los días ya cargados ni el 24", () => {
    const dayNumbers = REMAINING_DAYS_SEED.map((day) => day.dayNumber);
    expect(dayNumbers).toEqual([3, 4, 11, 12, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23]);

    for (const day of REMAINING_DAYS_SEED) {
      expect(day.contents.length).toBeGreaterThan(0);
      for (const block of day.contents) {
        const parsed = parseContentConfig(block.kind, block.config);
        expect(parsed.success, `Día ${day.dayNumber} (${block.kind}) inválido`).toBe(true);
      }
    }
  });
});

describe("formularios", () => {
  it("valida el login", () => {
    expect(loginSchema.safeParse({ email: "no-es-correo", password: "123456" }).success).toBe(
      false,
    );
    expect(loginSchema.safeParse({ email: "a@b.com", password: "123456" }).success).toBe(true);
  });

  it("valida el color de acento del día", () => {
    const base = {
      dayId: "11111111-1111-4111-8111-111111111111",
      dayNumber: 1,
      title: "Día uno",
      teaser: "",
      unlockAtLocal: "2026-12-01T00:00",
      isSpecial: false,
      isPublished: true,
    };
    expect(dayUpdateSchema.safeParse({ ...base, accent: "#c8a2e8" }).success).toBe(true);
    expect(dayUpdateSchema.safeParse({ ...base, accent: "violeta" }).success).toBe(false);
  });

  it("valida el formulario de contenido", () => {
    const result = contentFormSchema.safeParse({
      dayId: "11111111-1111-4111-8111-111111111111",
      dayNumber: 3,
      kind: "message",
      title: "",
      body: "Hola",
      configJson: "{}",
      isPublished: true,
    });
    expect(result.success).toBe(true);
  });
});
