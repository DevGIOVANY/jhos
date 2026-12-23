import "server-only";

import type { AdventContent } from "@/lib/database.types";
import {
  parseContentConfig,
  type GalleryConfig,
  type ImageConfig,
  type LinkConfig,
  type MessageConfig,
  type FinaleConfig,
  type VideoConfig,
  type ExperienceConfig,
  type MediaRef,
} from "@/lib/schemas";
import { createSupabaseServiceClient } from "@/lib/supabase/service";
import { tiktokEmbedUrl, vimeoEmbedUrl, youtubeEmbedUrl } from "@/lib/embeds";
import type { DayContent, ResolvedExperience, ResolvedMedia } from "@/lib/types";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function collectAssetIds(value: unknown, target: Set<string>) {
  if (Array.isArray(value)) {
    value.forEach((item) => collectAssetIds(item, target));
    return;
  }
  if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      if (
        (key === "assetId" || key === "posterAssetId") &&
        typeof child === "string" &&
        UUID_RE.test(child)
      ) {
        target.add(child);
      } else {
        collectAssetIds(child, target);
      }
    }
  }
}

export async function buildMediaMap(rows: AdventContent[]): Promise<Map<string, string>> {
  const ids = new Set<string>();
  rows.forEach((row) => collectAssetIds(row.config, ids));
  if (ids.size === 0) return new Map();

  const supabase = createSupabaseServiceClient();
  const { data: assets } = await supabase
    .from("media_assets")
    .select("id, bucket, path")
    .in("id", Array.from(ids));

  if (!assets || assets.length === 0) return new Map();

  const grouped = new Map<string, string[]>();
  assets.forEach((asset) => {
    const paths = grouped.get(asset.bucket) ?? [];
    paths.push(asset.path);
    grouped.set(asset.bucket, paths);
  });

  const urlByPath = new Map<string, string>();
  for (const [bucket, paths] of grouped) {
    const { data: signed } = await supabase.storage.from(bucket).createSignedUrls(paths, 60 * 60 * 4);
    (signed ?? []).forEach((item) => {
      if (item.path && item.signedUrl) urlByPath.set(item.path, item.signedUrl);
    });
  }

  const map = new Map<string, string>();
  assets.forEach((asset) => {
    const signedUrl = urlByPath.get(asset.path);
    if (signedUrl) map.set(asset.id, signedUrl);
  });
  return map;
}

function resolveMedia(ref: MediaRef | undefined, map: Map<string, string>): ResolvedMedia | null {
  if (!ref) return null;
  const src = (ref.assetId ? map.get(ref.assetId) : undefined) ?? ref.url;
  if (!src) return null;
  return {
    src,
    alt: ref.alt?.trim() || "",
    caption: ref.caption?.trim() || undefined,
  };
}

