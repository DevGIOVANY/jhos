import Link from "next/link";
import { Archive, Database, Download, ShieldCheck } from "lucide-react";

import { FadeIn } from "@/components/ui/fade-in";
import { fetchAdminCalendarBundle } from "@/lib/data/admin";
import { formatDateTimeLong } from "@/lib/dates";

export const dynamic = "force-dynamic";

export default async function AdminBackupPage() {
  const bundle = await fetchAdminCalendarBundle();

  return (
    <div className="space-y-6">
      <FadeIn>
        <div>
          <p className="eyebrow">Respaldo</p>
          <h1 className="mt-2 text-3xl text-white sm:text-4xl">Copia de seguridad</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-lavender/55">
            Descarga un JSON con el calendario, los 24 días y todos sus bloques de contenido. Sirve
            como respaldo legible y como base para una restauración manual.
          </p>
        </div>
      </FadeIn>

      <FadeIn delay={0.05}>
        <section className="glass rounded-2xl p-6">
          <div className="flex items-start gap-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-lavender/25 bg-gradient-to-br from-purple/35 to-deep/60 text-lilac">
              <Archive className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-semibold text-white">Exportar contenido</h2>
              <p className="mt-1 text-sm leading-relaxed text-lavender/55">
                {bundle
                  ? `${bundle.days.length} días · ${bundle.calendar.title}`
                  : "No hay calendario para exportar."}
              </p>
              <a
                href="/api/admin/backup"
                download
                className="btn btn-primary mt-5 text-[10px]"
              >
                <Download className="size-3.5" aria-hidden="true" /> Descargar JSON
              </a>
              <p className="mt-3 text-[10px] text-lavender/35">
                Generado el {formatDateTimeLong(new Date())}. Los archivos de la biblioteca no se
                incluyen: viven en Supabase Storage y deben respaldarse desde el panel de Supabase.
              </p>
            </div>
          </div>
        </section>
      </FadeIn>

      <FadeIn delay={0.1}>
        <section className="glass-soft rounded-2xl p-6">
          <div className="flex items-center gap-2 text-gold">
            <ShieldCheck className="size-4" aria-hidden="true" />
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em]">
              Buenas prácticas
            </h2>
          </div>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-lavender/60">
            <li className="flex gap-2.5">
              <Database className="mt-0.5 size-4 shrink-0 text-lavender/40" aria-hidden="true" />
              Descarga este JSON antes de cambios grandes y guarda una copia fuera del proyecto.
            </li>
            <li className="flex gap-2.5">
              <Database className="mt-0.5 size-4 shrink-0 text-lavender/40" aria-hidden="true" />
              En Supabase, programa copias automáticas de la base de datos desde el panel del
              proyecto.
            </li>
            <li className="flex gap-2.5">
              <Database className="mt-0.5 size-4 shrink-0 text-lavender/40" aria-hidden="true" />
              Los archivos del bucket privado se respaldan aparte; el JSON solo guarda sus
              referencias.
            </li>
          </ul>
          <Link href="/admin" className="btn btn-ghost mt-5 text-[10px]">
            Volver al resumen
          </Link>
        </section>
      </FadeIn>
    </div>
  );
}
