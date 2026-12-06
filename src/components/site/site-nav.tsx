import Link from "next/link";
import { LockKeyhole } from "lucide-react";

export function SiteNav() {
  return (
    <header className="relative z-30">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8 sm:py-6">
        <Link
          href="/"
          className="group flex items-center gap-3 rounded-full pr-2 transition-opacity hover:opacity-90"
          aria-label="Purple Christmas, ir al inicio"
        >
          <span className="relative grid size-10 place-items-center rounded-full border border-lavender/30 bg-white/[0.04] shadow-[0_0_30px_-10px_rgba(200,162,232,.6)]">
            <span className="display gold-text text-xl leading-none">P</span>
            <span className="absolute inset-0 rounded-full ring-1 ring-inset ring-white/10" />
          </span>
          <span className="leading-tight">
            <span className="display block text-lg text-white/95">Purple Christmas</span>
            <span className="block text-[9px] font-semibold uppercase tracking-[0.34em] text-lavender/60">
              Adviento digital
            </span>
          </span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2" aria-label="Navegación principal">
          <Link
            href="/calendario"
            className="rounded-full px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-lavender/80 transition hover:bg-white/5 hover:text-white sm:px-4"
          >
            Calendario
          </Link>
          <Link
            href="/dia/24"
            className="hidden rounded-full px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-lavender/80 transition hover:bg-white/5 hover:text-white sm:inline-flex sm:px-4"
          >
            Día 24
          </Link>
          <Link
            href="/login"
            aria-label="Acceso de administración"
            title="Administración"
            className="grid size-9 place-items-center rounded-full border border-transparent text-lavender/40 transition hover:border-lavender/20 hover:bg-white/5 hover:text-lavender"
          >
            <LockKeyhole className="size-3.5" aria-hidden="true" />
          </Link>
        </nav>
      </div>
    </header>
  );
}
