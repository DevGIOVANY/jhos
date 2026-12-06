"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CloudUpload, Loader2, UploadCloud } from "lucide-react";

import { getBrowserSupabase } from "@/lib/supabase/browser";
import {
  MEDIA_BUCKET,
  UPLOAD_ACCEPT,
  uploadKindFor,
  uploadLimitFor,
  validateUploadMeta,
} from "@/lib/upload";
import { cn } from "@/lib/utils";

type SignResponse = { path?: string; token?: string; error?: string };
type CompleteResponse = { ok?: boolean; error?: string };

async function readJson<T>(response: Response): Promise<T> {
  return (await response.json().catch(() => ({}))) as T;
}

export function MediaUploader() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [altText, setAltText] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [dragging, setDragging] = useState(false);

  const pick = (next: File | null) => {
    setMessage(null);
    setFile(next);
  };

  const cleanup = async (path: string) => {
    try {
      await fetch("/api/admin/upload", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ path }),
      });
    } catch {
      // Limpieza best-effort: si falla, el archivo queda huérfano en Storage.
    }
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file || pending) return;

    setPending(true);
    setMessage(null);

    try {
      const validation = validateUploadMeta(file.type, file.size);
      if (!validation.ok) {
        setMessage({ type: "error", text: validation.message });
        return;
      }

      const signResponse = await fetch("/api/admin/upload", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ fileName: file.name, mimeType: file.type, size: file.size }),
      });
      const sign = await readJson<SignResponse>(signResponse);

      if (!signResponse.ok || !sign.path || !sign.token) {
        setMessage({ type: "error", text: sign.error ?? "No se pudo preparar la subida." });
        return;
      }

      const supabase = getBrowserSupabase();
      const { error: uploadError } = await supabase.storage
        .from(MEDIA_BUCKET)
        .uploadToSignedUrl(sign.path, sign.token, file, { contentType: file.type });

      if (uploadError) {
        await cleanup(sign.path);
        setMessage({
          type: "error",
          text: "No se pudo subir el archivo. Revisa tu conexión e inténtalo de nuevo.",
        });
        return;
      }

      const completeResponse = await fetch("/api/admin/upload/complete", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          path: sign.path,
          fileName: file.name,
          mimeType: file.type,
          size: file.size,
          altText,
        }),
      });
      const complete = await readJson<CompleteResponse>(completeResponse);

      if (!completeResponse.ok) {
        await cleanup(sign.path);
        setMessage({ type: "error", text: complete.error ?? "No se pudo registrar el archivo." });
        return;
      }

      setMessage({ type: "ok", text: "Archivo subido a la biblioteca." });
      setFile(null);
      setAltText("");
      if (inputRef.current) inputRef.current.value = "";
      router.refresh();
    } catch {
      setMessage({ type: "error", text: "Error de red al subir el archivo." });
    } finally {
      setPending(false);
    }
  };

  const kind = file ? uploadKindFor(file.type) : null;
  const limit = file ? uploadLimitFor(file.type) : 0;

  return (
    <form onSubmit={submit} className="glass rounded-2xl p-5 sm:p-6">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
        <CloudUpload className="size-4 text-gold" aria-hidden="true" />
        Subir un archivo
      </h2>
      <p className="mt-1 text-[11px] leading-relaxed text-lavender/45">
        Imágenes hasta 20 MB, videos hasta 200 MB y audio hasta 40 MB. Se guardan en el bucket
        privado y solo se sirven con URLs firmadas.
      </p>

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          const dropped = event.dataTransfer.files?.[0];
          if (dropped) pick(dropped);
        }}
        className={cn(
          "mt-4 rounded-xl border border-dashed p-6 text-center transition",
          dragging
            ? "border-lavender/60 bg-purple/10"
            : "border-white/[0.12] bg-black/20 hover:border-lavender/30",
        )}
      >
        <UploadCloud className="mx-auto size-7 text-lavender/45" aria-hidden="true" />
        <p className="mt-2 text-xs text-lavender/60">
          {file ? (
            <span className="text-white">{file.name}</span>
          ) : (
            "Arrastra un archivo aquí o selecciónalo"
          )}
        </p>
        {file && (
          <p className="mt-1 text-[10px] text-lavender/40">
            {kind ? `${kind === "image" ? "Imagen" : kind === "video" ? "Video" : "Audio"} · ` : ""}
            {(file.size / (1024 * 1024)).toFixed(1)} MB
            {limit > 0 ? ` de ${Math.round(limit / (1024 * 1024))} MB` : ""}
          </p>
        )}
        <input
          ref={inputRef}
          type="file"
          accept={UPLOAD_ACCEPT}
          className="sr-only"
          id="media-file"
          onChange={(event) => pick(event.target.files?.[0] ?? null)}
        />
        <label htmlFor="media-file" className="btn btn-ghost mt-4 cursor-pointer text-[10px]">
          Elegir archivo
        </label>
      </div>

      <label className="mt-4 block">
        <span className="label">Texto alternativo</span>
        <input
          className="input"
          value={altText}
          onChange={(event) => setAltText(event.target.value)}
          maxLength={300}
          placeholder="Describe el archivo para accesibilidad"
        />
      </label>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={!file || pending}
          className="btn btn-primary text-[10px] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? (
            <>
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> Subiendo…
            </>
          ) : (
            <>
              <CloudUpload className="size-3.5" aria-hidden="true" /> Subir a la biblioteca
            </>
          )}
        </button>
        {message && (
          <p
            role="status"
            aria-live="polite"
            className={cn("text-xs", message.type === "ok" ? "text-gold/90" : "text-rose-200")}
          >
            {message.text}
          </p>
        )}
      </div>
    </form>
  );
}
