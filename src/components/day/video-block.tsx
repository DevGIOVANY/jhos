"use client";

import { Play } from "lucide-react";

import { useBackgroundMusic } from "@/components/site/music-player";
import { RichText } from "@/components/ui/rich-text";
import type { DayContent } from "@/lib/types";

export function VideoBlock({ content }: { content: Extract<DayContent, { kind: "video" }> }) {
  const { pauseForActiveMedia } = useBackgroundMusic();
  const isVertical = content.provider === "tiktok";
  return (
    <article className="relative">
      <div className="overflow-hidden rounded-[1.75rem] border border-white/10 bg-black/30 p-1.5 shadow-card">
        {content.embedUrl ? (
          <div
            className={
              isVertical
                ? "relative mx-auto aspect-[9/16] w-full max-w-[22rem] overflow-hidden rounded-[1.35rem] bg-black"
                : "relative aspect-video overflow-hidden rounded-[1.35rem] bg-black"
            }
          >
            <iframe
              src={content.embedUrl}
              title={content.title || "Video"}
              className="absolute inset-0 h-full w-full"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        ) : content.src ? (
          <video
            src={content.src}
            poster={content.poster}
            controls
            playsInline
            preload="metadata"
            onPlay={pauseForActiveMedia}
            className="aspect-video w-full rounded-[1.35rem] bg-black object-contain"
          >
            Tu navegador no puede reproducir este video.
          </video>
        ) : null}
      </div>
      {(content.title || content.caption || content.body) && (
        <div className="mx-auto mt-5 max-w-2xl text-center">
          {content.title && (
            <h3 className="display flex items-center justify-center gap-2 text-xl text-white sm:text-2xl">
              <Play className="size-4 text-gold" aria-hidden="true" />
              {content.title}
            </h3>
          )}
          {content.caption && <p className="mt-2 text-sm italic text-lavender/65">{content.caption}</p>}
          {content.body && <RichText text={content.body} className="mt-3 text-sm" />}
        </div>
      )}
    </article>
  );
}
