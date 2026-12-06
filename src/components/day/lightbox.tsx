"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

import type { ResolvedMedia } from "@/lib/types";
import { cn } from "@/lib/utils";

export function LightboxOverlay({
  items,
  index,
  onClose,
}: {
  items: ResolvedMedia[];
  index: number;
  onClose: () => void;
}) {
  const [current, setCurrent] = useState(index);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") setCurrent((value) => (value + 1) % items.length);
      if (event.key === "ArrowLeft") setCurrent((value) => (value - 1 + items.length) % items.length);
    };
    window.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [items.length, onClose]);

  const item = items[current];
  if (!item) return null;

  return (
    <motion.div
      className="fixed inset-0 z-[75] grid place-items-center bg-night/92 p-4 backdrop-blur-xl sm:p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
      aria-label="Galería de fotografías"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Cerrar galería"
        className="absolute right-4 top-4 z-10 grid size-11 place-items-center rounded-full border border-white/15 bg-black/30 text-lavender/80 transition hover:bg-white/10 hover:text-white"
      >
        <X className="size-5" aria-hidden="true" />
      </button>

      <div
        className="relative flex max-h-[86vh] w-full max-w-5xl flex-col items-center"
        onClick={(event) => event.stopPropagation()}
      >
        <motion.div
          key={item.src}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35 }}
          className="relative max-h-[76vh] w-full overflow-hidden rounded-2xl border border-white/10 bg-black/30"
        >
          <Image
            src={item.src}
            alt={item.alt || "Fotografía"}
            width={1800}
            height={1400}
            unoptimized
            className="mx-auto max-h-[76vh] w-auto object-contain"
            sizes="100vw"
          />
        </motion.div>

        {(item.caption || items.length > 1) && (
          <div className="mt-4 flex w-full items-center justify-between gap-4">
            <p className="text-sm text-lavender/75">{item.caption || item.alt}</p>
            {items.length > 1 && (
              <p className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.2em] text-lavender/50">
                {current + 1} / {items.length}
              </p>
            )}
          </div>
        )}

        {items.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => setCurrent((value) => (value - 1 + items.length) % items.length)}
              aria-label="Fotografía anterior"
              className="absolute left-1 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-black/40 text-white/80 transition hover:bg-white/15 sm:-left-16"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setCurrent((value) => (value + 1) % items.length)}
              aria-label="Fotografía siguiente"
              className="absolute right-1 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-black/40 text-white/80 transition hover:bg-white/15 sm:-right-16"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </motion.div>
  );
}

export function LightboxImage({
  item,
  className,
  imageClassName,
}: {
  item: ResolvedMedia;
  className?: string;
  imageClassName?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "group relative block w-full overflow-hidden rounded-2xl focus-visible:outline-offset-4",
          className,
        )}
        aria-label={`Ampliar fotografía${item.alt ? `: ${item.alt}` : ""}`}
      >
        <Image
          src={item.src}
          alt={item.alt || "Fotografía"}
          width={1600}
          height={1200}
          unoptimized
          sizes="(max-width: 768px) 100vw, 800px"
          className={cn(
            "h-auto w-full object-cover transition duration-700 group-hover:scale-[1.02]",
            imageClassName,
          )}
        />
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night/40 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
      </button>

      <AnimatePresence>
        {open && <LightboxOverlay items={[item]} index={0} onClose={() => setOpen(false)} />}
      </AnimatePresence>
    </>
  );
}
