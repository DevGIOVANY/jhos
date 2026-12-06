import { CalendarClock, Globe2, Save } from "lucide-react";

import { ActionForm } from "@/components/admin/action-form";
import { FadeIn } from "@/components/ui/fade-in";
import { updateCalendarAction } from "@/app/admin/actions";
import { fetchAdminCalendar } from "@/lib/data/admin";
import { formatDateOnlyLong } from "@/lib/dates";

export const dynamic = "force-dynamic";

export default async function AdminCalendarSettingsPage() {
  const calendar = await fetchAdminCalendar();

  if (!calendar) {
    return (
      <div className="glass rounded-2xl p-8">
        <h1 className="text-2xl text-white">No hay calendario todavía</h1>
        <p className="mt-2 text-sm text-lavender/60">Ejecuta el seed de Supabase para empezar.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <FadeIn>
        <div>
          <p className="eyebrow">Configuración</p>
          <h1 className="mt-2 text-3xl text-white sm:text-4xl">El calendario</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-lavender/55">
            Estos textos aparecen en la portada y en el cierre. La fecha de inicio define cuándo se
            abre el día 1; cada día siguiente se abre a medianoche, hora de Lima.
          </p>
        </div>
      </FadeIn>

      <FadeIn delay={0.05}>
        <section className="glass rounded-2xl p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center gap-2 text-[11px] text-lavender/50">
            <span className="chip border-lavender/20">
              <Globe2 className="size-3" aria-hidden="true" /> {calendar.timezone}
            </span>
            <span className="chip border-lavender/20">
              <CalendarClock className="size-3" aria-hidden="true" /> Inicio:{" "}
              {formatDateOnlyLong(calendar.start_date)}
            </span>
            <span
              className={
                calendar.is_published
                  ? "chip border-gold/30 text-gold/90"
                  : "chip border-lavender/20 text-lavender/60"
              }
            >
              {calendar.is_published ? "Publicado" : "Borrador"}
            </span>
          </div>

          <ActionForm
            action={updateCalendarAction}
            submitLabel="Guardar configuración"
            submitIcon={<Save className="size-3.5" aria-hidden="true" />}
          >
            <div className="grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="label">Título del calendario</span>
                  <input
                    name="title"
                    className="input"
                    defaultValue={calendar.title}
                    maxLength={90}
                    required
                  />
                </label>
                <label className="block">
                  <span className="label">Nombre de ella</span>
                  <input
                    name="recipientName"
                    className="input"
                    defaultValue={calendar.recipient_name}
                    maxLength={90}
                    placeholder="Su nombre"
                  />
                </label>
              </div>

              <label className="block">
                <span className="label">Subtítulo de portada</span>
                <input
                  name="subtitle"
                  className="input"
                  defaultValue={calendar.subtitle ?? ""}
                  maxLength={240}
                  placeholder="Veinticuatro días, veinticuatro pequeñas sorpresas…"
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="label">Fecha de inicio</span>
                  <input
                    type="date"
                    name="startDate"
                    className="input"
                    defaultValue={calendar.start_date}
                    required
                  />
                  <span className="mt-1 block text-[10px] text-lavender/35">
                    El día 1 se abre a las 00:00 de esta fecha.
                  </span>
                </label>
                <div className="flex flex-col justify-end gap-2.5 pb-1">
                  <label className="flex cursor-pointer items-center gap-2.5 text-xs text-lavender/70">
                    <input
                      type="checkbox"
                      name="isPublished"
                      defaultChecked={calendar.is_published}
                      className="size-4 accent-[#a45fe0]"
                    />
                    Calendario publicado
                  </label>
                  <label className="flex cursor-pointer items-center gap-2.5 text-xs text-lavender/70">
                    <input
                      type="checkbox"
                      name="recalculateDates"
                      defaultChecked={false}
                      className="size-4 accent-[#e8c878]"
                    />
                    Recalcular fechas de los 24 días
                  </label>
                </div>
              </div>

              <label className="block">
                <span className="label">Mensaje de bienvenida</span>
                <textarea
                  name="welcomeMessage"
                  className="input min-h-32 resize-y"
                  defaultValue={calendar.welcome_message ?? ""}
                  maxLength={4000}
                  placeholder="Aparece al abrir el regalo por primera vez y en el cierre."
                />
              </label>

              <label className="block">
                <span className="label">Mensaje del cierre final</span>
                <textarea
                  name="finaleMessage"
                  className="input min-h-28 resize-y"
                  defaultValue={calendar.finale_message ?? ""}
                  maxLength={6000}
                  placeholder="El texto que acompaña la sorpresa final."
                />
              </label>

              <p className="rounded-xl border border-gold/20 bg-gold/[0.05] px-4 py-3 text-[11px] leading-relaxed text-gold/80">
                Marcar «Recalcular fechas» reescribe el desbloqueo de los 24 días a partir de la
                fecha de inicio. Úsalo solo si quieres mover todo el calendario; si has ajustado
                fechas a mano, déjalo desmarcado.
              </p>
            </div>
          </ActionForm>
        </section>
      </FadeIn>
    </div>
  );
}
