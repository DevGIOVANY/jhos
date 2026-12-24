import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, LockKeyhole, Sparkles } from "lucide-react";

import { ContentBlocks } from "@/components/day/content-blocks";
import { Countdown } from "@/components/site/countdown";
import { GiftReveal } from "@/components/site/gift-reveal";
import { BackgroundAudioSuppressor } from "@/components/site/music-player";
import { FadeIn } from "@/components/ui/fade-in";
import { SetupNotice } from "@/components/site/setup-notice";
import { getPublicDay } from "@/lib/data/public";
import { hasAudioContent } from "@/lib/day-audio";
import { isServiceRoleConfigured } from "@/lib/env";
import { formatDateLong } from "@/lib/dates";

export const dynamic = "force-dynamic";

type DayPageProps = {
  params: Promise<{ day: string }>;
};

function parseDayNumber(raw: string): number | null {
  if (!/^\d{1,2}$/.test(raw)) return null;
  const value = Number(raw);
  return Number.isInteger(value) && value >= 1 && value <= 24 ? value : null;
}

export async function generateMetadata({ params }: DayPageProps): Promise<Metadata> {
  const { day } = await params;
  const dayNumber = parseDayNumber(day);
  return {
    title: dayNumber ? `Día ${dayNumber}` : "Día",
    description: "Una sorpresa más de tu calendario de Adviento.",
    robots: { index: false, follow: false },
  };
}

export default async function DayPage({ params }: DayPageProps) {
  if (!isServiceRoleConfigured()) {
    return <SetupNotice />;
  }

  const { day } = await params;
  const dayNumber = parseDayNumber(day);
  if (!dayNumber) notFound();

  const data = await getPublicDay(dayNumber);
  if (!data) notFound();

  const prev = dayNumber > 1 ? dayNumber - 1 : null;
  const next = dayNumber < 24 ? dayNumber + 1 : null;

  if (data.state === "locked") {
    return (
      <div className="relative mx-auto w-full max-w-3xl px-5 pb-20 pt-4 sm:px-8 sm:pt-8">
        <FadeIn>
          <Link
            href="/calendario"
            className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-lavender/45 transition hover:text-lavender"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" /> Volver al calendario
          </Link>
        </FadeIn>

        <FadeIn delay={0.08}>
          <div className="glass relative mt-10 overflow-hidden rounded-[2rem] p-8 text-center sm:p-12">
            <div
              className="pointer-events-none absolute left-1/2 top-0 h-64 w-64 -translate-x-1/2 rounded-full bg-purple/25 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative mx-auto grid size-16 place-items-center rounded-full border border-lavender/25 bg-white/[0.04]">
              <LockKeyhole className="size-6 text-lavender/70" aria-hidden="true" />
            </div>
            <p className="eyebrow relative mt-6">
              <CalendarDays className="mr-1 inline size-3" aria-hidden="true" /> Día{" "}
              {String(dayNumber).padStart(2, "0")}
            </p>
            <h1 className="relative mt-3 text-3xl leading-tight text-white sm:text-4xl">
              Todavía está{" "}
              <span className="display italic purple-text">guardado</span>
            </h1>
            <p className="relative mx-auto mt-4 max-w-md text-sm leading-relaxed text-lavender/65">
              Esta ventana se abrirá el {formatDateLong(data.day.unlockAt)}. Hasta entonces, el
              contenido permanece bajo llave: ni siquiera el código de la página lo revela.
            </p>

            <div className="relative mt-7 flex flex-col items-center gap-4">
              <Countdown target={data.day.unlockAt} refreshOnComplete />
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-lavender/40">
                Hora de Lima, Perú
              </p>
            </div>

            {data.nextUnlockAt && data.nextUnlockAt !== data.day.unlockAt && (
              <p className="relative mt-6 text-xs text-lavender/45">
                La siguiente sorpresa se abre el {formatDateLong(data.nextUnlockAt)}.
              </p>
            )}
          </div>
        </FadeIn>

        <div className="mt-8 flex items-center justify-between">
          {prev ? (
            <Link href={`/dia/${prev}`} className="btn btn-ghost text-[10px]">
              <ArrowLeft className="size-3.5" aria-hidden="true" /> Día {prev}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={`/dia/${next}`} className="btn btn-ghost text-[10px]">
              Día {next} <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          ) : (
            <span />
          )}
        </div>
      </div>
    );
  }

  const { day: publicDay, contents } = data;
  const suppressBackgroundAudio = hasAudioContent(contents);

  return (
    <div className="relative mx-auto w-full max-w-3xl px-5 pb-20 pt-4 sm:px-8 sm:pt-8">
      {suppressBackgroundAudio && <BackgroundAudioSuppressor active />}
      <FadeIn>
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/calendario"
            className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-lavender/45 transition hover:text-lavender"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" /> Calendario
          </Link>
          <span className="chip border-gold/25 text-gold/85">
            <Sparkles className="size-3" aria-hidden="true" /> Día{" "}
            {String(publicDay.dayNumber).padStart(2, "0")}
          </span>
        </div>
      </FadeIn>

      <FadeIn delay={0.06}>
        <header className="mt-8 text-center">
          <p className="eyebrow">{formatDateLong(publicDay.unlockAt)}</p>
          <h1 className="mt-3 text-4xl leading-tight text-white sm:text-5xl">
            {publicDay.title || (
              <>
                Un momento{" "}
                <span className="display italic gold-text">para ti</span>
              </>
            )}
          </h1>
          {publicDay.teaser && (
            <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-lavender/65">
              {publicDay.teaser}
            </p>
          )}
        </header>
      </FadeIn>

      <div className="hairline my-9" />

      {contents.length === 0 ? (
        <FadeIn delay={0.1}>
          <div className="glass rounded-[1.75rem] p-8 text-center">
            <Sparkles className="mx-auto size-6 text-gold/80" aria-hidden="true" />
            <p className="display mt-4 text-2xl text-white">Este día aún se está preparando</p>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-lavender/60">
              El contenido de esta ventana todavía no está publicado. Muy pronto habrá algo aquí
              para ti.
            </p>
          </div>
        </FadeIn>
      ) : (
        <GiftReveal
          dayId={publicDay.id}
          dayNumber={publicDay.dayNumber}
          alreadyOpened={data.opened}
          teaser={publicDay.teaser}
        >
          <ContentBlocks contents={contents} />
        </GiftReveal>
      )}

      <div className="hairline my-10" />

      <nav className="flex items-center justify-between gap-3" aria-label="Navegación entre días">
        {prev ? (
          <Link href={`/dia/${prev}`} className="btn btn-ghost text-[10px]">
            <ArrowLeft className="size-3.5" aria-hidden="true" /> Día {prev}
          </Link>
        ) : (
          <span />
        )}
        <Link
          href="/calendario"
          className="text-[10px] font-bold uppercase tracking-[0.2em] text-lavender/45 transition hover:text-lavender"
        >
          Todos los días
        </Link>
        {next ? (
          <Link href={`/dia/${next}`} className="btn btn-ghost text-[10px]">
            Día {next} <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}
