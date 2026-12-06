import { describe, expect, it } from "vitest";

import {
  buildUploadPath,
  extensionForMime,
  isUploadPath,
  uploadKindFor,
  uploadLimitFor,
  validateUploadMeta,
} from "@/lib/upload";

describe("validateUploadMeta", () => {
  it("acepta una imagen dentro del límite", () => {
    expect(validateUploadMeta("image/jpeg", 2 * 1024 * 1024)).toEqual({ ok: true });
  });

  it("acepta un video grande pero dentro del límite", () => {
    expect(validateUploadMeta("video/mp4", 150 * 1024 * 1024)).toEqual({ ok: true });
  });

  it("rechaza formatos desconocidos", () => {
    const result = validateUploadMeta("application/pdf", 1024);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.status).toBe(415);
  });

  it("rechaza una imagen que supera los 20 MB", () => {
    const result = validateUploadMeta("image/png", 21 * 1024 * 1024);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.status).toBe(413);
  });

  it("rechaza un video que supera los 200 MB", () => {
    const result = validateUploadMeta("video/mp4", 201 * 1024 * 1024);
    expect(result.ok).toBe(false);
  });

  it("rechaza un archivo vacío", () => {
    const result = validateUploadMeta("image/jpeg", 0);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.status).toBe(400);
  });
});

describe("extensiones y tipos", () => {
  it("asigna la extensión correcta por MIME", () => {
    expect(extensionForMime("image/jpeg")).toBe("jpg");
    expect(extensionForMime("video/quicktime")).toBe("mov");
    expect(extensionForMime("audio/mpeg")).toBe("mp3");
    expect(extensionForMime("application/pdf")).toBe("bin");
  });

  it("clasifica el tipo de archivo", () => {
    expect(uploadKindFor("image/webp")).toBe("image");
    expect(uploadKindFor("video/webm")).toBe("video");
    expect(uploadKindFor("audio/ogg")).toBe("audio");
    expect(uploadKindFor("text/plain")).toBeNull();
  });

  it("conoce el límite de cada tipo", () => {
    expect(uploadLimitFor("image/avif")).toBe(20 * 1024 * 1024);
    expect(uploadLimitFor("video/mp4")).toBe(200 * 1024 * 1024);
    expect(uploadLimitFor("audio/mp4")).toBe(40 * 1024 * 1024);
    expect(uploadLimitFor("application/pdf")).toBe(0);
  });
});

describe("rutas de almacenamiento", () => {
  it("genera rutas válidas con año y UUID", () => {
    const path = buildUploadPath("image/png");
    expect(path).toMatch(/^\d{4}\/[0-9a-f-]{36}\.png$/);
    expect(isUploadPath(path)).toBe(true);
  });

  it("rechaza rutas con traversal", () => {
    expect(isUploadPath("../secreto.png")).toBe(false);
    expect(isUploadPath("2026/../../secreto.png")).toBe(false);
  });

  it("rechaza extensiones no permitidas", () => {
    expect(isUploadPath("2026/11111111-1111-4111-8111-111111111111.exe")).toBe(false);
  });

  it("rechaza rutas sin año", () => {
    expect(isUploadPath("11111111-1111-4111-8111-111111111111.png")).toBe(false);
  });
});
