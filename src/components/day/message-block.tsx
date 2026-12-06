import { Quote } from "lucide-react";

import { RichText } from "@/components/ui/rich-text";
import type { DayContent } from "@/lib/types";

export function MessageBlock({ content }: { content: Extract<DayContent, { kind: "message" }> }) {
  return (
    <article className="glass relative overflow-hidden rounded-[1.75rem] p-7 sm:p-10">
      <div
        className="absolute -right-10 -top-10 size-44 rounded-full bg-purple/20 blur-3xl"
        aria-hidden="true"
      />
      <Quote
        className="absolute right-6 top-6 size-10 text-lavender/10 sm:size-14"
        aria-hidden="true"
        strokeWidth={1}
      />
      {content.title && (
        <h3 className="relative max-w-lg text-2xl leading-tight text-white sm:text-3xl">
          {content.title}
        </h3>
      )}
      <div className="relative mt-5">
        <RichText text={content.body} />
      </div>
      {content.signature && (
        <p className="display relative mt-7 text-xl italic text-gold/90">— {content.signature}</p>
      )}
    </article>
  );
}
