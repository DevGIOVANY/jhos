"use client";

import { useActionState, useCallback, useRef, useState } from "react";
import { Plus, Save, Sparkles, Trash2 } from "lucide-react";

import { saveContentAction } from "@/app/admin/actions";
import type { ActionState } from "@/lib/action-state";
import { initialActionState } from "@/lib/action-state";
import type { AdventContent, ContentKind } from "@/lib/database.types";
import {
  DAY_8_CONSTELLATION_CONFIG,
  DAY_8_CONSTELLATION_CONTENT_BODY,
  DAY_8_CONSTELLATION_CONTENT_TITLE,
} from "@/lib/day8-constellation";
import { DAY_8_CONTENT_BODY, DAY_8_CONTENT_TITLE, DAY_8_FLIP_CARDS_CONFIG } from "@/lib/day8-movie";
import { DAY_9_COUPON_CONFIG, DAY_9_COUPON_TITLE } from "@/lib/day9-coupon";
import {
  CONTENT_KINDS,
  FLIP_CARD_THEME_LABELS,
  contentKindDescriptions,
  contentKindLabels,
  EXPERIENCE_LABELS,
  parseContentConfig,
} from "@/lib/schemas";
import { cn } from "@/lib/utils";

export type MediaOption = {
  id: string;
  fileName: string;
  url: string | null;
  mimeType: string | null;
};

type JsonObject = Record<string, unknown>;

const initialByKind: Record<ContentKind, JsonObject> = {
  message: { signature: "" },
  image: { assetId: "", url: "", alt: "", caption: "" },
  gallery: { layout: "carousel", items: [{ assetId: "", url: "", alt: "", caption: "" }] },
  video: { provider: "youtube", url: "", caption: "", assetId: "", posterAssetId: "" },
  link: { provider: "spotify", url: "", label: "", description: "" },
  experience: {
    type: "flip_cards",
    subtitle: "",
    hint: "Toca cada tarjeta",
    cards: [
      { badge: "", title: "", front: "", back: "", theme: "custom" },
      { badge: "", title: "", front: "", back: "", theme: "custom" },
    ],
    finale: { headline: "", message: "", signature: "" },
  },
  finale: { headline: "", signature: "", closing: "" },
};

const experienceInitial: Record<string, JsonObject> = {
  flip_cards: {
    type: "flip_cards",
    subtitle: "",
    hint: "Toca cada tarjeta",
    cards: [
      { badge: "", title: "", front: "", back: "", theme: "custom" },
      { badge: "", title: "", front: "", back: "", theme: "custom" },
    ],
    finale: { headline: "", message: "", signature: "" },
  },
  constellation: {
    type: "constellation",
    subtitle: "",
    constellationName: "Constelación Jhoselyn",
    hint: "Toca las estrellas en el cielo para unirlas",
    stars: [
      { id: "s1", label: "Estrella 1", title: "Estrella 1", message: "", x: 50, y: 20 },
      { id: "s2", label: "Estrella 2", title: "Estrella 2", message: "", x: 24, y: 55 },
      { id: "s3", label: "Estrella 3", title: "Estrella 3", message: "", x: 76, y: 55 },
    ],
    finale: { headline: "", message: "", signature: "" },
  },
  question: {
    type: "question",
    prompt: "",
    options: ["", ""],
    correctIndex: 0,
    successMessage: "",
    errorMessage: "",
  },
  coupon: {
    type: "coupon",
    title: "",
    description: "",
    recipient: "",
    options: [],
    code: "",
    expires: "",
    note: "",
    whatsappPhone: "",
    autoRedirect: true,
  },
  reveal: { type: "reveal", label: "", message: "", media: { assetId: "", url: "", alt: "" } },
  roulette: { type: "roulette", message: "", prizes: ["", ""] },
  puzzle: {
    type: "puzzle",
    media: { assetId: "", url: "", alt: "" },
    caption: "",
    difficulty: "normal",
  },
};

function toObject(value: unknown): JsonObject {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as JsonObject) : {};
}

function toArray(value: unknown): JsonObject[] {
  return Array.isArray(value) ? value.map((item) => toObject(item)) : [];
}

function initialConfig(content: AdventContent | undefined): JsonObject {
  if (!content) return initialByKind.message;
  const parsed = parseContentConfig(content.kind, content.config);
  return parsed.success ? (parsed.data as JsonObject) : initialByKind[content.kind];
}

function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[10px] leading-relaxed text-lavender/35">{hint}</span>}
    </label>
  );
}

