import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Eye,
  FileText,
  Gift,
  Sparkles,
  Users,
} from "lucide-react";

import { FadeIn } from "@/components/ui/fade-in";
import { fetchAdminCalendarBundle, fetchAdminStats } from "@/lib/data/admin";
import { formatDateOnlyLong, formatDateTimeLong, formatDateLong, isUnlocked } from "@/lib/dates";

export const dynamic = "force-dynamic";

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  hint: string;
  icon: typeof Eye;
}) {
  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-lavender/45">
          {label}
        </span>
        <Icon className="size-4 text-lavender/50" aria-hidden="true" />
      </div>
      <p className="display mt-4 text-3xl leading-none text-white">{value}</p>
      <p className="mt-2 text-[11px] leading-snug text-lavender/45">{hint}</p>
    </div>
  );
}

export default async function AdminDashboardPage() {
  const bundle = await fetchAdminCalendarBundle();

  if (!bundle) {
    return (
      <div className="glass rounded-2xl p-8">
        <h1 className="text-2xl text-white">Aún no hay un calendario</h1>
        <p className="mt-2 text-sm text-lavender/60">
          Ejecuta el seed de Supabase para crear el calendario base con sus 24 días.
        </p>
        <Link href="/setup" className="btn btn-ghost mt-6">
          Ver guía de configuración
        </Link>
      </div>
    );
  }

  const { calendar, days } = bundle;
  const stats = await fetchAdminStats(calendar.id);
  const publishedDays = days.filter((day) => day.is_published);
  const nextDay = [...days]
    .filter((day) => day.is_published && !isUnlocked(day.unlock_at))
    .sort((a, b) => new Date(a.unlock_at).getTime() - new Date(b.unlock_at).getTime())[0];
  const completeness = Math.round((publishedDays.length / Math.max(days.length, 1)) * 100);

  return (
    <div className="space-y-6">
      <FadeIn>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Panel de control</p>
            <h1 className="mt-2 text-3xl text-white sm:text-4xl">
              Hola, {calendar.recipient_name ? `preparando para ${calendar.recipient_name}` : "bienvenida"}
            </h1>
            <p className="mt-2 text-sm text-lavender/55">
              {calendar.is_published
                ? "El calendario está publicado y visible para ella."
                : "El calendario está en borrador: solo tú puedes verlo."}
            </p>
          </div>
          <Link href="/admin/dias" className="btn btn-primary text-[10px]">
            <CalendarDays className="size-4" aria-hidden="true" />
            Editar los 24 días
          </Link>
        </div>
      </FadeIn>

      <FadeIn delay={0.05}>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Días publicados"
            value={`${publishedDays.length}/${days.length}`}
            hint={`${completeness}% del calendario listo`}
            icon={CheckCircle2}
          />
          <StatCard
            label="Contenido"
            value={stats.totalContents}
            hint={`${stats.publishedContents} bloques visibles`}
            icon={FileText}
          />
          <StatCard
            label="Aperturas"
            value={stats.totalViews}
            hint={`${stats.openedToday} hoy · ${stats.uniqueVisitors} visitantes`}
            icon={Eye}
          />
          <StatCard
            label="Próxima apertura"
            value={nextDay ? String(nextDay.day_number).padStart(2, "0") : "—"}
            hint={nextDay ? formatDateLong(nextDay.unlock_at) : "Todas las ventanas abiertas"}
            icon={Gift}
          />
        </div>
      </FadeIn>

      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <FadeIn delay={0.1}>
          <section className="glass rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Estado del calendario</h2>
              <span
                className={
                  calendar.is_published
                    ? "chip border-gold/30 text-gold/90"
                    : "chip border-lavender/25 text-lavender/70"
                }
              >
                {calendar.is_published ? "Publicado" : "Borrador"}
              </span>
            </div>

            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4 border-b border-white/[0.05] pb-3">
                <dt className="text-lavender/50">Título</dt>
                <dd className="text-right font-medium text-white">{calendar.title}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-white/[0.05] pb-3">
                <dt className="text-lavender/50">Para</dt>
                <dd className="text-right font-medium text-white">
                  {calendar.recipient_name || "Sin nombre"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-white/[0.05] pb-3">
                <dt className="text-lavender/50">Inicio</dt>
                <dd className="text-right font-medium text-white">
                  {formatDateOnlyLong(calendar.start_date)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-lavender/50">Zona horaria</dt>
                <dd className="text-right font-medium text-white">{calendar.timezone}</dd>
              </div>
            </dl>

            <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-purple via-lavender to-gold transition-all"
                style={{ width: `${Math.max(completeness, 2)}%` }}
              />
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <Link href="/admin/calendario" className="btn btn-ghost text-[10px]">
                Ajustes del calendario
              </Link>
              <Link href="/admin/dias" className="btn btn-ghost text-[10px]">
                Revisar días
              </Link>
            </div>
          </section>
        </FadeIn>

        <FadeIn delay={0.15}>
          <section className="glass rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Últimas aperturas</h2>
              <Users className="size-4 text-lavender/40" aria-hidden="true" />
            </div>

            {stats.recentViews.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-white/[0.08] p-5 text-center">
                <Sparkles className="mx-auto size-5 text-lavender/35" aria-hidden="true" />
                <p className="mt-2 text-xs leading-relaxed text-lavender/45">
                  Todavía no hay aperturas registradas. Aparecerán aquí en cuanto ella abra su
                  primera ventana.
                </p>
              </div>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {stats.recentViews.map((view) => (
                  <li
                    key={view.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.05] bg-white/[0.02] px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white">
                        Día {String(view.dayNumber).padStart(2, "0")}
                      </p>
                      <p className="truncate text-[10px] text-lavender/45">{view.visitor}</p>
                    </div>
                    <time
                      dateTime={view.openedAt}
                      className="shrink-0 text-[9px] uppercase tracking-[0.12em] text-lavender/40"
                    >
                      {formatDateTimeLong(view.openedAt).split(" · ")[1] ?? ""}
                    </time>
                  </li>
                ))}
              </ul>
            )}

            <Link
              href="/admin/media"
              className="mt-5 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-lavender/45 transition hover:text-lavender"
            >
              Revisar biblioteca <ArrowRight className="size-3" aria-hidden="true" />
            </Link>
          </section>
        </FadeIn>
      </div>
    </div>
  );
}
