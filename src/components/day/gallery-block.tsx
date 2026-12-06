"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";

import { LightboxOverlay } from "@/components/day/lightbox";
import { RichText } from "@/components/ui/rich-text";
import type { DayContent } from "@/lib/types";
import { cn } from "@/lib/utils";

type GalleryContent = Extract<DayContent, { kind: "gallery" }>;

export function GalleryBlock({ content }: { content: GalleryContent }) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [active, setActive] = useState(0);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const scrollTo = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const clamped = Math.max(0, Math.min(index, content.items.length - 1));
    track.scrollTo({ left: clamped * track.clientWidth, behavior: "smooth" });
    setActive(clamped);
  };

  return (
    <article className="relative">
      {(content.title || content.body) && (
        <div className="mb-5 text-center">
          {content.title && (
            <h3 className="display text-2xl text-white sm:text-3xl">{content.title}</h3>
          )}
          {content.body && <RichText text={content.body} className="mx-auto mt-2 max-w-xl text-sm" />}
        </div>
      )}

      {content.layout === "grid" ? (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
          {content.items.map((item, index) => (
            <button
              key={`${item.src}-${index}`}
              type="button"
              onClick={() => setLightboxIndex(index)}
              className="group relative aspect-square overflow-hidden rounded-2xl border border-white/10 bg-black/20 focus-visible:outline-offset-4"
              aria-label={`Ampliar fotografía ${index + 1}${item.alt ? `: ${item.alt}` : ""}`}
            >
              <Image
                src={item.src}
                alt={item.alt || `Fotografía ${index + 1}`}
                width={700}
                height={700}
                unoptimized
                sizes="(max-width: 640px) 50vw, 33vw"
                className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />
              <span className="absolute inset-0 grid place-items-center bg-night/40 opacity-0 transition group-hover:opacity-100">
                <Expand className="size-5 text-white/90" aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
      ) : (
        <div className="relative">
          <div
            ref={trackRef}
            className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto rounded-[1.75rem] border border-white/10 bg-black/20"
            onScroll={(event) => {
              const track = event.currentTarget;
              const index = Math.round(track.scrollLeft / Math.max(track.clientWidth, 1));
              setActive(index);
            }}
          >
            {content.items.map((item, index) => (
              <div
                key={`${item.src}-${index}`}
                className="relative aspect-[4/3] w-full shrink-0 snap-center"
              >
                <button
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  className="group absolute inset-0"
                  aria-label={`Ampliar fotografía ${index + 1}${item.alt ? `: ${item.alt}` : ""}`}
                >
                  <Image
                    src={item.src}
                    alt={item.alt || `Fotografía ${index + 1}`}
                    width={1600}
                    height={1200}
                    unoptimized
                    sizes="(max-width: 768px) 100vw, 800px"
                    className="h-full w-full object-contain"
                  />
                  <span className="absolute bottom-3 right-3 grid size-9 place-items-center rounded-full border border-white/20 bg-black/40 text-white/85 opacity-0 transition group-hover:opacity-100">
                    <Expand className="size-4" aria-hidden="true" />
                  </span>
                </button>
                {item.caption && (
                  <p className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-night/85 to-transparent px-4 pb-3 pt-10 text-center text-xs text-lilac/85">
                    {item.caption}
                  </p>
                )}
              </div>
            ))}
          </div>

          {content.items.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => scrollTo(active - 1)}
                aria-label="Fotografía anterior"
                className="absolute left-2 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-night/60 text-white/85 backdrop-blur transition hover:bg-night/85"
              >
                <ChevronLeft className="size-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollTo(active + 1)}
                aria-label="Fotografía siguiente"
                className="absolute right-2 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-night/60 text-white/85 backdrop-blur transition hover:bg-night/85"
              >
                <ChevronRight className="size-5" aria-hidden="true" />
              </button>
              <div className="mt-4 flex items-center justify-center gap-1.5">
                {content.items.map((item, index) => (
                  <button
                    key={`dot-${item.src}-${index}`}
                    type="button"
                    onClick={() => scrollTo(index)}
                    aria-label={`Ir a la fotografía ${index + 1}`}
                    aria-current={active === index}
                    className={cn(
                      "h-1.5 rounded-full transition-all",
                      active === index ? "w-6 bg-gold" : "w-1.5 bg-lavender/30 hover:bg-lavender/60",
                    )}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}

      <AnimatePresence>
        {lightboxIndex !== null && (
          <LightboxOverlay
            items={content.items}
            index={lightboxIndex}
            onClose={() => setLightboxIndex(null)}
          />
        )}
      </AnimatePresence>
    </article>
  );
}
