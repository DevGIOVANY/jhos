import { ExternalLink, Music2, Video } from "lucide-react";

import { spotifyEmbedUrl } from "@/lib/embeds";
import type { DayContent } from "@/lib/types";

function hostOf(rawUrl: string) {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./, "");
  } catch {
    return rawUrl;
  }
}

export function LinkBlock({ content }: { content: Extract<DayContent, { kind: "link" }> }) {
  const Icon =
    content.provider === "youtube" ? Video : content.provider === "spotify" ? Music2 : ExternalLink;
  const spotify = content.provider === "spotify" ? spotifyEmbedUrl(content.url) : null;
  const isTrack = content.url.includes("/track/");

  return (
    <article className="glass overflow-hidden rounded-[1.75rem] p-6 sm:p-8">
      <a
        href={content.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex items-center gap-4"
      >
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl border border-lavender/25 bg-gradient-to-br from-purple/40 to-deep/60 text-lilac transition group-hover:border-lavender/50">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[9px] font-bold uppercase tracking-[0.24em] text-lavender/45">
            {content.provider === "spotify"
              ? "Spotify"
              : content.provider === "youtube"
                ? "YouTube"
                : hostOf(content.url)}
          </span>
          <span className="display mt-1 block truncate text-xl text-white sm:text-2xl">
            {content.label || content.title}
          </span>
          {content.description && (
            <span className="mt-1 block text-sm leading-relaxed text-lavender/65">
              {content.description}
            </span>
          )}
        </span>
        <ExternalLink
          className="size-4 shrink-0 text-lavender/40 transition group-hover:text-lavender"
          aria-hidden="true"
        />
      </a>

      {spotify && (
        <div className="mt-5 overflow-hidden rounded-xl">
          <iframe
            src={spotify}
            title={`Reproductor de Spotify: ${content.label}`}
            width="100%"
            height={isTrack ? 152 : 352}
            loading="lazy"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            className="rounded-xl border-0"
          />
        </div>
      )}
    </article>
  );
}
