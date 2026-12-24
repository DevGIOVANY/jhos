import type { DayContent } from "@/lib/types";

/**
 * Determina si un conjunto de bloques desbloqueados contiene multimedia con audio propio
 * (videos embebidos/subidos o enlaces reproducibles de Spotify/YouTube).
 */
export function hasAudioContent(contents: readonly DayContent[]): boolean {
  return contents.some((content) => {
    if (content.kind === "video") return true;
    if (
      content.kind === "link" &&
      (content.provider === "spotify" || content.provider === "youtube")
    ) {
      return true;
    }
    return false;
  });
}
