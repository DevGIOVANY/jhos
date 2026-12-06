import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CalendarHeart, Sparkles, Music } from "lucide-react";

import { CalendarGrid } from "@/components/site/calendar-grid";
import { Countdown } from "@/components/site/countdown";
import { FadeIn } from "@/components/ui/fade-in";
import { ProgressRing } from "@/components/site/progress-ring";
import { SetupNotice } from "@/components/site/setup-notice";
import { getPublicCalendar } from "@/lib/data/public";
import { isServiceRoleConfigured } from "@/lib/env";
import { formatDateLong, formatDateOnlyLong } from "@/lib/dates";

export const dynamic = "force-dynamic";

// Mensajes BTS personalizados por día
const BTS_DAILY_MESSAGES: Record<number, string> = {
  1: "Bienvenido al inicio de 24 días de amor para BTS",
  2: "RM siempre nos enseña a ser mejores",
  3: "J-Hope trae luz a cada día",
  4: "Jin es la calidez del sol en primavera",
  5: "SUGA nos habla con sabiduría profunda",
  6: "J-Hope enseña a bailar con alegría",
  7: "Jungkook es la joya del grupo",
  8: "Jimin es nuestro manager del corazón",
  9: "V crea arte en cada momento",
  10: "RM y sus palabras que nos inspiran",
  11: "J-Hope con su energía contagiosa",
  12: "SUGA con sus frases profundas",
  13: "Jin celebrando su cumpleaños especial",
  14: "Jungkook y sus momentos únicos",
  15: "Jimin siempre cuida del grupo",
  16: "V con su arte y belleza natural",
  17: "RM y su liderazgo inigualable",
  18: "J-Hope y su ritmo perfecto",
  19: "SUGA con su autenticidad",
  20: "Jin iluminando nuestras vidas",
  21: "Jungkook siendo nuestro maknae",
  22: "Jimin siempre sonriendo",
  23: "V con su estilo único",
  24: "El día especial - 24 días de amor"
};

export const metadata: Metadata = {
  title: "El calendario",
  description: "Veinticuatro días de pequeñas sorpresas, uno por noche.",
};

export default async function CalendarPage() {
  if (!isServiceRoleConfigured()) {
    return <SetupNotice />;
  }

  const calendar = await getPublicCalendar();

  if (!calendar) {
    return <SetupNotice />;
  }

  const available = calendar.days.filter((day) => day.status === "available");
  const nextLocked = calendar.days.find(
    (day) => day.status === "locked" && day.isPublished,
  );

  return (
    <div className="relative mx-auto w-full max-w-6xl px-5 pb-20 pt-4 sm:px-8 sm:pt-8">
      <FadeIn>
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-lavender/45 transition hover:text-lavender"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" /> Volver al inicio
        </Link>
      </FadeIn>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
        <FadeIn delay={0.05}>
          <div>
            <p className="eyebrow">
              <CalendarHeart className="mr-1 inline size-3" aria-hidden="true" />{" "}
              {formatDateOnlyLong(calendar.startDate)}
            </p>
            <h1 className="mt-3 text-4xl leading-tight text-white sm:text-5xl">
              Veinticuatro ventanas,
              <br />
              <span className="display italic gold-text">de BTS</span>
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-lavender/65">
              {available.length > 0
                ? `Tienes ${available.length === 1 ? "una canción esperando" : `${available.length} canciones esperando`}. Las demás se abrirán solas, a su debido tiempo.`
                : "Por ahora todas las ventanas están guardadas. Vuelve a medianoche: el calendario se abre solo."}
            </p>
          </div>
        </FadeIn>

        <FadeIn delay={0.12}>
          <div className="glass flex items-center gap-5 rounded-2xl p-5">
            <ProgressRing value={calendar.openedCount} total={calendar.totalDays || 24} size={96} />
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.24em] text-lavender/45">
                Tu progreso
              </p>
              <p className="mt-1 text-sm font-semibold text-white">
                {calendar.openedCount} de {calendar.totalDays} días
              </p>
              {nextLocked && (
                <div className="mt-2">
                  <p className="text-[9px] uppercase tracking-[0.18em] text-lavender/40">
                    Siguiente · {formatDateLong(nextLocked.unlockAt)}
                  </p>
                  <Countdown target={nextLocked.unlockAt} compact refreshOnComplete className="mt-1 block" />
                </div>
              )}
            </div>
          </div>
        </FadeIn>
      </div>

      <div className="hairline my-10" />

      <FadeIn delay={0.18}>
        <CalendarGrid days={calendar.days} />
      </FadeIn>

      <FadeIn delay={0.24}>
        <div className="mt-12 flex flex-col items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-6 text-center">
          <Music className="size-5 text-gold/80" aria-hidden="true" />
          <p className="max-w-lg text-sm leading-relaxed text-lavender/60">
            Puedes volver a abrir cualquier día que ya hayas descubierto. Las canciones no se
            gastan: se disfrutan otra vez.
          </p>
          <Link href="/final" className="btn btn-ghost mt-1 text-[10px]">
            Ir a la sorpresa final
          </Link>
        </div>
      </FadeIn>
    </div>
  );
}
