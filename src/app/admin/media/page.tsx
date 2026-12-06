import Image from "next/image";
import { FileAudio, FileVideo, ImageOff } from "lucide-react";

import { ActionForm } from "@/components/admin/action-form";
import { CopyButton } from "@/components/admin/copy-button";
import { MediaUploader } from "@/components/admin/media-uploader";
import { FadeIn } from "@/components/ui/fade-in";
import { deleteMediaAction } from "@/app/admin/actions";
import { fetchMediaLibrary } from "@/lib/data/admin";
import { formatDateTimeLong } from "@/lib/dates";

export const dynamic = "force-dynamic";

function formatBytes(bytes: number | null) {
  if (!bytes) return "—";
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default async function AdminMediaPage() {
  const assets = await fetchMediaLibrary();

  return (
    <div className="space-y-6">
      <FadeIn>
        <div>
          <p className="eyebrow">Archivos</p>
          <h1 className="mt-2 text-3xl text-white sm:text-4xl">Biblioteca de medios</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-lavender/55">
            Todo lo que subas aquí queda disponible para los días. Selecciónalo desde el editor de
            contenido del día que quieras.
          </p>
        </div>
      </FadeIn>

      <FadeIn delay={0.05}>
        <MediaUploader />
      </FadeIn>

      <FadeIn delay={0.1}>
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Archivos ({assets.length})</h2>
          </div>

          {assets.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/[0.09] p-10 text-center">
              <ImageOff className="mx-auto size-6 text-lavender/35" aria-hidden="true" />
              <p className="mt-3 text-sm text-lavender/55">
                La biblioteca está vacía. Sube tu primera fotografía o video.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {assets.map((asset) => {
                const isImage = asset.mime_type?.startsWith("image/");
                const isVideo = asset.mime_type?.startsWith("video/");
                const isAudio = asset.mime_type?.startsWith("audio/");
                return (
                  <article key={asset.id} className="glass overflow-hidden rounded-2xl">
                    <div className="relative aspect-[4/3] bg-black/30">
                      {isImage && asset.url ? (
                        <Image
                          src={asset.url}
                          alt={asset.alt_text || asset.file_name || "Archivo"}
                          width={600}
                          height={450}
                          unoptimized
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="grid h-full place-items-center">
                          {isVideo ? (
                            <FileVideo className="size-8 text-lavender/35" aria-hidden="true" />
                          ) : isAudio ? (
                            <FileAudio className="size-8 text-lavender/35" aria-hidden="true" />
                          ) : (
                            <ImageOff className="size-8 text-lavender/35" aria-hidden="true" />
                          )}
                        </div>
                      )}
                    </div>

                    <div className="p-4">
                      <p className="truncate text-sm font-semibold text-white">
                        {asset.file_name || asset.path.split("/").pop()}
                      </p>
                      <p className="mt-1 text-[10px] text-lavender/40">
                        {asset.mime_type || "archivo"} · {formatBytes(asset.size_bytes)}
                      </p>
                      {asset.alt_text && (
                        <p className="mt-1.5 line-clamp-2 text-[11px] italic text-lavender/45">
                          {asset.alt_text}
                        </p>
                      )}

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <CopyButton value={asset.id} label="Copiar ID" />
                        <ActionForm
                          action={deleteMediaAction}
                          submitLabel="Eliminar"
                          pendingLabel="…"
                          variant="danger"
                          hideMessage
                          confirmMessage="¿Eliminar este archivo? Si algún día lo usa, dejará de mostrarse."
                        >
                          <input type="hidden" name="mediaId" value={asset.id} />
                        </ActionForm>
                      </div>
                      <p className="mt-2 text-[9px] text-lavender/30">
                        {formatDateTimeLong(asset.created_at)}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </FadeIn>
    </div>
  );
}
