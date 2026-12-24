import { describe, expect, it } from "vitest";

import { hasAudioContent } from "@/lib/day-audio";
import type { DayContent } from "@/lib/types";

describe("hasAudioContent", () => {
  it("devuelve true cuando hay un bloque de video (archivo o embebido)", () => {
    const fileVideo: DayContent[] = [
      {
        id: "1",
        kind: "video",
        title: "Recuerdo",
        body: "",
        provider: "file",
        src: "https://example.com/video.mp4",
      },
    ];
    const youtubeVideo: DayContent[] = [
      {
        id: "2",
        kind: "video",
        title: "BTS",
        body: "",
        provider: "youtube",
        embedUrl: "https://www.youtube-nocookie.com/embed/Iq6RdCTLBd8",
      },
    ];

    expect(hasAudioContent(fileVideo)).toBe(true);
    expect(hasAudioContent(youtubeVideo)).toBe(true);
  });

  it("devuelve true para enlaces reproducibles de Spotify o YouTube y false para enlaces web", () => {
    const spotifyLink: DayContent[] = [
      {
        id: "3",
        kind: "link",
        title: null,
        body: "",
        url: "https://open.spotify.com/track/3XYRV7ZSHqIRDG87DKTtry",
        label: "Permission to Dance",
        provider: "spotify",
      },
    ];
    const youtubeLink: DayContent[] = [
      {
        id: "4",
        kind: "link",
        title: null,
        body: "",
        url: "https://www.youtube.com/watch?v=Iq6RdCTLBd8",
        label: "Mikrokosmos",
        provider: "youtube",
      },
    ];
    const webLink: DayContent[] = [
      {
        id: "5",
        kind: "link",
        title: null,
        body: "",
        url: "https://example.com/articulo",
        label: "Lectura",
        provider: "web",
      },
    ];

    expect(hasAudioContent(spotifyLink)).toBe(true);
    expect(hasAudioContent(youtubeLink)).toBe(true);
    expect(hasAudioContent(webLink)).toBe(false);
  });

  it("devuelve false en días solo con mensajes, imágenes, galerías o experiencias sin audio", () => {
    const quietDay: DayContent[] = [
      {
        id: "6",
        kind: "message",
        title: "Carta",
        body: "Hola",
        signature: "Yo",
      },
      {
        id: "7",
        kind: "image",
        title: null,
        body: "",
        media: { src: "https://example.com/foto.jpg", alt: "Foto" },
      },
      {
        id: "8",
        kind: "experience",
        title: null,
        body: "",
        experience: {
          type: "roulette",
          prizes: ["Abrazo", "Postre"],
        },
      },
    ];

    expect(hasAudioContent([])).toBe(false);
    expect(hasAudioContent(quietDay)).toBe(false);
  });
});
