import { LightboxImage } from "@/components/day/lightbox";
import { RichText } from "@/components/ui/rich-text";
import type { DayContent } from "@/lib/types";

export function ImageBlock({ content }: { content: Extract<DayContent, { kind: "image" }> }) {
  return (
    <figure className="relative">
      <div className="relative rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-2 shadow-card sm:p-3">
        <div className="overflow-hidden rounded-[1.35rem] bg-black/20">
          <LightboxImage item={content.media} imageClassName="max-h-[72vh] object-contain" />
        </div>
      </div>
      {(content.title || content.body || content.media.caption) && (
        <figcaption className="mx-auto mt-5 max-w-xl text-center">
          {content.title && (
            <p className="display text-xl text-white/95 sm:text-2xl">{content.title}</p>
          )}
          {content.media.caption && (
            <p className="mt-2 text-sm italic text-lavender/65">{content.media.caption}</p>
          )}
          {content.body && <RichText text={content.body} className="mt-3 text-sm" />}
        </figcaption>
      )}
    </figure>
  );
}
