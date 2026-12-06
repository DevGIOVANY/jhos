import Link from "next/link";
import { ArrowRight, CalendarDays, CheckCircle2, CircleDashed, Star } from "lucide-react";

import { ActionForm } from "@/components/admin/action-form";
import { publishAllDaysAction, toggleDayPublishedAction } from "@/app/admin/actions";
import { FadeIn } from "@/components/ui/fade-in";
import { fetchAdminCalendarBundle } from "@/lib/data/admin";
import { formatDateLong, isUnlocked } from "@/lib/dates";

export const dynamic = "force-dynamic";

export default async function AdminDaysPage() {
  const bundle = await fetchAdminCalendarBundle();

  if (!bundle) {
    return (
      <div className="glass rounded-2xl p-8">
        <h1 className="text-2xl text-white">No hay calendario todavía</h1>
        <p className="mt-2 text-sm text-lavender/60">Ejecuta el seed de Supabase para empezar.</p>
      </div>
    );
  }

  const { calendar, days } = bundle;
  const published = days.filter((day) => day.is_published).length;

  return (
    <div className="space-y-6">
      <FadeIn>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Contenido</p>
            <h1 className="mt-2 text-3xl text-white sm:text-4xl">Los 24 días</h1>
            <p className="mt-2 text-sm text-lavender/55">
              {published} de {days.length} días publicados. Puedes preparar borradores y
              publicarlos cuando estén listos.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <ActionForm
              action={publishAllDaysAction}
              submitLabel="Publicar los 24"
              pendingLabel="Publicando…"
              variant="gold"
              hideMessage
            >
              <input type="hidden" name="calendarId" value={calendar.id} />
              <input type="hidden" name="publish" value="true" />
            </ActionForm>
            <ActionForm
              action={publishAllDaysAction}
              submitLabel="Pasar todo a borrador"
              pendingLabel="Guardando…"
              variant="ghost"
              hideMessage
            >
              <input type="hidden" name="calendarId" value={calendar.id} />
              <input type="hidden" name="publish" value="false" />
            </ActionForm>
          </div>
        </div>
      </FadeIn>

      <FadeIn delay={0.05}>
        <div className="space-y-2.5">
          {days.map((day) => {
            const unlocked = isUnlocked(day.unlock_at);
            return (
              <div
                key={day.id}
                className="glass-soft flex flex-col gap-3 rounded-xl p-4 sm:flex-row sm:items-center sm:gap-4"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3.5">
                  <span
                    className={
                      day.is_published
                        ? "display grid size-11 shrink-0 place-items-center rounded-lg border border-gold/25 bg-gold/[0.07] text-xl text-white"
                        : "display grid size-11 shrink-0 place-items-center rounded-lg border border-white/[0.07] bg-white/[0.02] text-xl text-lavender/50"
                    }
                  >
                    {String(day.day_number).padStart(2, "0")}
                  </span>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-white">
                        {day.title || (
                          <span className="font-normal italic text-lavender/40">
                            Sin título todavía
                          </span>
                        )}
                      </p>
                      {day.is_special && (
                        <Star
                          className="size-3 shrink-0 text-gold"
                          aria-label="Día especial"
                          fill="currentColor"
                        />
                      )}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-lavender/45">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="size-3" aria-hidden="true" />
                        {formatDateLong(day.unlock_at)}
                      </span>
                      <span
                        className={
                          day.is_published
                            ? "inline-flex items-center gap-1 text-gold/75"
                            : "inline-flex items-center gap-1 text-lavender/40"
                        }
                      >
                        {day.is_published ? (
                          <CheckCircle2 className="size-3" aria-hidden="true" />
                        ) : (
                          <CircleDashed className="size-3" aria-hidden="true" />
                        )}
                        {day.is_published ? "Publicado" : "Borrador"}
                      </span>
                      <span className="text-lavender/30">
                        {unlocked ? "Ventana abierta" : "Aún cerrada"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <ActionForm
                    action={toggleDayPublishedAction}
                    submitLabel={day.is_published ? "Ocultar" : "Publicar"}
                    pendingLabel="…"
                    variant={day.is_published ? "ghost" : "primary"}
                    hideMessage
                  >
                    <input type="hidden" name="dayId" value={day.id} />
                    <input type="hidden" name="dayNumber" value={day.day_number} />
                    <input type="hidden" name="publish" value={String(!day.is_published)} />
                  </ActionForm>
                  <Link
                    href={`/admin/dias/${day.day_number}`}
                    className="btn btn-ghost text-[10px]"
                  >
                    Editar <ArrowRight className="size-3" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </FadeIn>
    </div>
  );
}