function MediaPicker({
  value,
  onChange,
  mediaOptions,
  label = "Archivo o URL",
}: {
  value: unknown;
  onChange: (next: JsonObject) => void;
  mediaOptions: MediaOption[];
  label?: string;
}) {
  const media = toObject(value);
  return (
    <div className="rounded-xl border border-white/[0.07] bg-black/20 p-3.5">
      <p className="label">{label}</p>
      <div className="grid gap-2.5 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-lavender/40">
            Biblioteca
          </span>
          <select
            className="input"
            value={String(media.assetId ?? "")}
            onChange={(event) => onChange({ ...media, assetId: event.target.value || undefined })}
          >
            <option value="">— Sin archivo —</option>
            {mediaOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.fileName}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-lavender/40">
            O URL externa
          </span>
          <input
            type="url"
            className="input"
            placeholder="https://…"
            value={String(media.url ?? "")}
            onChange={(event) => onChange({ ...media, url: event.target.value || undefined })}
          />
        </label>
      </div>
      <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-lavender/40">
            Texto alternativo
          </span>
          <input
            className="input"
            value={String(media.alt ?? "")}
            onChange={(event) => onChange({ ...media, alt: event.target.value })}
            placeholder="Describe la imagen"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-lavender/40">
            Pie de foto
          </span>
          <input
            className="input"
            value={String(media.caption ?? "")}
            onChange={(event) => onChange({ ...media, caption: event.target.value })}
            placeholder="Opcional"
          />
        </label>
      </div>
    </div>
  );
}