function resolveExperience(
  config: ExperienceConfig,
  map: Map<string, string>,
): ResolvedExperience | null {
  switch (config.type) {
    case "flip_cards":
      return {
        type: "flip_cards",
        subtitle: config.subtitle || undefined,
        hint: config.hint || undefined,
        cards: config.cards.map((card) => ({
          title: card.title || undefined,
          badge: card.badge || undefined,
          front: card.front,
          back: card.back,
          theme: card.theme,
          media: card.media ? resolveMedia(card.media, map) ?? undefined : undefined,
        })),
        finale: config.finale
          ? {
              headline: config.finale.headline,
              message: config.finale.message,
              signature: config.finale.signature || undefined,
            }
          : undefined,
      };
    case "constellation":
      return {
        type: "constellation",
        subtitle: config.subtitle || undefined,
        constellationName: config.constellationName || undefined,
        hint: config.hint || undefined,
        stars: config.stars,
        finale: {
          headline: config.finale.headline,
          message: config.finale.message,
          signature: config.finale.signature || undefined,
        },
      };
    case "question":
      return {
        type: "question",
        prompt: config.prompt,
        options: config.options,
        correctIndex: config.correctIndex,
        successMessage: config.successMessage,
        errorMessage: config.errorMessage || undefined,
      };
    case "coupon":
      return {
        type: "coupon",
        title: config.title,
        description: config.description,
        recipient: config.recipient || undefined,
        options: config.options,
        code: config.code || undefined,
        expires: config.expires || undefined,
        note: config.note || undefined,
        whatsappPhone: config.whatsappPhone || undefined,
        autoRedirect: config.autoRedirect ?? Boolean(config.whatsappPhone),
      };
    case "reveal": {
      const media = config.media ? resolveMedia(config.media, map) : null;
      return {
        type: "reveal",
        label: config.label || undefined,
        message: config.message,
        media: media ?? undefined,
      };
    }
    case "roulette":
      return {
        type: "roulette",
        message: config.message || undefined,
        prizes: config.prizes,
        whatsappPhone: config.whatsappPhone || undefined,
      };
    case "puzzle": {
      const media = resolveMedia(config.media, map);
      if (!media) return null;
      return {
        type: "puzzle",
        media,
        caption: config.caption || undefined,
        difficulty: config.difficulty,
      };
    }
    default:
      return null;
  }
}

function resolveContent(row: AdventContent, map: Map<string, string>): DayContent | null {
  const parsed = parseContentConfig(row.kind, row.config);
  if (!parsed.success) return null;

  const title = row.title?.trim() || null;
  const body = row.body?.trim() ?? "";
  const base = { id: row.id, title, body };

  switch (row.kind) {
    case "message": {
      const config = parsed.data as MessageConfig;
      return { ...base, kind: "message", signature: config.signature || undefined };
    }
    case "image": {
      const media = resolveMedia(parsed.data as ImageConfig, map);
      if (!media) return null;
      return { ...base, kind: "image", media };
    }
    case "gallery": {
      const config = parsed.data as GalleryConfig;
      const items = config.items
        .map((item) => resolveMedia(item, map))
        .filter((item): item is ResolvedMedia => Boolean(item));
      if (items.length === 0) return null;
      return { ...base, kind: "gallery", layout: config.layout, items };
    }
    case "video": {
      const config = parsed.data as VideoConfig;
      if (config.provider === "file") {
        const src = (config.assetId ? map.get(config.assetId) : undefined) ?? config.url;
        if (!src) return null;
        return {
          ...base,
          kind: "video",
          provider: "file",
          src,
          poster: config.posterAssetId ? map.get(config.posterAssetId) : undefined,
          caption: config.caption || undefined,
        };
      }
      const embedUrl =
        config.provider === "youtube"
          ? youtubeEmbedUrl(config.url ?? "")
          : config.provider === "vimeo"
            ? vimeoEmbedUrl(config.url ?? "")
            : tiktokEmbedUrl(config.url ?? "");
      if (!embedUrl) return null;
      return {
        ...base,
        kind: "video",
        provider: config.provider,
        embedUrl,
        caption: config.caption || undefined,
      };
    }
    case "link": {
      const config = parsed.data as LinkConfig;
      return {
        ...base,
        kind: "link",
        url: config.url,
        label: config.label,
        description: config.description || undefined,
        provider: config.provider,
      };
    }
    case "experience": {
      const experience = resolveExperience(parsed.data as ExperienceConfig, map);
      if (!experience) return null;
      return { ...base, kind: "experience", experience };
    }
    case "finale": {
      const config = parsed.data as FinaleConfig;
      return {
        ...base,
        kind: "finale",
        headline: config.headline || undefined,
        signature: config.signature || undefined,
        closing: config.closing || undefined,
      };
    }
    default:
      return null;
  }
}

export async function resolveContents(rows: AdventContent[]): Promise<DayContent[]> {
  const mediaMap = await buildMediaMap(rows);
  return rows
    .map((row) => resolveContent(row, mediaMap))
    .filter((item): item is DayContent => Boolean(item));
}
