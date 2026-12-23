import { describe, expect, it } from "vitest";

import {
  spotifyEmbedUrl,
  tiktokEmbedUrl,
  vimeoEmbedUrl,
  youtubeEmbedUrl,
} from "@/lib/embeds";

describe("youtubeEmbedUrl", () => {
  it("convierte un enlace de watch", () => {
    expect(youtubeEmbedUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0&modestbranding=1",
    );
  });

  it("convierte un enlace corto", () => {
    expect(youtubeEmbedUrl("https://youtu.be/dQw4w9WgXcQ?t=10")).toContain(
      "embed/dQw4w9WgXcQ",
    );
  });

  it("convierte un short", () => {
    expect(youtubeEmbedUrl("https://www.youtube.com/shorts/dQw4w9WgXcQ")).toContain(
      "embed/dQw4w9WgXcQ",
    );
  });

  it("rechaza enlaces inválidos", () => {
    expect(youtubeEmbedUrl("https://example.com/video")).toBeNull();
    expect(youtubeEmbedUrl("no es una url")).toBeNull();
  });
});

describe("vimeoEmbedUrl", () => {
  it("extrae el id del video", () => {
    expect(vimeoEmbedUrl("https://vimeo.com/123456789")).toBe(
      "https://player.vimeo.com/video/123456789",
    );
    expect(vimeoEmbedUrl("https://player.vimeo.com/video/123456789")).toBe(
      "https://player.vimeo.com/video/123456789",
    );
  });

  it("rechaza dominios ajenos", () => {
    expect(vimeoEmbedUrl("https://example.com/123456789")).toBeNull();
  });
});

describe("tiktokEmbedUrl", () => {
  it("convierte un enlace canónico de video", () => {
    expect(
      tiktokEmbedUrl("https://www.tiktok.com/@hablagood/video/7717276063658822930"),
    ).toContain("/player/v1/7717276063658822930");
  });

  it("acepta enlaces embed y player", () => {
    expect(tiktokEmbedUrl("https://www.tiktok.com/embed/v2/7717276063658822930")).toContain(
      "/player/v1/7717276063658822930",
    );
    expect(tiktokEmbedUrl("https://www.tiktok.com/player/v1/7717276063658822930")).toContain(
      "/player/v1/7717276063658822930",
    );
  });

  it("rechaza dominios ajenos y enlaces cortos sin id", () => {
    expect(tiktokEmbedUrl("https://example.com/@hablagood/video/7717276063658822930")).toBeNull();
    expect(tiktokEmbedUrl("https://vt.tiktok.com/ZSGw2e3U3/")).toBeNull();
  });
});

describe("spotifyEmbedUrl", () => {
  it("convierte una canción y una lista", () => {
    expect(spotifyEmbedUrl("https://open.spotify.com/track/abc123")).toContain(
      "/embed/track/abc123",
    );
    expect(spotifyEmbedUrl("https://open.spotify.com/playlist/xyz789")).toContain(
      "/embed/playlist/xyz789",
    );
  });

  it("rechaza enlaces que no son de Spotify", () => {
    expect(spotifyEmbedUrl("https://example.com/track/abc123")).toBeNull();
  });
});
