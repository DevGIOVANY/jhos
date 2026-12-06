import { NextResponse } from "next/server";

import { getAdminContext } from "@/lib/auth";
import { uploadCompleteSchema } from "@/lib/schemas";
import { MEDIA_BUCKET, validateUploadMeta } from "@/lib/upload";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Registra en la biblioteca un archivo que ya subió el navegador.
 * Los metadatos reales se leen de Storage, no del cliente.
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

  const parsed = uploadCompleteSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos." },
      { status: 400 },
    );
  }

  const { path, fileName, altText } = parsed.data;

  const { data: info, error: infoError } = await context.supabase.storage
    .from(MEDIA_BUCKET)
    .info(path);

  if (infoError || !info) {
    return NextResponse.json(
      { error: "El archivo no llegó al almacenamiento. Inténtalo de nuevo." },
      { status: 400 },
    );
  }

  const mimeType = info.contentType ?? parsed.data.mimeType;
  const size = info.size ?? parsed.data.size;
  const validation = validateUploadMeta(mimeType, size);

  if (!validation.ok) {
    await context.supabase.storage.from(MEDIA_BUCKET).remove([path]);
    return NextResponse.json({ error: validation.message }, { status: validation.status });
  }

  const { data: asset, error: insertError } = await context.supabase
    .from("media_assets")
    .insert({
      owner_id: context.user.id,
      bucket: MEDIA_BUCKET,
      path,
      file_name: fileName,
      mime_type: mimeType,
      size_bytes: size,
      alt_text: altText || null,
    })
    .select("*")
    .single();

  if (insertError || !asset) {
    if (insertError?.code !== "23505") {
      await context.supabase.storage.from(MEDIA_BUCKET).remove([path]);
    }
    console.error("Error al registrar archivo:", insertError?.message);
    return NextResponse.json(
      { error: "El archivo subió, pero no se pudo registrar en la biblioteca." },
      { status: 500 },
    );
  }

  const { data: signed } = await context.supabase.storage
    .from(MEDIA_BUCKET)
    .createSignedUrl(path, 60 * 60 * 2);

  return NextResponse.json({
    ok: true,
    asset: { ...asset, url: signed?.signedUrl ?? null },
  });
}
