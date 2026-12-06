import { Heart, Sparkles, Star } from "lucide-react";

import { RichText } from "@/components/ui/rich-text";
import type { DayContent } from "@/lib/types";

export function FinaleBlock({ content }: { content: Extract<DayContent, { kind: "finale" }> }) {
  return (
    <article className="relative overflow-hidden rounded-[2rem] border border-gold/30 bg-gradient-to-b from-gold/[0.09] via-purple/10 to-night/40 p-7 text-center shadow-gold sm:p-12">
      <div
        className="pointer-events-none absolute -left-20 -top-20 size-64 rounded-full bg-gold/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -right-16 size-64 rounded-full bg-purple/30 blur-3xl"
        aria-hidden="true"
      />
      <div className="relative mx-auto flex size-14 items-center justify-center rounded-full border border-gold/40 bg-night/40">
        <Star className="size-6 text-gold" aria-hidden="true" fill="currentColor" />
      </div>
      <p className="eyebrow relative mt-5">
        <Sparkles className="mr-1 inline size-3" aria-hidden="true" />
        Sorpresa final
      </p>
      {content.title && (
        <h3 className="display relative mx-auto mt-3 max-w-xl text-3xl leading-tight text-cream sm:text-4xl">
          {content.title}
        </h3>
      )}
      {content.headline && (
        <p className="display gold-text relative mx-auto mt-4 max-w-lg text-2xl italic sm:text-3xl">
          {content.headline}
        </p>
      )}
      {content.body && (
        <div className="relative mx-auto mt-6 max-w-xl">
          <RichText text={content.body} className="text-left sm:text-center" />
        </div>
      )}
      {content.closing && (
        <p className="relative mx-auto mt-6 max-w-lg text-sm leading-relaxed text-lilac/80">
          {content.closing}
        </p>
      )}
      {content.signature && (
        <p className="script relative mt-8 flex items-center justify-center gap-2.5 text-3xl text-gold">
          <Heart className="size-4 shrink-0" aria-hidden="true" fill="currentColor" />
          {content.signature}
        </p>
      )}
    </article>
  );
}
