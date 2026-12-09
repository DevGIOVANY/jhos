import type { CouponConfig, MessageConfig } from "@/lib/schemas";

export const DAY_9_META = {
  dayNumber: 9,
  title: "Un vale de verdad",
  teaser: "Guárdalo para cuando regreses.",
  accent: "#e8c878",
  isSpecial: false,
} as const;

export const DAY_9_MESSAGE = {
  title: "Para cuando por fin descanses",
  body: "Sé que en el SERUMS los días se van entre turnos, pacientes y kilómetros lejos de tu rutina. Por eso hoy no toca solo leer algo bonito: hoy toca darte un **vale real**, sin fecha de vencimiento y hecho exactamente a tu gusto.\n\nElige el que más te provoque, guárdalo en tu celular y cóbralo apenas regreses.",
  config: {
    signature: "Guardado especialmente para ti",
  } satisfies MessageConfig,
};

export const DAY_9_COUPON_TITLE = "Vale por tu descanso merecido";

export const DAY_9_COUPON_CONFIG: CouponConfig = {
  type: "coupon",
  title: "Vale por tu descanso merecido",
  description:
    "Válido por un plan sin apuros ni horarios de guardia, pensado para celebrar todo tu esfuerzo como obstetra.",
  recipient: "Jhoselyn",
  options: [
    "🍽️ Salida a tu comida favorita (sin mirar el reloj y con el postre incluido).",
    "🍓 Tarde libre de antojos (tus snacks favoritos + buena charla / risas al estilo Habla Good).",
    "💜 Noche BTS + cine/película (canchita grande y playlist elegida por ti).",
    "✨ Deseo libre (tú decides el plan apenas vuelvas de tu posta).",
  ],
  code: "JHOS-SERUMS-09",
  expires: "Cuando regreses y estés libre",
  note: "Sin restricciones · Incluye aplausos extra por todo lo fuerte que eres.",
  whatsappPhone: "51956261852",
  autoRedirect: true,
};
