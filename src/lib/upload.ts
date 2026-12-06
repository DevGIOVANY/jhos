/**
 * Reglas de subida compartidas entre el navegador y el servidor.
 * Mantener el bucket aquí evita que el cliente importe módulos `server-only`.
 */

export const MEDIA_BUCKET = "advent-media";

export type UploadKind = "image" | "video" | "audio";

const TYPE_MAP: Record<string, { extension: string; kind: UploadKind }> = {
  "image/jpeg": { extension: "jpg", kind: "image" },
  "image/png": { extension: "png", kind: "image" },
  "image/webp": { extension: "webp", kind: "image" },
  "image/avif": { extension: "avif", kind: "image" },
  "image/gif": { extension: "gif", kind: "image" },
  "video/mp4": { extension: "mp4", kind: "video" },
  "video/webm": { extension: "webm", kind: "video" },
  "video/quicktime": { extension: "mov", kind: "video" },
  "audio/mpeg": { extension: "mp3", kind: "audio" },
  "audio/mp4": { extension: "m4a", kind: "audio" },
  "audio/ogg": { extension: "ogg", kind: "audio" },
};

export const ALLOWED_UPLOAD_TYPES = Object.keys(TYPE_MAP);

export const UPLOAD_LIMITS: Record<UploadKind, number> = {
  image: 20 * 1024 * 1024,
  video: 200 * 1024 * 1024,
  audio: 40 * 1024 * 1024,
};

export const UPLOAD_ACCEPT = "image/jpeg,image/png,image/webp,image/avif,image/gif,video/mp4,video/webm,video/quicktime,audio/mpeg,audio/mp4,audio/ogg";

export function uploadKindFor(mimeType: string): UploadKind | null {
  return TYPE_MAP[mimeType]?.kind ?? null;
}

export function extensionForMime(mimeType: string): string {
  return TYPE_MAP[mimeType]?.extension ?? "bin";
}

export function uploadLimitFor(mimeType: string): number {
  const kind = uploadKindFor(mimeType);
  return kind ? UPLOAD_LIMITS[kind] : 0;
}

export type UploadValidation = { ok: true } | { ok: false; status: number; message: string };

export function validateUploadMeta(mimeType: string, size: number): UploadValidation {
  const kind = uploadKindFor(mimeType);
  if (!kind) {
    return {
      ok: false,
      status: 415,
      message: "Formato no permitido. Usa JPG, PNG, WebP, AVIF, GIF, MP4, WebM, MOV o audio.",
    };
  }

  if (!Number.isFinite(size) || size <= 0) {
    return { ok: false, status: 400, message: "El archivo está vacío." };
  }

  const limit = UPLOAD_LIMITS[kind];
  if (size > limit) {
    return {
      ok: false,
      status: 413,
      message: `El archivo supera el límite de ${Math.round(limit / (1024 * 1024))} MB.`,
    };
  }

  return { ok: true };
}

/** Rutas generadas por el servidor: año/UUID.extensión */
export function isUploadPath(path: string): boolean {
  return /^\d{4}\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|avif|gif|mp4|webm|mov|mp3|m4a|ogg)$/.test(
    path,
  );
}

export function buildUploadPath(mimeType: string): string {
  return `${new Date().getUTCFullYear()}/${crypto.randomUUID()}.${extensionForMime(mimeType)}`;
}
