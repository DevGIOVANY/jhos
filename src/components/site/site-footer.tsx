import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="relative z-10 mt-24 border-t border-white/[0.06]">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div>
          <p className="display text-lg text-white/90">Purple Christmas</p>
          <p className="mt-1 text-xs text-lavender/45">
            Veinticuatro días · una sorpresa cada noche · hecho con cariño.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-lavender/40">
          <span>Diciembre</span>
          <span aria-hidden="true">·</span>
          <span>Lima, Perú</span>
          <span aria-hidden="true">·</span>
          <Link href="/login" className="transition hover:text-lavender/80">
            Administración
          </Link>
        </div>
      </div>
    </footer>
  );
}
