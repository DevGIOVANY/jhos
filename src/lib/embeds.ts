/**
 * Utilidades de incrustación para enlaces externos.
 * No dependen de Supabase ni del servidor: se pueden probar en unidad.
 */

export function youtubeEmbedUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    let id = "";
    if (parsed.hostname === "youtu.be" || parsed.hostname.endsWith(".youtu.be")) {
      id = parsed.pathname.split("/").filter(Boolean)[0] ?? "";
    } else if (parsed.pathname.startsWith("/shorts/") || parsed.pathname.startsWith("/embed/")) {
      id = parsed.pathname.split("/")[2] ?? "";
    } else {
      id = parsed.searchParams.get("v") ?? "";
    }
    id = id.split("&")[0] ?? "";
    if (!/^[A-Za-z0-9_-]{6,20}$/.test(id)) return null;
    return `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`;
  } catch {
    return null;
  }
}

export function vimeoEmbedUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    if (!parsed.hostname.endsWith("vimeo.com")) return null;
    const match = /(?:video\/)?(\d{5,12})/.exec(parsed.pathname);
    if (!match) return null;
    return `https://player.vimeo.com/video/${match[1]}`;
  } catch {
    return null;
  }
}

export function tiktokEmbedUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();
    if (host !== "tiktok.com" && !host.endsWith(".tiktok.com")) return null;
    const match =
      /\/video\/(\d{15,25})/.exec(parsed.pathname) ??
      /\/(?:embed\/v2|embed|player\/v1)\/(\d{15,25})/.exec(parsed.pathname);
    const id = match?.[1] ?? "";
    if (!/^\d{15,25}$/.test(id)) return null;
    return `https://www.tiktok.com/player/v1/${id}?autoplay=0&music_info=1&description=1&rel=0`;
  } catch {
    return null;
  }
}

export function spotifyEmbedUrl(rawUrl: string): string | null {
  try {
    const url = new URL(rawUrl);
    if (!url.hostname.endsWith("spotify.com")) return null;
    if (/^\/(track|album|playlist|episode|show)\//.test(url.pathname)) {
      return `https://open.spotify.com/embed${url.pathname}?utm_source=generator&theme=0`;
    }
    return null;
  } catch {
    return null;
  }
}
