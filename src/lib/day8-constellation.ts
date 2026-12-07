import type { ConstellationConfig } from "@/lib/schemas";

export const DAY_8_CONSTELLATION_META = {
  dayNumber: 8,
  title: "Constelación de Jhoselyn",
  teaser: "Cinco estrellas esperan en el cielo morado para encenderse con tu historia.",
  accent: "#7b2cbf",
  isSpecial: true,
} as const;

export const DAY_8_CONSTELLATION_CONTENT_TITLE = "Constelación de Jhoselyn";
export const DAY_8_CONSTELLATION_CONTENT_BODY =
  "Enciende cada estrella del cielo nocturno para unir lo que te hace única y descubrir el mensaje final.";

export const DAY_8_CONSTELLATION_CONFIG: ConstellationConfig = {
  type: "constellation",
  subtitle: "Cada estrella guarda una parte de ti. Tócalas para trazar tu propia constelación.",
  constellationName: "Constelación Jhoselyn",
  hint: "Toca las 5 estrellas en el cielo para unirlas",
  stars: [
    {
      id: "obstetra",
      label: "Obstetra valiente",
      title: "🩺 Obstetra valiente",
      message:
        "Estés en guardia, en la posta o lejos de casa haciendo tu SERUMS, enfrentas cada día con entereza y vocación. Cuidas vidas nuevas con una fuerza que admiro muchísimo.",
      x: 50,
      y: 19,
    },
    {
      id: "army",
      label: "Tu lado ARMY",
      title: "💜 Tu lado ARMY",
      message:
        "Hay canciones de BTS que no solo se escuchan: abrazan el corazón cuando el día pesa. Que nunca te falte esa música morada que te devuelve la calma y la sonrisa.",
      x: 20,
      y: 44,
    },
    {
      id: "caporal",
      label: "Pasos de Caporal",
      title: "💃 Pasos de Caporal",
      message:
        "Aunque dejaste un poquito los ensayos por esta etapa, la fuerza del caporal sigue viva en ti. Pronto volverás a la pista a brillar con cada zapateo.",
      x: 80,
      y: 44,
    },
    {
      id: "curiosa",
      label: "Curiosa y alegre",
      title: "🇬🇧 Curiosa y alegre",
      message:
        "Entre tus ganas de seguir aprendiendo inglés, tu esfuerzo profesional y tus ratos de risa viendo Habla Good, siempre sabes encontrar luz incluso en semanas exigentes.",
      x: 28,
      y: 77,
    },
    {
      id: "sonadora",
      label: "Tu lado Soñador",
      title: "✨ Tu lado Soñador",
      message:
        "Tu historia tiene todavía muchísimos capítulos hermosos por delante: metas cumplidas, viajes, baile, música y paz. Nunca dejes de creer en todo lo grande que mereces.",
      x: 72,
      y: 77,
    },
  ],
  finale: {
    headline: "Todas tus estrellas brillan juntas: Jhoselyn",
    message:
      "Cuando unes tu valentía como obstetra, tu corazón ARMY, la energía del caporal, tu alegría auténtica y tus sueños, aparece la constelación más bonita de este cielo.\n\nNo importa cuán largo sea un turno del SERUMS: siempre te voy a desear lo mejor de la vida, hoy y en cada etapa que venga.",
    signature: "Con todo mi cariño y admiración",
  },
};
