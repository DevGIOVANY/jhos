import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Star,
} from "lucide-react";

import { ActionForm } from "@/components/admin/action-form";
import { ColorField } from "@/components/admin/color-field";
import { ContentEditor, type MediaOption } from "@/components/admin/content-editor";
import {
  deleteContentAction,
  moveContentAction,
  toggleContentPublishedAction,
  updateDayAction,
} from "@/app/admin/actions";
import { FadeIn } from "@/components/ui/fade-in";
import { fetchAdminDay, fetchMediaLibrary } from "@/lib/data/admin";
import { formatDateLong, utcToZonedInput } from "@/lib/dates";
import { contentKindLabels } from "@/lib/schemas";
import type { AdventContent } from "@/lib/database.types";

export const dynamic = "force-dynamic";

type DayEditorProps = {
  params: Promise<{ day: string }>;
};

function parseDayNumber(raw: string): number | null {
  if (!/^\d{1,2}$/.test(raw)) return null;
  const value = Number(raw);
  return Number.isInteger(value) && value >= 1 && value <= 24 ? value : null;
}

function contentSummary(content: AdventContent): string {
  const config = (content.config ?? {}) as Record<string, unknown>;
  switch (content.kind) {
    case "message":
      return content.body?.slice(0, 120) || "Mensaje sin texto";
    case "image":
      return String(config.alt || "Fotografía");
    case "gallery": {
      const items = Array.isArray(config.items) ? config.items.length : 0;
      return `${items} fotografía${items === 1 ? "" : "s"} · ${String(config.layout ?? "carousel")}`;
    }
    case "video":
      return `${String(config.provider ?? "video")} · ${String(config.caption || config.url || "archivo")}`;
    case "link":
      return `${String(config.label ?? "Enlace")} · ${String(config.provider ?? "web")}`;
    case "experience":
      return `Experiencia · ${String(config.type ?? "")}`;
    case "finale":
      return String(config.headline || "Cierre del calendario");
    default:
      return "";
  }
}

