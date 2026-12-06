import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Purple Christmas",
    short_name: "Purple Christmas",
    description:
      "Un calendario de Adviento privado: veinticuatro días, veinticuatro sorpresas.",
    lang: "es",
    dir: "ltr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#160D25",
    theme_color: "#160D25",
    categories: ["lifestyle"],
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
