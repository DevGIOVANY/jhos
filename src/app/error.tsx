"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Home, RefreshCw, TriangleAlert } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="grid min-h-svh place-items-center px-5 py-16">
      <div className="glass w-full max-w-lg rounded-[2rem] p-8 text-center sm:p-10">
        <span className="mx-auto grid size-16 place-items-center rounded-full border border-rose-400/25 bg-rose-500/[0.06]">
          <TriangleAlert className="size-6 text-rose-200" aria-hidden="true" />
        </span>
        <p className="eyebrow mt-6 text-rose-200/70">Algo se apagó</p>
        <h1 className="mt-3 text-3xl leading-tight text-white sm:text-4xl">
          Una luz se{" "}
          <span className="display italic purple-text">trabó</span>
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-lavender/60">
          Ocurrió un error inesperado. Puedes intentar de nuevo; si sigue pasando, revisa la
          configuración de Supabase.
        </p>
        {error.digest && (
          <p className="mt-3 font-mono text-[10px] text-lavender/30">ref: {error.digest}</p>
        )}
        <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <button type="button" onClick={reset} className="btn btn-primary">
            <RefreshCw className="size-4" aria-hidden="true" /> Intentar de nuevo
          </button>
          <Link href="/" className="btn btn-ghost">
            <Home className="size-4" aria-hidden="true" /> Ir al inicio
          </Link>
        </div>
      </div>
    </main>
  );
}