export default async function AdminDayEditorPage({ params }: DayEditorProps) {
  const { day: raw } = await params;
  const dayNumber = parseDayNumber(raw);
  if (!dayNumber) notFound();

  const data = await fetchAdminDay(dayNumber);
  if (!data) notFound();

  const { calendar, day, contents } = data;
  const library = await fetchMediaLibrary();
  const mediaOptions: MediaOption[] = library.map((asset) => ({
    id: asset.id,
    fileName: asset.file_name || asset.path.split("/").pop() || asset.id.slice(0, 8),
    url: asset.url,
    mimeType: asset.mime_type,
  }));

  return (
    <div className="space-y-6">
      <FadeIn>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link
              href="/admin/dias"
              className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-lavender/45 transition hover:text-lavender"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" /> Todos los días
            </Link>
            <h1 className="mt-3 flex flex-wrap items-center gap-3 text-3xl text-white sm:text-4xl">
              Día {String(day.day_number).padStart(2, "0")}
              {day.is_special && (
                <Star className="size-5 text-gold" aria-label="Día especial" fill="currentColor" />
              )}
            </h1>
            <p className="mt-1.5 text-sm text-lavender/50">
              {formatDateLong(day.unlock_at)} · {contents.length} bloque
              {contents.length === 1 ? "" : "s"} de contenido
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/admin/dias/${day.day_number}/preview`}
              className="btn btn-ghost text-[10px]"
            >
              <Eye className="size-3.5" aria-hidden="true" /> Previsualizar
            </Link>
            <Link href={`/dia/${day.day_number}`} className="btn btn-ghost text-[10px]">
              Ver en el sitio
            </Link>
          </div>
        </div>
      </FadeIn>

      <FadeIn delay={0.05}>
        <section className="glass rounded-2xl p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-white">Ajustes del día</h2>
          <p className="mt-1 text-[11px] text-lavender/40">
            El desbloqueo se guarda en UTC, pero aquí se edita en hora de {calendar.timezone}.
          </p>
          <ActionForm
            action={updateDayAction}
            submitLabel="Guardar día"
            className="mt-5"
            hideMessage={false}
          >
            <input type="hidden" name="dayId" value={day.id} />
            <input type="hidden" name="dayNumber" value={day.day_number} />
            <div className="grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="label">Título</span>
                  <input
                    name="title"
                    className="input"
                    defaultValue={day.title ?? ""}
                    maxLength={140}
                    placeholder="Una noche para recordar"
                  />
                </label>
                <label className="block">
                  <span className="label">Color de acento</span>
                  <ColorField name="accent" defaultValue={day.accent ?? ""} />
                </label>
              </div>

              <label className="block">
                <span className="label">Texto de anticipación</span>
                <input
                  name="teaser"
                  className="input"
                  defaultValue={day.teaser ?? ""}
                  maxLength={300}
                  placeholder="Una pequeña pista de lo que encontrarás"
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="label">Se abre el</span>
                  <input
                    type="datetime-local"
                    name="unlockAtLocal"
                    className="input"
                    defaultValue={utcToZonedInput(day.unlock_at, calendar.timezone)}
                    required
                  />
                </label>
                <div className="flex flex-col justify-end gap-2.5 pb-1">
                  <label className="flex cursor-pointer items-center gap-2.5 text-xs text-lavender/70">
                    <input
                      type="checkbox"
                      name="isSpecial"
                      defaultChecked={day.is_special}
                      className="size-4 accent-[#e8c878]"
                    />
                    Marcar como día especial
                  </label>
                  <label className="flex cursor-pointer items-center gap-2.5 text-xs text-lavender/70">
                    <input
                      type="checkbox"
                      name="isPublished"
                      defaultChecked={day.is_published}
                      className="size-4 accent-[#a45fe0]"
                    />
                    Día publicado
                  </label>
                </div>
              </div>
            </div>
          </ActionForm>
        </section>
      </FadeIn>

      <FadeIn delay={0.1}>
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Contenido del día</h2>
            <span className="chip border-lavender/20 text-lavender/55">
              {contents.length} bloque{contents.length === 1 ? "" : "s"}
            </span>
          </div>

          {contents.length === 0 && (
            <div className="rounded-2xl border border-dashed border-white/[0.09] p-7 text-center">
              <Plus className="mx-auto size-5 text-lavender/35" aria-hidden="true" />
              <p className="mt-2 text-sm text-lavender/55">
                Este día todavía no tiene contenido. Añade el primero abajo.
              </p>
            </div>
          )}

          {contents.map((content) => (
            <article key={content.id} className="glass rounded-2xl p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="chip border-lavender/20 text-lavender/65">
                      {contentKindLabels[content.kind]}
                    </span>
                    <span
                      className={
                        content.is_published
                          ? "inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.14em] text-gold/75"
                          : "inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.14em] text-lavender/40"
                      }
                    >
                      {content.is_published ? (
                        <Eye className="size-3" aria-hidden="true" />
                      ) : (
                        <EyeOff className="size-3" aria-hidden="true" />
                      )}
                      {content.is_published ? "Visible" : "Oculto"}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm text-white">
                    {content.title || contentSummary(content)}
                  </p>
                  {content.title && (
                    <p className="mt-1 line-clamp-1 text-[11px] text-lavender/40">
                      {contentSummary(content)}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <ActionForm
                    action={moveContentAction}
                    submitLabel=""
                    submitIcon={<ArrowUp className="size-3.5" aria-hidden="true" />}
                    pendingLabel=""
                    variant="ghost"
                    hideMessage
                    buttonClassName="size-9 rounded-full px-0 py-0"
                    submitAriaLabel="Subir contenido"
                  >
                    <input type="hidden" name="contentId" value={content.id} />
                    <input type="hidden" name="direction" value="up" />
                  </ActionForm>
                  <ActionForm
                    action={moveContentAction}
                    submitLabel=""
                    submitIcon={<ArrowDown className="size-3.5" aria-hidden="true" />}
                    pendingLabel=""
                    variant="ghost"
                    hideMessage
                    buttonClassName="size-9 rounded-full px-0 py-0"
                    submitAriaLabel="Bajar contenido"
                  >
                    <input type="hidden" name="contentId" value={content.id} />
                    <input type="hidden" name="direction" value="down" />
                  </ActionForm>
                  <ActionForm
                    action={toggleContentPublishedAction}
                    submitLabel={content.is_published ? "Ocultar" : "Mostrar"}
                    pendingLabel="…"
                    variant="ghost"
                    hideMessage
                  >
                    <input type="hidden" name="contentId" value={content.id} />
                    <input type="hidden" name="publish" value={String(!content.is_published)} />
                  </ActionForm>
                  <ActionForm
                    action={deleteContentAction}
                    submitLabel="Eliminar"
                    pendingLabel="…"
                    variant="danger"
                    hideMessage
                    confirmMessage="¿Eliminar este bloque de contenido? Esta acción no se puede deshacer."
                  >
                    <input type="hidden" name="contentId" value={content.id} />
                  </ActionForm>
                </div>
              </div>

              <details className="group mt-3 border-t border-white/[0.06] pt-3">
                <summary className="flex cursor-pointer list-none items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-lavender/45 transition hover:text-lavender">
                  <Pencil className="size-3" aria-hidden="true" />
                  Editar este bloque
                  <ArrowDown className="size-3 transition group-open:rotate-180" aria-hidden="true" />
                </summary>
                <div className="mt-4">
                  <ContentEditor
                    dayId={day.id}
                    dayNumber={day.day_number}
                    content={content}
                    mediaOptions={mediaOptions}
                  />
                </div>
              </details>
            </article>
          ))}
        </section>
      </FadeIn>

      <FadeIn delay={0.15}>
        <ContentEditor dayId={day.id} dayNumber={day.day_number} mediaOptions={mediaOptions} />
      </FadeIn>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
        <Link
          href={`/admin/dias/${Math.max(1, day.day_number - 1)}`}
          className="btn btn-ghost text-[10px]"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" /> Día anterior
        </Link>
        <Link href="/admin/media" className="text-[10px] font-bold uppercase tracking-[0.18em] text-lavender/45 transition hover:text-lavender">
          Subir archivos
        </Link>
        <Link
          href={`/admin/dias/${Math.min(24, day.day_number + 1)}`}
          className="btn btn-ghost text-[10px]"
        >
          Día siguiente <ArrowUp className="size-3.5 rotate-90" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
