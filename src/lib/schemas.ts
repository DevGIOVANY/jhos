import { z } from "zod";
import type { ContentKind } from "@/lib/database.types";
import { isUploadPath } from "@/lib/upload";

export const CONTENT_KINDS = [
  "message",
  "image",
  "gallery",
  "video",
  "link",
  "experience",
  "finale",
] as const satisfies readonly ContentKind[];

export const contentKindLabels: Record<ContentKind, string> = {
  message: "Mensaje",
  image: "Fotografía",
  gallery: "Galería",
  video: "Video",
  link: "Enlace",
  experience: "Experiencia",
  finale: "Sorpresa final",
};

export const contentKindDescriptions: Record<ContentKind, string> = {
  message: "Una carta, reflexión o dedicatoria.",
  image: "Una fotografía con su descripción.",
  gallery: "Carrusel o mosaico de recuerdos.",
  video: "YouTube, Vimeo o un archivo subido.",
  link: "Una canción, video o página especial.",
  experience: "Juego, pregunta, cupón o mensaje oculto.",
  finale: "El cierre emocional del día 24.",
};

const httpUrlSchema = z
  .string()
  .trim()
  .max(2000, "La URL es demasiado larga")
  .url("Ingresa una URL válida")
  .refine((value) => /^https?:\/\//i.test(value), "Solo se permiten enlaces http o https");

const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

const optionalUuidSchema = z.preprocess(
  emptyToUndefined,
  z.string().uuid("El ID del archivo no es válido").optional(),
);

const optionalHttpUrlSchema = z.preprocess(emptyToUndefined, httpUrlSchema.optional());

export const mediaRefSchema = z
  .object({
    assetId: optionalUuidSchema,
    url: optionalHttpUrlSchema,
    alt: z.string().trim().max(300).optional(),
    caption: z.string().trim().max(500).optional(),
  })
  .refine((value) => Boolean(value.assetId || value.url), {
    message: "Selecciona un archivo de la biblioteca o indica una URL",
    path: ["assetId"],
  });

export type MediaRef = z.infer<typeof mediaRefSchema>;

export const messageConfigSchema = z.object({
  signature: z.string().trim().max(160).optional(),
});

export const imageConfigSchema = mediaRefSchema;

export const galleryConfigSchema = z.object({
  layout: z.enum(["carousel", "grid"]).default("carousel"),
  items: z.array(mediaRefSchema).min(1, "Añade al menos una fotografía").max(24),
});

export const videoConfigSchema = z
  .object({
    provider: z.enum(["youtube", "vimeo", "tiktok", "file"]),
    url: optionalHttpUrlSchema,
    assetId: optionalUuidSchema,
    caption: z.string().trim().max(500).optional(),
    posterAssetId: optionalUuidSchema,
  })
  .superRefine((value, ctx) => {
    if (value.provider === "file") {
      if (!value.assetId && !value.url) {
        ctx.addIssue({
          code: "custom",
          message: "Sube un video o indica una URL directa",
          path: ["assetId"],
        });
      }
    } else if (!value.url) {
      ctx.addIssue({
        code: "custom",
        message: "Indica la URL del video",
        path: ["url"],
      });
    }
  });

export const linkConfigSchema = z.object({
  url: httpUrlSchema,
  label: z.string().trim().min(1, "Escribe un título").max(120),
  description: z.string().trim().max(500).optional(),
  provider: z.enum(["youtube", "spotify", "web"]).default("web"),
});

export const FLIP_CARD_THEMES = [
  "army",
  "caporal",
  "adventurer",
  "dreamer",
  "custom",
] as const;

export type FlipCardTheme = (typeof FLIP_CARD_THEMES)[number];

export const FLIP_CARD_THEME_LABELS: Record<FlipCardTheme, string> = {
  army: "BTS / ARMY (Morado y estrellas)",
  caporal: "Caporales (Danza y energía)",
  adventurer: "Aventurero (Inglés y aprendizaje)",
  dreamer: "Soñador (Cielo cinematográfico)",
  custom: "Clásico / Imagen personalizada",
};

const optionalMediaRefSchema = z.preprocess((value) => {
  if (!value || typeof value !== "object") return undefined;
  const record = value as Record<string, unknown>;
  const hasAsset = typeof record.assetId === "string" && record.assetId.trim().length > 0;
  const hasUrl = typeof record.url === "string" && record.url.trim().length > 0;
  return hasAsset || hasUrl ? value : undefined;
}, mediaRefSchema.optional());

export const flipCardItemSchema = z.object({
  title: z.string().trim().max(120).optional(),
  badge: z.string().trim().max(40).optional(),
  front: z.string().trim().min(1, "Falta el frente").max(180),
  back: z.string().trim().min(1, "Falta el reverso").max(1200),
  theme: z.enum(FLIP_CARD_THEMES).optional(),
  media: optionalMediaRefSchema,
});

export const flipCardsFinaleSchema = z.object({
  headline: z.string().trim().min(1, "Falta el titular final").max(180),
  message: z.string().trim().min(1, "Falta el mensaje final").max(2000),
  signature: z.string().trim().max(160).optional(),
});

const optionalFlipCardsFinaleSchema = z.preprocess((value) => {
  if (!value || typeof value !== "object") return undefined;
  const record = value as Record<string, unknown>;
  const hasHeadline = typeof record.headline === "string" && record.headline.trim().length > 0;
  const hasMessage = typeof record.message === "string" && record.message.trim().length > 0;
  return hasHeadline || hasMessage ? value : undefined;
}, flipCardsFinaleSchema.optional());

export const flipCardsConfigSchema = z.object({
  type: z.literal("flip_cards"),
  subtitle: z.string().trim().max(260).optional(),
  hint: z.string().trim().max(200).optional(),
  cards: z
    .array(flipCardItemSchema)
    .min(2, "Añade al menos dos tarjetas")
    .max(12),
  finale: optionalFlipCardsFinaleSchema,
});

export const questionConfigSchema = z
  .object({
    type: z.literal("question"),
    prompt: z.string().trim().min(1, "Escribe la pregunta").max(600),
    options: z.array(z.string().trim().min(1).max(180)).min(2).max(6),
    correctIndex: z.number().int().min(0).max(5),
    successMessage: z.string().trim().min(1, "Escribe el mensaje de acierto").max(1200),
    errorMessage: z.string().trim().max(600).optional(),
  })
  .superRefine((value, ctx) => {
    if (value.correctIndex >= value.options.length) {
      ctx.addIssue({
        code: "custom",
        message: "La respuesta correcta debe existir entre las opciones",
        path: ["correctIndex"],
      });
    }
  });

function normalizeWhatsappPhone(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const digits = raw.replace(/\D/g, "");
  if (!digits) return undefined;
  if (digits.length === 9 && digits.startsWith("9")) {
    return `51${digits}`;
  }
  return digits;
}

const optionalCouponOptionsSchema = z.preprocess((value) => {
  if (!Array.isArray(value)) return undefined;
  const cleaned = value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
  return cleaned.length > 0 ? cleaned : undefined;
}, z.array(z.string().max(180)).max(6).optional());

const optionalWhatsappPhoneSchema = z.preprocess(
  normalizeWhatsappPhone,
  z
    .string()
    .regex(/^\d{8,15}$/, "Ingresa un número válido de WhatsApp")
    .optional(),
);

export const couponConfigSchema = z.object({
  type: z.literal("coupon"),
  title: z.string().trim().min(1, "Escribe el título del cupón").max(140),
  description: z.string().trim().min(1, "Describe el cupón").max(1000),
  recipient: z.string().trim().max(90).optional(),
  options: optionalCouponOptionsSchema,
  code: z.string().trim().max(60).optional(),
  expires: z.string().trim().max(120).optional(),
  note: z.string().trim().max(300).optional(),
  whatsappPhone: optionalWhatsappPhoneSchema,
  autoRedirect: z.boolean().optional(),
});

export const revealConfigSchema = z.object({
  type: z.literal("reveal"),
  label: z.string().trim().max(120).optional(),
  message: z.string().trim().min(1, "Escribe el mensaje oculto").max(2000),
  media: mediaRefSchema.optional(),
});

export const rouletteConfigSchema = z.object({
  type: z.literal("roulette"),
  message: z.string().trim().max(500).optional(),
  prizes: z
    .array(z.string().trim().min(1).max(160))
    .min(2, "Añade al menos dos premios")
    .max(10),
  whatsappPhone: optionalWhatsappPhoneSchema,
});

export const puzzleConfigSchema = z.object({
  type: z.literal("puzzle"),
  media: mediaRefSchema,
  caption: z.string().trim().max(300).optional(),
  difficulty: z.enum(["easy", "normal"]).default("normal"),
});

export const constellationStarSchema = z.object({
  id: z.string().trim().min(1).max(40),
  label: z.string().trim().min(1, "Falta la etiqueta de la estrella").max(60),
  title: z.string().trim().min(1, "Falta el título de la estrella").max(120),
  message: z.string().trim().min(1, "Falta el mensaje de la estrella").max(1200),
  x: z.number().min(8).max(92),
  y: z.number().min(10).max(90),
});

export const constellationConfigSchema = z.object({
  type: z.literal("constellation"),
  subtitle: z.string().trim().max(260).optional(),
  constellationName: z.string().trim().max(120).optional(),
  hint: z.string().trim().max(200).optional(),
  stars: z
    .array(constellationStarSchema)
    .min(3, "Añade al menos tres estrellas")
    .max(8),
  finale: flipCardsFinaleSchema,
});

export const experienceConfigSchema = z.discriminatedUnion("type", [
  flipCardsConfigSchema,
  constellationConfigSchema,
  questionConfigSchema,
  couponConfigSchema,
  revealConfigSchema,
  rouletteConfigSchema,
  puzzleConfigSchema,
]);

export const finaleConfigSchema = z.object({
  headline: z.string().trim().max(160).optional(),
  signature: z.string().trim().max(160).optional(),
  closing: z.string().trim().max(600).optional(),
});

export const contentConfigSchemas = {
  message: messageConfigSchema,
  image: imageConfigSchema,
  gallery: galleryConfigSchema,
  video: videoConfigSchema,
  link: linkConfigSchema,
  experience: experienceConfigSchema,
  finale: finaleConfigSchema,
} satisfies Record<ContentKind, z.ZodType>;

export type MessageConfig = z.infer<typeof messageConfigSchema>;
export type ImageConfig = z.infer<typeof imageConfigSchema>;
export type GalleryConfig = z.infer<typeof galleryConfigSchema>;
export type VideoConfig = z.infer<typeof videoConfigSchema>;
export type LinkConfig = z.infer<typeof linkConfigSchema>;
export type FlipCardsConfig = z.infer<typeof flipCardsConfigSchema>;
export type QuestionConfig = z.infer<typeof questionConfigSchema>;
export type CouponConfig = z.infer<typeof couponConfigSchema>;
export type RevealConfig = z.infer<typeof revealConfigSchema>;
export type RouletteConfig = z.infer<typeof rouletteConfigSchema>;
export type PuzzleConfig = z.infer<typeof puzzleConfigSchema>;
export type ConstellationConfig = z.infer<typeof constellationConfigSchema>;
export type ExperienceConfig = z.infer<typeof experienceConfigSchema>;
export type FinaleConfig = z.infer<typeof finaleConfigSchema>;

export type ContentConfig =
  | MessageConfig
  | ImageConfig
  | GalleryConfig
  | VideoConfig
  | LinkConfig
  | ExperienceConfig
  | FinaleConfig;

export type ParseConfigResult =
  | { success: true; data: ContentConfig }
  | { success: false; error: string };

export function formatZodError(error: z.ZodError): string {
  return error.issues
    .map((issue) => {
      const path = issue.path.length > 0 ? issue.path.join(".") : "config";
      return `${path}: ${issue.message}`;
    })
    .join(" · ");
}

export function parseContentConfig(kind: ContentKind, raw: unknown): ParseConfigResult {
  const result = contentConfigSchemas[kind].safeParse(raw);
  if (!result.success) {
    return { success: false, error: formatZodError(result.error) };
  }
  return { success: true, data: result.data as ContentConfig };
}

export const CONTENT_CONFIG_TEMPLATES: Record<ContentKind, string> = {
  message: JSON.stringify({ signature: "Con cariño" }, null, 2),
  image: JSON.stringify(
    { url: "https://images.unsplash.com/photo-...", alt: "Descripción de la foto", caption: "" },
    null,
    2,
  ),
  gallery: JSON.stringify(
    {
      layout: "carousel",
      items: [
        { url: "https://images.unsplash.com/photo-...", alt: "Primera foto", caption: "" },
        { assetId: "id-de-la-biblioteca", alt: "Segunda foto", caption: "" },
      ],
    },
    null,
    2,
  ),
  video: JSON.stringify(
    { provider: "youtube", url: "https://www.youtube.com/watch?v=...", caption: "" },
    null,
    2,
  ),
  link: JSON.stringify(
    {
      provider: "spotify",
      url: "https://open.spotify.com/track/...",
      label: "Nuestra canción",
      description: "Dale play y piensa en nosotros.",
    },
    null,
    2,
  ),
  experience: JSON.stringify(
    {
      type: "flip_cards",
      hint: "Toca cada tarjeta",
      cards: [
        { front: "Una razón", back: "Tu forma de cuidar a quienes quieres." },
        { front: "Otra razón", back: "Tu risa, incluso en los días difíciles." },
      ],
    },
    null,
    2,
  ),
  finale: JSON.stringify(
    { headline: "Lo mejor siempre fuiste tú", signature: "Feliz Navidad" },
    null,
    2,
  ),
};

export const EXPERIENCE_LABELS: Record<ExperienceConfig["type"], string> = {
  flip_cards: "Tarjetas que se voltean",
  constellation: "Constelación de estrellas",
  question: "Pregunta personalizada",
  coupon: "Cupón de experiencia",
  reveal: "Mensaje oculto",
  roulette: "Ruleta de sorpresas",
  puzzle: "Rompecabezas fotográfico",
};

// -----------------------------------------------------------------------------
// Formularios
// -----------------------------------------------------------------------------
export const loginSchema = z.object({
  email: z.string().trim().email("Ingresa un correo válido").max(200),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres").max(200),
});

export const calendarUpdateSchema = z.object({
  title: z.string().trim().min(2, "El título es obligatorio").max(90),
  recipientName: z.string().trim().max(90),
  subtitle: z.string().trim().max(240),
  welcomeMessage: z.string().trim().max(4000),
  finaleMessage: z.string().trim().max(6000),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida"),
  isPublished: z.boolean(),
  recalculateDates: z.boolean(),
});

export const dayUpdateSchema = z.object({
  dayId: z.string().uuid(),
  dayNumber: z.number().int().min(1).max(24),
  title: z.string().trim().max(140),
  teaser: z.string().trim().max(300),
  accent: z
    .string()
    .trim()
    .max(20)
    .refine((value) => value === "" || /^#[0-9a-fA-F]{6}$/.test(value), "Usa un color hex como #C8A2E8")
    .optional(),
  unlockAtLocal: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Indica fecha y hora"),
  isSpecial: z.boolean(),
  isPublished: z.boolean(),
});

export const contentFormSchema = z.object({
  contentId: z.string().uuid().optional(),
  dayId: z.string().uuid(),
  dayNumber: z.number().int().min(1).max(24),
  kind: z.enum(CONTENT_KINDS),
  title: z.string().trim().max(160),
  body: z.string().trim().max(30000),
  configJson: z.string().max(60000),
  isPublished: z.boolean(),
});

export const uploadSignSchema = z.object({
  fileName: z.string().trim().min(1, "Falta el nombre del archivo").max(200),
  mimeType: z.string().trim().min(1, "Falta el tipo de archivo").max(120),
  size: z.number().int().positive("El archivo está vacío"),
});

export const uploadCompleteSchema = uploadSignSchema.extend({
  path: z
    .string()
    .trim()
    .min(1)
    .max(200)
    .refine(isUploadPath, "La ruta del archivo no es válida"),
  altText: z.string().trim().max(300).optional().default(""),
});
