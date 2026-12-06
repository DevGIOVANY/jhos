import { NextResponse } from "next/server";

import { getAdminContext } from "@/lib/auth";
import { uploadSignSchema } from "@/lib/schemas";
import { buildUploadPath, isUploadPath, MEDIA_BUCKET, validateUploadMeta } from "@/lib/upload";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Prepara una subida directa del navegador a Supabase Storage.
 * Así los archivos grandes no pasan por la función del servidor
 * (Vercel limita el cuerpo de las peticiones a ~4.5 MB).
 */
export async function POST(request: Request) {
  const context = await getAdminContext();
  if (!context) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Datos inválidos." }, { status: 400 });
  }

  const parsed = uploadSignSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos." },
      { status: 400 },
    );
  }

  const validation = validateUploadMeta(parsed.data.mimeType, parsed.data.size);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.message }, { status: validation.status });
  }

  const path = buildUploadPath(parsed.data.mimeType);
  const { data, error } = await context.supabase.storage
    .from(MEDIA_BUCKET)
    .createSignedUploadUrl(path);

  if (error || !data) {
    console.error("Error al preparar la subida:", error?.message);
    return NextResponse.json(
      { error: "No se pudo preparar la subida. Revisa el bucket advent-media." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, path: data.path, token: data.token });
}

/** Limpieza best-effort cuando la subida o el registro fallan en el navegador. */
export async function DELETE(request: Request) {
  const context = await getAdminContext();
  if (!context) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Datos inválidos." }, { status: 400 });
  }

  const path =
    payload && typeof payload === "object" && "path" in payload
      ? (payload as { path?: unknown }).path
      : undefined;

  if (typeof path !== "string" || !isUploadPath(path)) {
    return NextResponse.json({ error: "Ruta inválida." }, { status: 400 });
  }

  const { error } = await context.supabase.storage.from(MEDIA_BUCKET).remove([path]);
  if (error) {
    console.error("Error al limpiar archivo:", error.message);
    return NextResponse.json({ error: "No se pudo limpiar el archivo." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
