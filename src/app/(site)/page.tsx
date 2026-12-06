import Link from "next/link";
import { ArrowRight, CalendarHeart, Gift, LockKeyhole, Sparkles, Star, Music } from "lucide-react";

import { CalendarGrid } from "@/components/site/calendar-grid";
import { Countdown } from "@/components/site/countdown";
import { FadeIn } from "@/components/ui/fade-in";
import { ProgressRing } from "@/components/site/progress-ring";
import { SetupNotice } from "@/components/site/setup-notice";
import { GiftIntro } from "@/components/site/gift-intro";
import { getPublicCalendar } from "@/lib/data/public";
import { isServiceRoleConfigured } from "@/lib/env";
import { addDaysToDateOnly, formatDateOnlyLong, formatDateLong } from "@/lib/dates";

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

export default async function HomePage() {
  if (!isServiceRoleConfigured()) {
    return <SetupNotice />;
  }

  const calendar = await getPublicCalendar();

  if (!calendar) {
    return <SetupNotice />;
  }

  const availableDay = calendar.days.find((day) => day.status === "available");
  const nextDay =
    calendar.days.find((day) => day.status === "locked" && day.isPublished) ?? null;
  const unlockedDays = calendar.days.filter((day) => day.status !== "locked");
  const recent = [...unlockedDays].reverse().slice(0, 3);
  const countdownTarget = nextDay?.unlockAt ?? null;
  const lastDate = addDaysToDateOnly(
    calendar.startDate,
    Math.max(0, (calendar.days.length || 24) - 1),
  );

  return (
    <>
      <GiftIntro
        recipientName={calendar.recipientName}
        welcomeMessage={calendar.welcomeMessage}
      />

      <section className="relative mx-auto w-full max-w-6xl px-5 pb-16 pt-6 sm:px-8 sm:pb-24 sm:pt-12">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div className="relative">
            <FadeIn>
              <span className="chip border-gold/30 text-gold/90">
                <Sparkles className="size-3" aria-hidden="true" />
                {formatDateOnlyLong(calendar.startDate)} — {formatDateOnlyLong(lastDate)}
              </span>
            </FadeIn>

            <FadeIn delay={0.08}>
              <h1 className="mt-6 text-[2.7rem] leading-[0.95] tracking-tight text-white sm:text-6xl lg:text-[4.4rem]">
                24 Días
                <br />
                <span className="display italic gold-text">de BTS</span>
                <br />
                <span className="text-[0.62em] font-light text-lavender/80">
                  para {calendar.recipientName || "ti"}
                </span>
              </h1>
            </FadeIn>

            <FadeIn delay={0.16}>
              <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-lavender/70 sm:text-base">
                {calendar.subtitle ||
                  "Veinticuatro días, veinticuatro pequeñas sorpresas. Un calendario de Adviento guardado con cuidado, que se abre una noche a la vez."}
              </p>
            </FadeIn>

            <FadeIn delay={0.24}>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link href="/calendario" className="btn btn-primary">
                  <Gift className="size-4" aria-hidden="true" />
                  Abrir el calendario
                </Link>
                {availableDay ? (
                  <Link href={`/dia/${availableDay.dayNumber}`} className="btn btn-ghost">
                    <Music className="size-4" aria-hidden="true" />
                    Día {availableDay.dayNumber} disponible
                  </Link>
                ) : (
                  <Link href="/final" className="btn btn-ghost">
                    <Star className="size-4" aria-hidden="true" />
                    La sorpresa final
                  </Link>
                )}
              </div>
            </FadeIn>

            <FadeIn delay={0.32}>
              <div className="mt-10 flex flex-wrap items-center gap-5">
                <ProgressRing value={calendar.openedCount} total={calendar.totalDays || 24} />
                <div className="max-w-[15rem]">
                  <p className="text-sm font-semibold text-white/90">
                    {calendar.openedCount === 0
                      ? "Tu calendario está por comenzar"
                      : `${calendar.openedCount} de ${calendar.totalDays} días descubiertos`}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-lavender/55">
                    Tu progreso se guarda en este dispositivo. Puedes volver a cualquier día
                    abierto cuando quieras.
                  </p>
                </div>
              </div>
            </FadeIn>
          </div>

          <FadeIn delay={0.2} className="relative">
            <div className="relative mx-auto w-full max-w-md">
              <div
                className="absolute inset-6 rounded-[3rem] bg-purple/30 blur-3xl"
                aria-hidden="true"
              />
              <div className="glass relative overflow-hidden rounded-[2.25rem] p-6 sm:p-8">
                <div className="flex items-center justify-between">
                  <span className="eyebrow">Próxima sorpresa</span>
                  <span className="chip border-lavender/25">
                    <CalendarHeart className="size-3" aria-hidden="true" />{" "}
                    {calendar.startDate.slice(0, 4)}
                  </span>
                </div>

                <div className="mt-8 text-center">
                  <p className="display text-6xl leading-none gold-text sm:text-7xl">
                    {availableDay
                      ? String(availableDay.dayNumber).padStart(2, "0")
                      : nextDay
                        ? String(nextDay.dayNumber).padStart(2, "0")
                        : "24"}
                  </p>
                  <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.3em] text-lavender/50">
                    {availableDay
                      ? "Ya puedes abrirlo"
                      : nextDay
                        ? formatDateLong(nextDay.unlockAt)
                        : "El gran final"}
                  </p>
                </div>

                <div className="hairline my-7" />

                {countdownTarget ? (
                  <div className="text-center">
                    <p className="mb-3 text-[9px] font-bold uppercase tracking-[0.24em] text-lavender/45">
                      {availableDay ? "La siguiente se abre en" : "Se abre en"}
                    </p>
                    <Countdown target={countdownTarget} refreshOnComplete className="justify-center" />
                  </div>
                ) : (
                  <p className="flex items-center justify-center gap-2 text-center text-sm text-gold">
                    <Star className="size-4" aria-hidden="true" fill="currentColor" />
                    El calendario está completo
                  </p>
                )}

                <div className="hairline my-7" />

                <ul className="space-y-3 text-sm">
                  <li className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2 text-lavender/65">
                      <Sparkles className="size-3.5 text-lilac" aria-hidden="true" />
                      Días disponibles
                    </span>
                    <span className="font-semibold text-white">
                      {unlockedDays.length}/{calendar.totalDays}
                    </span>
                  </li>
                  <li className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2 text-lavender/65">
                      <LockKeyhole className="size-3.5 text-lavender/50" aria-hidden="true" />
                      Aún guardados
                    </span>
                    <span className="font-semibold text-white">
                      {calendar.days.length - unlockedDays.length}
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {recent.length > 0 && (
        <section className="relative mx-auto w-full max-w-6xl px-5 pb-16 sm:px-8">
          <FadeIn>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow">Tu recorrido</p>
                <h2 className="mt-2 text-3xl text-white sm:text-4xl">Lo que ya viviste</h2>
              </div>
              <Link
                href="/calendario"
                className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-lavender/55 transition hover:text-lavender"
              >
                Ver los 24 días <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </FadeIn>
          <div className="mt-7 grid gap-4 sm:grid-cols-3">
            {recent.map((day, index) => (
              <FadeIn key={day.id} delay={index * 0.06}>
                <Link
                  href={`/dia/${day.dayNumber}`}
                  className="glass group flex h-full flex-col justify-between rounded-2xl p-5 transition hover:-translate-y-1 hover:border-lavender/35"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-bold uppercase tracking-[0.24em] text-lavender/45">
                      Día {String(day.dayNumber).padStart(2, "0")}
                    </span>
                    <Sparkles className="size-3.5 text-gold/70" aria-hidden="true" />
                  </div>
                  <p className="display mt-6 line-clamp-2 text-xl leading-snug text-white/95">
                    {day.title || "Un recuerdo para ti"}
                  </p>
                  <p className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-lavender/50 transition group-hover:text-lavender">
                    Volver a abrir <ArrowRight className="size-3" aria-hidden="true" />
                  </p>
                </Link>
              </FadeIn>
            ))}
          </div>
        </section>
      )}

      <section className="relative mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8">
        <FadeIn>
          <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Diciembre, día a día</p>
              <h2 className="mt-2 text-3xl text-white sm:text-4xl">El calendario</h2>
            </div>
            <p className="max-w-xs text-xs leading-relaxed text-lavender/45">
              Cada ventana se abre sola a medianoche, hora de Lima. Nada se adelanta, nada se
              pierde.
            </p>
          </div>
        </FadeIn>
        <FadeIn delay={0.1}>
          <CalendarGrid days={calendar.days} />
        </FadeIn>
      </section>

      <section className="relative mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8">
        <FadeIn>
          <div className="relative overflow-hidden rounded-[2rem] border border-lavender/20 bg-gradient-to-br from-deep/70 via-purple/15 to-night/60 p-8 text-center sm:p-12">
            <div
              className="pointer-events-none absolute left-1/2 top-0 h-56 w-72 -translate-x-1/2 rounded-full bg-gold/10 blur-3xl"
              aria-hidden="true"
            />
            <p className="eyebrow relative">El último día</p>
            <h2 className="relative mx-auto mt-3 max-w-xl text-3xl leading-tight text-white sm:text-4xl">
              El último día guarda algo{" "}
              <span className="display italic gold-text">distinto</span>
            </h2>
            <p className="relative mx-auto mt-4 max-w-lg text-sm leading-relaxed text-lavender/65">
              Cuando llegue ese día, la ventana final se abrirá con la sorpresa más grande.
              Hasta entonces, puedes asomarte a su puerta.
            </p>
            <Link href="/dia/24" className="btn btn-gold relative mt-7">
              <Star className="size-4" aria-hidden="true" />
              Ver el día 24
            </Link>
          </div>
        </FadeIn>
      </section>
    </>
  );
}
