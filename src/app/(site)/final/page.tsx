import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Gift, Heart, LockKeyhole, Sparkles, Star } from "lucide-react";

import { ContentBlocks } from "@/components/day/content-blocks";
import { Countdown } from "@/components/site/countdown";
import { FadeIn } from "@/components/ui/fade-in";
import { SetupNotice } from "@/components/site/setup-notice";
import { RichText } from "@/components/ui/rich-text";
import { getPublicDay } from "@/lib/data/public";
import { isServiceRoleConfigured } from "@/lib/env";
import { formatDateLong } from "@/lib/dates";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "La sorpresa final",
  description: "El cierre del calendario, guardado para el último día.",
};

export default async function FinalePage() {
  if (!isServiceRoleConfigured()) {
    return <SetupNotice />;
  }

  const data = await getPublicDay(24);

  if (!data) {
    return (
      <div className="mx-auto w-full max-w-2xl px-5 py-16 text-center sm:px-8">
        <p className="display text-3xl text-white">La sorpresa final aún no está lista</p>
        <p className="mt-3 text-sm text-lavender/60">
          Vuelve al calendario para seguir descubriendo los días.
        </p>
        <Link href="/calendario" className="btn btn-ghost mt-7">
          <ArrowLeft className="size-4" aria-hidden="true" /> Volver al calendario
        </Link>
      </div>
    );
  }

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
          <div className="glass relative mt-10 overflow-hidden rounded-[2rem] p-8 text-center sm:p-14">
            <div
              className="pointer-events-none absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 rounded-full bg-gold/10 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative mx-auto grid size-20 place-items-center rounded-full border border-gold/30 bg-night/40 shadow-gold">
              <Star className="size-8 text-gold" aria-hidden="true" fill="currentColor" />
            </div>
            <p className="eyebrow relative mt-7">
              <Sparkles className="mr-1 inline size-3" aria-hidden="true" /> Día 24
            </p>
            <h1 className="relative mt-3 text-4xl leading-tight text-white sm:text-5xl">
              La última ventana
              <br />
              <span className="display italic gold-text">guarda lo más grande</span>
            </h1>
            <p className="relative mx-auto mt-5 max-w-md text-sm leading-relaxed text-lavender/65">
              El día 24 se abrirá el {formatDateLong(data.day.unlockAt)}. Es la sorpresa que cierra
              todo el calendario, y no pienso adelantarla ni un segundo.
            </p>

            <div className="relative mt-8 flex flex-col items-center gap-3">
              <Countdown target={data.day.unlockAt} refreshOnComplete />
              <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-lavender/40">
                <LockKeyhole className="size-3" aria-hidden="true" /> Hora de Lima, Perú
              </p>
            </div>
          </div>
        </FadeIn>
      </div>
    );
  }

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

      <FadeIn delay={0.06}>
        <header className="mt-10 text-center">
          <span className="chip border-gold/35 text-gold/90">
            <Star className="size-3" aria-hidden="true" fill="currentColor" /> El gran final
          </span>
          <h1 className="mt-5 text-4xl leading-tight text-white sm:text-6xl">
            Llegamos al{" "}
            <span className="display italic gold-text">final</span>
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-lavender/65">
            {data.calendar.finaleMessage ||
              "Gracias por caminar estos veinticuatro días. Lo mejor de esta Navidad es poder compartirla contigo."}
          </p>
        </header>
      </FadeIn>

      <div className="hairline my-10" />

      {data.contents.length > 0 ? (
        <ContentBlocks contents={data.contents} />
      ) : (
        <FadeIn delay={0.1}>
          <div className="glass rounded-[1.75rem] p-8 text-center">
            <Gift className="mx-auto size-7 text-gold" aria-hidden="true" />
            <p className="display mt-4 text-2xl text-white">La sorpresa final está en camino</p>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-lavender/60">
              El día 24 ya está abierto, pero su contenido todavía se está preparando.
            </p>
          </div>
        </FadeIn>
      )}

      {data.calendar.welcomeMessage && (
        <FadeIn delay={0.15}>
          <div className="glass-soft mt-10 rounded-2xl p-6">
            <p className="eyebrow flex items-center gap-2">
              <Heart className="size-3 text-gold" aria-hidden="true" fill="currentColor" /> Una nota
              para ti
            </p>
            <RichText text={data.calendar.welcomeMessage} className="mt-3" />
          </div>
        </FadeIn>
      )}

      <div className="mt-10 text-center">
        <Link href="/calendario" className="btn btn-ghost">
          <ArrowLeft className="size-4" aria-hidden="true" /> Recorrer otra vez el calendario
        </Link>
      </div>
    </div>
  );
}
