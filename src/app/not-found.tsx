import Link from "next/link";
import { Home, SearchX } from "lucide-react";

import { Aurora } from "@/components/site/aurora";
import { StarField } from "@/components/site/star-field";

export default function NotFound() {
  return (
    <main className="relative grid min-h-svh place-items-center overflow-hidden px-5 py-16">
      <div className="pointer-events-none fixed inset-0 -z-10">
        <StarField />
        <Aurora />
      </div>
      <div className="glass w-full max-w-lg rounded-[2rem] p-8 text-center sm:p-10">
        <span className="mx-auto grid size-16 place-items-center rounded-full border border-lavender/25 bg-white/[0.04]">
          <SearchX className="size-6 text-lavender/70" aria-hidden="true" />
        </span>
        <p className="eyebrow mt-6">Página no encontrada</p>
        <h1 className="mt-3 text-3xl leading-tight text-white sm:text-4xl">
          Esta ventana no{" "}
          <span className="display italic purple-text">existe</span>
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-lavender/60">
          Puede que el enlace esté mal escrito o que la sorpresa todavía no tenga puerta. Vuelve al
          calendario y elige un día.
        </p>
        <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <Link href="/" className="btn btn-primary">
            <Home className="size-4" aria-hidden="true" /> Ir al inicio
          </Link>
          <Link href="/calendario" className="btn btn-ghost">
            Ver el calendario
          </Link>
        </div>
      </div>
    </main>
  );
}
