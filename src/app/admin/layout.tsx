import Link from "next/link";
import { LogOut, ShieldCheck } from "lucide-react";

import { logoutAction } from "@/app/admin/actions";
import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, profile } = await requireAdmin();

  return (
    <div className="relative min-h-svh">
      <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(900px_600px_at_15%_-10%,rgba(123,44,191,.22),transparent_60%),radial-gradient(800px_600px_at_100%_0%,rgba(200,162,232,.12),transparent_55%)]" />

      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-night/80 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-lg border border-lavender/25 bg-white/[0.04]">
              <span className="display gold-text text-base leading-none">P</span>
            </span>
            <span className="leading-tight">
              <span className="block text-sm font-semibold text-white">Purple Christmas</span>
              <span className="block text-[8px] font-bold uppercase tracking-[0.26em] text-lavender/45">
                Panel privado
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-gold/20 bg-gold/[0.06] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.18em] text-gold/80 sm:inline-flex">
              <ShieldCheck className="size-3" aria-hidden="true" />
              {profile.display_name || user.email}
            </span>
            <Link
              href="/"
              className="rounded-full px-3 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-lavender/55 transition hover:bg-white/5 hover:text-lavender"
            >
              Ver sitio
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                aria-label="Cerrar sesión"
                title="Cerrar sesión"
                className="grid size-9 place-items-center rounded-full border border-transparent text-lavender/50 transition hover:border-rose-400/25 hover:bg-rose-500/10 hover:text-rose-200"
              >
                <LogOut className="size-4" aria-hidden="true" />
              </button>
            </form>

          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:gap-10 lg:py-10">
        <aside className="lg:w-56 lg:shrink-0">
          <AdminNav />
        </aside>
        <main id="contenido" className="min-w-0 flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}