function Checkbox({
  name,
  defaultChecked,
  label,
}: {
  name: string;
  defaultChecked?: boolean;
  label: string;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-xs text-lavender/70">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="size-4 rounded border-white/20 bg-black/30 accent-[#a45fe0]"
      />
      {label}
    </label>
  );
}

export function ContentEditor({
  dayId,
  dayNumber,
  content,
  mediaOptions,
}: {
  dayId: string;
  dayNumber: number;
  content?: AdventContent;
  mediaOptions: MediaOption[];
}) {
  const [kind, setKind] = useState<ContentKind>(content?.kind ?? "message");
  const [config, setConfig] = useState<JsonObject>(() => initialConfig(content));
  const [titleValue, setTitleValue] = useState(content?.title ?? "");
  const [bodyValue, setBodyValue] = useState(content?.body ?? "");
  const formRef = useRef<HTMLFormElement>(null);

  const submitAction = useCallback(
    async (previous: ActionState, formData: FormData) => {
      const result = await saveContentAction(previous, formData);
      if (!content && result.status === "success") {
        formRef.current?.reset();
        setKind("message");
        setConfig(initialByKind.message);
        setTitleValue("");
        setBodyValue("");
      }
      return result;
    },
    [content],
  );

  const [state, formAction, pending] = useActionState(submitAction, initialActionState);

  const update = (patch: JsonObject) => setConfig((previous) => ({ ...previous, ...patch }));

  const changeKind = (nextKind: ContentKind) => {
    setKind(nextKind);
    setConfig(initialByKind[nextKind]);
  };

  const experienceType = String(config.type ?? "flip_cards");
  const changeExperience = (nextType: string) => {
    setConfig(experienceInitial[nextType] ?? experienceInitial.flip_cards);
  };

  const galleryItems = toArray(config.items);
  const setGalleryItems = (items: JsonObject[]) => update({ items });
  const cards = toArray(config.cards);
  const stars = toArray(config.stars);
  const finale = toObject(config.finale);
  const options = Array.isArray(config.options) ? (config.options as string[]) : [];
  const prizes = Array.isArray(config.prizes) ? (config.prizes as string[]) : [];

  const applyDay8Preset = () => {
    setKind("experience");
    setTitleValue(DAY_8_CONTENT_TITLE);
    setBodyValue(DAY_8_CONTENT_BODY);
    setConfig(DAY_8_FLIP_CARDS_CONFIG as unknown as JsonObject);
  };

  const applyDay8ConstellationPreset = () => {
    setKind("experience");
    setTitleValue(DAY_8_CONSTELLATION_CONTENT_TITLE);
    setBodyValue(DAY_8_CONSTELLATION_CONTENT_BODY);
    setConfig(DAY_8_CONSTELLATION_CONFIG as unknown as JsonObject);
  };

  const applyDay9CouponPreset = () => {
    setKind("experience");
    setTitleValue(DAY_9_COUPON_TITLE);
    setBodyValue("");
    setConfig(DAY_9_COUPON_CONFIG as unknown as JsonObject);
  };

  return (
    <form ref={formRef} action={formAction} className="glass rounded-2xl p-5 sm:p-6">
      {content && <input type="hidden" name="contentId" value={content.id} />}
      <input type="hidden" name="dayId" value={dayId} />
      <input type="hidden" name="dayNumber" value={dayNumber} />
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="configJson" value={JSON.stringify(config)} />

      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
          <Sparkles className="size-4 text-gold" aria-hidden="true" />
          {content ? "Editar bloque" : "Añadir contenido"}
        </h2>
        <span className="chip border-lavender/20 text-lavender/60">
          {content ? contentKindLabels[content.kind] : "Nuevo"}
        </span>
      </div>

      {!content && (
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {CONTENT_KINDS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => changeKind(item)}
              className={cn(
                "rounded-xl border px-3 py-2.5 text-left text-[11px] font-semibold transition",
                kind === item
                  ? "border-lavender/45 bg-white/[0.08] text-white"
                  : "border-white/[0.07] bg-white/[0.02] text-lavender/55 hover:border-lavender/25 hover:text-lavender",
              )}
            >
              {contentKindLabels[item]}
            </button>
          ))}
        </div>
      )}

      <p className="mt-3 text-[11px] leading-relaxed text-lavender/40">
        {contentKindDescriptions[kind]}
      </p>

      <div className="mt-5 grid gap-4">
        <Field label="Título del bloque" hint="Opcional. Aparece como encabezado.">
          <input
            name="title"
            className="input"
            value={titleValue}
            onChange={(event) => setTitleValue(event.target.value)}
            maxLength={160}
            placeholder="Una noche para recordar"
          />
        </Field>

        {kind === "message" && (
          <>
            <Field label="Mensaje" hint="Puedes usar **negrita** y *cursiva*. Separa párrafos con una línea en blanco.">
              <textarea
                name="body"
                className="input min-h-40 resize-y"
                defaultValue={content?.body ?? ""}
                placeholder="Escribe aquí lo que quieres decirle…"
              />
            </Field>
            <Field label="Firma">
              <input
                className="input"
                value={String(config.signature ?? "")}
                onChange={(event) => update({ signature: event.target.value })}
                placeholder="Con cariño"
              />
            </Field>
          </>
        )}

        {kind === "image" && (
          <>
            <MediaPicker
              value={config}
              onChange={(next) => setConfig((previous) => ({ ...previous, ...next }))}
              mediaOptions={mediaOptions}
              label="Fotografía"
            />
            <Field label="Descripción">
              <textarea
                name="body"
                className="input min-h-24 resize-y"
                defaultValue={content?.body ?? ""}
                placeholder="Lo que quieres contar sobre esta foto…"
              />
            </Field>
          </>
        )}

        {kind === "gallery" && (
          <>
            <Field label="Diseño">
              <select
                className="input"
                value={String(config.layout ?? "carousel")}
                onChange={(event) => update({ layout: event.target.value })}
              >
                <option value="carousel">Carrusel</option>
                <option value="grid">Mosaico</option>
              </select>
            </Field>
            <div className="space-y-3">
              {galleryItems.map((item, index) => (
                <div key={index} className="relative">
                  <MediaPicker
                    value={item}
                    onChange={(next) => {
                      const copy = [...galleryItems];
                      copy[index] = next;
                      setGalleryItems(copy);
                    }}
                    mediaOptions={mediaOptions}
                    label={`Fotografía ${index + 1}`}
                  />
                  {galleryItems.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setGalleryItems(galleryItems.filter((_, i) => i !== index))}
                      className="absolute right-2 top-2 grid size-7 place-items-center rounded-full border border-rose-400/25 bg-night/80 text-rose-200 transition hover:bg-rose-500/20"
                      aria-label={`Quitar fotografía ${index + 1}`}
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setGalleryItems([
                    ...galleryItems,
                    { assetId: "", url: "", alt: "", caption: "" },
                  ])
                }
                className="btn btn-ghost w-full text-[10px]"
              >
                <Plus className="size-3.5" aria-hidden="true" /> Añadir fotografía
              </button>
            </div>
            <Field label="Texto de la galería">
              <textarea
                name="body"
                className="input min-h-20 resize-y"
                defaultValue={content?.body ?? ""}
                placeholder="Opcional"
              />
            </Field>
          </>
        )}

        {kind === "video" && (
          <>
            <Field label="Origen">
              <select
                className="input"
                value={String(config.provider ?? "youtube")}
                onChange={(event) =>
                  update({
                    provider: event.target.value,
                    url: "",
                    assetId: "",
                    posterAssetId: "",
                  })
                }
              >
                <option value="youtube">YouTube</option>
                <option value="vimeo">Vimeo</option>
                <option value="tiktok">TikTok</option>
                <option value="file">Archivo subido / URL directa</option>
              </select>
            </Field>
            {config.provider === "file" ? (
              <>
                <MediaPicker
                  value={{ assetId: config.assetId, url: config.url }}
                  onChange={(next) =>
                    update({ assetId: next.assetId, url: next.url })
                  }
                  mediaOptions={mediaOptions.filter((option) => option.mimeType?.startsWith("video/"))}
                  label="Video"
                />
                <Field label="Imagen de portada (opcional)">
                  <select
                    className="input"
                    value={String(config.posterAssetId ?? "")}
                    onChange={(event) => update({ posterAssetId: event.target.value || undefined })}
                  >
                    <option value="">— Sin portada —</option>
                    {mediaOptions
                      .filter((option) => option.mimeType?.startsWith("image/"))
                      .map((option) => (
                        <option key={option.id} value={option.id}>
                          {option.fileName}
                        </option>
                      ))}
                  </select>
                </Field>
              </>
            ) : (
              <Field label="URL del video">
                <input
                  type="url"
                  className="input"
                  value={String(config.url ?? "")}
                  onChange={(event) => update({ url: event.target.value })}
                  placeholder={
                    config.provider === "tiktok"
                      ? "https://www.tiktok.com/@usuario/video/123…"
                      : "https://www.youtube.com/watch?v=…"
                  }
                />
              </Field>
            )}
            <Field label="Comentario">
              <input
                className="input"
                value={String(config.caption ?? "")}
                onChange={(event) => update({ caption: event.target.value })}
                placeholder="Opcional"
              />
            </Field>
            <Field label="Texto adicional">
              <textarea
                name="body"
                className="input min-h-20 resize-y"
                defaultValue={content?.body ?? ""}
                placeholder="Opcional"
              />
            </Field>
          </>
        )}

        {kind === "link" && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Plataforma">
                <select
                  className="input"
                  value={String(config.provider ?? "web")}
                  onChange={(event) => update({ provider: event.target.value })}
                >
                  <option value="spotify">Spotify</option>
                  <option value="youtube">YouTube</option>
                  <option value="web">Otro enlace</option>
                </select>
              </Field>
              <Field label="Texto del botón">
                <input
                  className="input"
                  value={String(config.label ?? "")}
                  onChange={(event) => update({ label: event.target.value })}
                  placeholder="Nuestra canción"
                />
              </Field>
            </div>
            <Field label="URL">
              <input
                type="url"
                className="input"
                value={String(config.url ?? "")}
                onChange={(event) => update({ url: event.target.value })}
                placeholder="https://open.spotify.com/track/…"
              />
            </Field>
            <Field label="Descripción">
              <textarea
                className="input min-h-20 resize-y"
                value={String(config.description ?? "")}
                onChange={(event) => update({ description: event.target.value })}
                placeholder="Opcional"
              />
            </Field>
          </>
        )}

        {kind === "experience" && (
          <>
            <Field label="Tipo de experiencia">
              <select
                className="input"
                value={experienceType}
                onChange={(event) => changeExperience(event.target.value)}
              >
                {Object.entries(EXPERIENCE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>

            {experienceType === "flip_cards" && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gold/25 bg-gold/[0.06] px-3.5 py-2.5">
                  <p className="text-[11px] text-lilac/80">
                    ¿Quieres cargar la experiencia completa del Día 8 («Si tu vida fuera una película»)?
                  </p>
                  <button
                    type="button"
                    onClick={applyDay8Preset}
                    className="btn btn-gold px-3.5 py-1.5 text-[10px]"
                  >
                    Cargar Día 8 completo
                  </button>
                </div>

                <Field label="Subtítulo o introducción de la experiencia">
                  <input
                    name="body"
                    className="input"
                    value={bodyValue}
                    onChange={(event) => setBodyValue(event.target.value)}
                    placeholder="Hoy tú eres la protagonista…"
                  />
                </Field>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Cita destacada (opcional)">
                    <input
                      className="input"
                      value={String(config.subtitle ?? "")}
                      onChange={(event) => update({ subtitle: event.target.value })}
                      placeholder="¿Qué título tendría tu historia?"
                    />
                  </Field>
                  <Field label="Pista">
                    <input
                      className="input"
                      value={String(config.hint ?? "")}
                      onChange={(event) => update({ hint: event.target.value })}
                      placeholder="Toca cada tarjeta"
                    />
                  </Field>
                </div>

                <div className="space-y-3">
                  {cards.map((card, index) => (
                    <div key={index} className="rounded-xl border border-white/[0.07] bg-black/20 p-3.5">
                      <div className="mb-2.5 flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-lavender/50">
                          Tarjeta {index + 1}
                        </span>
                        {cards.length > 2 && (
                          <button
                            type="button"
                            onClick={() => update({ cards: cards.filter((_, i) => i !== index) })}
                            className="text-rose-200/70 transition hover:text-rose-200"
                            aria-label={`Quitar tarjeta ${index + 1}`}
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                      <div className="grid gap-2.5 sm:grid-cols-3">
                        <input
                          className="input"
                          value={String(card.badge ?? "")}
                          onChange={(event) => {
                            const copy = [...cards];
                            copy[index] = { ...card, badge: event.target.value };
                            update({ cards: copy });
                          }}
                          placeholder="Etiqueta (ej. Escena 01)"
                        />
                        <input
                          className="input"
                          value={String(card.title ?? "")}
                          onChange={(event) => {
                            const copy = [...cards];
                            copy[index] = { ...card, title: event.target.value };
                            update({ cards: copy });
                          }}
                          placeholder="Título (ej. Tu lado ARMY)"
                        />
                        <select
                          className="input"
                          value={String(card.theme ?? "custom")}
                          onChange={(event) => {
                            const copy = [...cards];
                            copy[index] = { ...card, theme: event.target.value };
                            update({ cards: copy });
                          }}
                        >
                          {Object.entries(FLIP_CARD_THEME_LABELS).map(([value, label]) => (
                            <option key={value} value={value}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                        <input
                          className="input"
                          value={String(card.front ?? "")}
                          onChange={(event) => {
                            const copy = [...cards];
                            copy[index] = { ...card, front: event.target.value };
                            update({ cards: copy });
                          }}
                          placeholder="Frase frontal"
                        />
                        <textarea
                          className="input min-h-20 resize-y"
                          value={String(card.back ?? "")}
                          onChange={(event) => {
                            const copy = [...cards];
                            copy[index] = { ...card, back: event.target.value };
                            update({ cards: copy });
                          }}
                          placeholder="Descripción al voltear"
                        />
                      </div>
                      <div className="mt-2.5">
                        <MediaPicker
                          value={card.media}
                          onChange={(next) => {
                            const copy = [...cards];
                            copy[index] = { ...card, media: next };
                            update({ cards: copy });
                          }}
                          mediaOptions={mediaOptions.filter(
                            (option) => option.mimeType?.startsWith("image/") || !option.mimeType,
                          )}
                          label="Imagen al voltear (opcional si usas ilustración)"
                        />
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      update({
                        cards: [...cards, { badge: "", title: "", front: "", back: "", theme: "custom" }],
                      })
                    }
                    className="btn btn-ghost w-full text-[10px]"
                  >
                    <Plus className="size-3.5" aria-hidden="true" /> Añadir tarjeta
                  </button>
                </div>

                <div className="space-y-3 rounded-xl border border-gold/20 bg-black/20 p-3.5">
                  <p className="label text-gold/80">Revelación final (al descubrir todas las tarjetas)</p>
                  <input
                    className="input"
                    value={String(finale.headline ?? "")}
                    onChange={(event) =>
                      update({ finale: { ...finale, headline: event.target.value } })
                    }
                    placeholder="Titular final (opcional)"
                  />
                  <textarea
                    className="input min-h-24 resize-y"
                    value={String(finale.message ?? "")}
                    onChange={(event) =>
                      update({ finale: { ...finale, message: event.target.value } })
                    }
                    placeholder="Mensaje de cierre cuando voltea todas las tarjetas…"
                  />
                  <input
                    className="input"
                    value={String(finale.signature ?? "")}
                    onChange={(event) =>
                      update({ finale: { ...finale, signature: event.target.value } })
                    }
                    placeholder="Firma final (opcional)"
                  />
                </div>
              </>
            )}

            {experienceType === "constellation" && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gold/25 bg-gold/[0.06] px-3.5 py-2.5">
                  <p className="text-[11px] text-lilac/80">
                    Cargar la constelación completa del Día 8 («Constelación de Jhoselyn»):
                  </p>
                  <button
                    type="button"
                    onClick={applyDay8ConstellationPreset}
                    className="btn btn-gold px-3.5 py-1.5 text-[10px]"
                  >
                    Cargar Constelación de Jhoselyn
                  </button>
                </div>

                <Field label="Introducción">
                  <input
                    name="body"
                    className="input"
                    value={bodyValue}
                    onChange={(event) => setBodyValue(event.target.value)}
                    placeholder="Enciende cada estrella del cielo nocturno…"
                  />
                </Field>

                <div className="grid gap-3 sm:grid-cols-3">
                  <Field label="Subtítulo">
                    <input
                      className="input"
                      value={String(config.subtitle ?? "")}
                      onChange={(event) => update({ subtitle: event.target.value })}
                    />
                  </Field>
                  <Field label="Nombre al completarse">
                    <input
                      className="input"
                      value={String(config.constellationName ?? "")}
                      onChange={(event) => update({ constellationName: event.target.value })}
                    />
                  </Field>
                  <Field label="Pista">
                    <input
                      className="input"
                      value={String(config.hint ?? "")}
                      onChange={(event) => update({ hint: event.target.value })}
                    />
                  </Field>
                </div>

                <div className="space-y-3">
                  {stars.map((star, index) => (
                    <div key={index} className="rounded-xl border border-white/[0.07] bg-black/20 p-3.5">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-lavender/50">
                          Estrella {index + 1}
                        </span>
                        {stars.length > 3 && (
                          <button
                            type="button"
                            onClick={() => update({ stars: stars.filter((_, i) => i !== index) })}
                            className="text-rose-200/70 transition hover:text-rose-200"
                            aria-label={`Quitar estrella ${index + 1}`}
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                      <div className="grid gap-2.5 sm:grid-cols-4">
                        <input
                          className="input sm:col-span-1"
                          value={String(star.label ?? "")}
                          onChange={(event) => {
                            const copy = [...stars];
                            copy[index] = { ...star, label: event.target.value };
                            update({ stars: copy });
                          }}
                          placeholder="Etiqueta corta"
                        />
                        <input
                          className="input sm:col-span-1"
                          value={String(star.title ?? "")}
                          onChange={(event) => {
                            const copy = [...stars];
                            copy[index] = { ...star, title: event.target.value };
                            update({ stars: copy });
                          }}
                          placeholder="Título completo"
                        />
                        <input
                          type="number"
                          min={8}
                          max={92}
                          className="input"
                          value={Number(star.x ?? 50)}
                          onChange={(event) => {
                            const copy = [...stars];
                            copy[index] = { ...star, x: Number(event.target.value) };
                            update({ stars: copy });
                          }}
                          placeholder="X %"
                        />
                        <input
                          type="number"
                          min={10}
                          max={90}
                          className="input"
                          value={Number(star.y ?? 50)}
                          onChange={(event) => {
                            const copy = [...stars];
                            copy[index] = { ...star, y: Number(event.target.value) };
                            update({ stars: copy });
                          }}
                          placeholder="Y %"
                        />
                      </div>
                      <textarea
                        className="input mt-2.5 min-h-20 resize-y"
                        value={String(star.message ?? "")}
                        onChange={(event) => {
                          const copy = [...stars];
                          copy[index] = { ...star, message: event.target.value };
                          update({ stars: copy });
                        }}
                        placeholder="Mensaje al encender esta estrella…"
                      />
                    </div>
                  ))}
                  {stars.length < 8 && (
                    <button
                      type="button"
                      onClick={() =>
                        update({
                          stars: [
                            ...stars,
                            {
                              id: `s${stars.length + 1}`,
                              label: `Estrella ${stars.length + 1}`,
                              title: `Estrella ${stars.length + 1}`,
                              message: "",
                              x: 50,
                              y: 50,
                            },
                          ],
                        })
                      }
                      className="btn btn-ghost w-full text-[10px]"
                    >
                      <Plus className="size-3.5" aria-hidden="true" /> Añadir estrella
                    </button>
                  )}
                </div>

                <div className="space-y-3 rounded-xl border border-gold/20 bg-black/20 p-3.5">
                  <p className="label text-gold/80">Mensaje al completar la constelación</p>
                  <input
                    className="input"
                    value={String(finale.headline ?? "")}
                    onChange={(event) =>
                      update({ finale: { ...finale, headline: event.target.value } })
                    }
                    placeholder="Titular final"
                  />
                  <textarea
                    className="input min-h-24 resize-y"
                    value={String(finale.message ?? "")}
                    onChange={(event) =>
                      update({ finale: { ...finale, message: event.target.value } })
                    }
                    placeholder="Mensaje final para Jhoselyn…"
                  />
                  <input
                    className="input"
                    value={String(finale.signature ?? "")}
                    onChange={(event) =>
                      update({ finale: { ...finale, signature: event.target.value } })
                    }
                    placeholder="Firma final (opcional)"
                  />
                </div>
              </>
            )}

            {experienceType === "question" && (
              <>
                <Field label="Pregunta">
                  <input
                    className="input"
                    value={String(config.prompt ?? "")}
                    onChange={(event) => update({ prompt: event.target.value })}
                  />
                </Field>
                <div className="space-y-2">
                  <p className="label">Opciones</p>
                  {options.map((option, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={`correct-${content?.id ?? "new"}`}
                        checked={Number(config.correctIndex) === index}
                        onChange={() => update({ correctIndex: index })}
                        aria-label={`Marcar opción ${index + 1} como correcta`}
                        className="size-4 accent-[#e8c878]"
                      />
                      <input
                        className="input"
                        value={option}
                        onChange={(event) => {
                          const copy = [...options];
                          copy[index] = event.target.value;
                          update({ options: copy });
                        }}
                        placeholder={`Opción ${index + 1}`}
                      />
                      {options.length > 2 && (
                        <button
                          type="button"
                          onClick={() => {
                            update({
                              options: options.filter((_, i) => i !== index),
                              correctIndex: Math.max(0, Number(config.correctIndex) - (index <= Number(config.correctIndex) ? 1 : 0)),
                            });
                          }}
                          className="text-rose-200/70 transition hover:text-rose-200"
                          aria-label={`Quitar opción ${index + 1}`}
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  ))}
                  {options.length < 6 && (
                    <button
                      type="button"
                      onClick={() => update({ options: [...options, ""] })}
                      className="btn btn-ghost w-full text-[10px]"
                    >
                      <Plus className="size-3.5" aria-hidden="true" /> Añadir opción
                    </button>
                  )}
                  <p className="text-[10px] text-lavender/35">
                    Marca con el círculo cuál es la respuesta correcta.
                  </p>
                </div>
                <Field label="Mensaje al acertar">
                  <textarea
                    className="input min-h-20 resize-y"
                    value={String(config.successMessage ?? "")}
                    onChange={(event) => update({ successMessage: event.target.value })}
                  />
                </Field>
                <Field label="Mensaje al fallar (opcional)">
                  <input
                    className="input"
                    value={String(config.errorMessage ?? "")}
                    onChange={(event) => update({ errorMessage: event.target.value })}
                  />
                </Field>
              </>
            )}

            {experienceType === "coupon" && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gold/25 bg-gold/[0.06] px-3.5 py-2.5">
                  <p className="text-[11px] text-lilac/80">
                    ¿Quieres cargar el vale interactivo del Día 9 («Un vale de verdad»)?
                  </p>
                  <button
                    type="button"
                    onClick={applyDay9CouponPreset}
                    className="btn btn-gold px-3.5 py-1.5 text-[10px]"
                  >
                    Cargar Día 9: Un vale de verdad
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Título del cupón">
                    <input
                      className="input"
                      value={String(config.title ?? "")}
                      onChange={(event) => update({ title: event.target.value })}
                    />
                  </Field>
                  <Field label="Para quién (opcional)">
                    <input
                      className="input"
                      value={String(config.recipient ?? "")}
                      onChange={(event) => update({ recipient: event.target.value })}
                      placeholder="Jhoselyn"
                    />
                  </Field>
                </div>

                <Field label="Descripción">
                  <textarea
                    className="input min-h-24 resize-y"
                    value={String(config.description ?? "")}
                    onChange={(event) => update({ description: event.target.value })}
                  />
                </Field>

                <div className="space-y-2 rounded-xl border border-white/[0.07] bg-black/20 p-3.5">
                  <p className="label">Opciones a elegir (opcional)</p>
                  {options.map((option, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <input
                        className="input"
                        value={option}
                        onChange={(event) => {
                          const copy = [...options];
                          copy[index] = event.target.value;
                          update({ options: copy });
                        }}
                        placeholder={`Opción ${index + 1} (ej. 🍽️ Salida a tu comida favorita)`}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          update({ options: options.filter((_, i) => i !== index) })
                        }
                        className="text-rose-200/70 transition hover:text-rose-200"
                        aria-label={`Quitar opción ${index + 1}`}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                  {options.length < 6 && (
                    <button
                      type="button"
                      onClick={() => update({ options: [...options, ""] })}
                      className="btn btn-ghost w-full text-[10px]"
                    >
                      <Plus className="size-3.5" aria-hidden="true" /> Añadir opción para canjear
                    </button>
                  )}
                  <p className="text-[10px] text-lavender/35">
                    Si dejas este listado vacío, se mostrará como cupón simple.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Código (opcional)">
                    <input
                      className="input"
                      value={String(config.code ?? "")}
                      onChange={(event) => update({ code: event.target.value })}
                    />
                  </Field>
                  <Field label="Válido hasta (opcional)">
                    <input
                      className="input"
                      value={String(config.expires ?? "")}
                      onChange={(event) => update({ expires: event.target.value })}
                    />
                  </Field>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Field
                    label="WhatsApp para recibir elección (opcional)"
                    hint="Ejemplo: 956261852 o 51956261852"
                  >
                    <input
                      className="input"
                      value={String(config.whatsappPhone ?? "")}
                      onChange={(event) => update({ whatsappPhone: event.target.value })}
                      placeholder="956261852"
                    />
                  </Field>
                  <Field label="Nota (opcional)">
                    <input
                      className="input"
                      value={String(config.note ?? "")}
                      onChange={(event) => update({ note: event.target.value })}
                    />
                  </Field>
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 text-xs text-lavender/75">
                  <input
                    type="checkbox"
                    checked={config.autoRedirect !== false}
                    onChange={(event) => update({ autoRedirect: event.target.checked })}
                    className="size-4 rounded border-white/20 bg-black/30 accent-[#e8c878]"
                  />
                  Redirigir automáticamente a WhatsApp al sellar el vale
                </label>
              </>
            )}

            {experienceType === "reveal" && (
              <>
                <Field label="Texto del botón">
                  <input
                    className="input"
                    value={String(config.label ?? "")}
                    onChange={(event) => update({ label: event.target.value })}
                    placeholder="Abrir mensaje"
                  />
                </Field>
                <Field label="Mensaje oculto">
                  <textarea
                    className="input min-h-32 resize-y"
                    value={String(config.message ?? "")}
                    onChange={(event) => update({ message: event.target.value })}
                  />
                </Field>
                <MediaPicker
                  value={config.media}
                  onChange={(next) => update({ media: next })}
                  mediaOptions={mediaOptions}
                  label="Imagen opcional"
                />
              </>
            )}

            {experienceType === "roulette" && (
              <>
                <Field label="Mensaje">
                  <input
                    className="input"
                    value={String(config.message ?? "")}
                    onChange={(event) => update({ message: event.target.value })}
                    placeholder="Opcional"
                  />
                </Field>
                <Field
                  label="WhatsApp para reclamar premio (opcional)"
                  hint="Ejemplo: 956261852 o 51956261852"
                >
                  <input
                    className="input"
                    value={String(config.whatsappPhone ?? "")}
                    onChange={(event) => update({ whatsappPhone: event.target.value })}
                    placeholder="956261852"
                  />
                </Field>
                <div className="space-y-2">
                  <p className="label">Premios</p>
                  {prizes.map((prize, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <input
                        className="input"
                        value={prize}
                        onChange={(event) => {
                          const copy = [...prizes];
                          copy[index] = event.target.value;
                          update({ prizes: copy });
                        }}
                        placeholder={`Premio ${index + 1}`}
                      />
                      {prizes.length > 2 && (
                        <button
                          type="button"
                          onClick={() => update({ prizes: prizes.filter((_, i) => i !== index) })}
                          className="text-rose-200/70 transition hover:text-rose-200"
                          aria-label={`Quitar premio ${index + 1}`}
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  ))}
                  {prizes.length < 10 && (
                    <button
                      type="button"
                      onClick={() => update({ prizes: [...prizes, ""] })}
                      className="btn btn-ghost w-full text-[10px]"
                    >
                      <Plus className="size-3.5" aria-hidden="true" /> Añadir premio
                    </button>
                  )}
                </div>
              </>
            )}

            {experienceType === "puzzle" && (
              <>
                <MediaPicker
                  value={config.media}
                  onChange={(next) => update({ media: next })}
                  mediaOptions={mediaOptions.filter((option) => option.mimeType?.startsWith("image/") || !option.mimeType)}
                  label="Fotografía del rompecabezas"
                />
                <Field label="Dificultad">
                  <select
                    className="input"
                    value={String(config.difficulty ?? "normal")}
                    onChange={(event) => update({ difficulty: event.target.value })}
                  >
                    <option value="easy">Fácil (3×3)</option>
                    <option value="normal">Normal (4×4)</option>
                  </select>
                </Field>
                <Field label="Mensaje al completar">
                  <input
                    className="input"
                    value={String(config.caption ?? "")}
                    onChange={(event) => update({ caption: event.target.value })}
                  />
                </Field>
              </>
            )}
          </>
        )}

        {kind === "finale" && (
          <>
            <Field label="Texto principal">
              <textarea
                name="body"
                className="input min-h-32 resize-y"
                defaultValue={content?.body ?? ""}
                placeholder="El mensaje que cierra el calendario…"
              />
            </Field>
            <Field label="Frase destacada">
              <input
                className="input"
                value={String(config.headline ?? "")}
                onChange={(event) => update({ headline: event.target.value })}
                placeholder="Lo mejor siempre fuiste tú"
              />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Firma">
                <input
                  className="input"
                  value={String(config.signature ?? "")}
                  onChange={(event) => update({ signature: event.target.value })}
                />
              </Field>
              <Field label="Cierre (opcional)">
                <input
                  className="input"
                  value={String(config.closing ?? "")}
                  onChange={(event) => update({ closing: event.target.value })}
                />
              </Field>
            </div>
            {dayNumber !== 24 && (
              <p className="rounded-lg border border-gold/25 bg-gold/[0.06] px-3 py-2 text-[11px] text-gold/80">
                La sorpresa final solo puede publicarse en el día 24.
              </p>
            )}
          </>
        )}

        <Checkbox
          name="isPublished"
          defaultChecked={content ? content.is_published : true}
          label="Visible para ella cuando el día se abra"
        />
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="btn btn-primary text-[10px] disabled:opacity-50">
          <Save className="size-3.5" aria-hidden="true" />
          {pending ? "Guardando…" : content ? "Guardar cambios" : "Añadir al día"}
        </button>
        {state.status !== "idle" && (
          <p
            role="status"
            aria-live="polite"
            className={cn("text-xs", state.status === "success" ? "text-gold/90" : "text-rose-200")}
          >
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}
