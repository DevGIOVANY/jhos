import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck, Sparkles } from "lucide-react";

import { LoginForm } from "@/app/login/login-form";
import { getAdminContext } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { Aurora } from "@/components/site/aurora";
import { StarField } from "@/components/site/star-field";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Acceso privado",
  robots: { index: false, follow: false },
};

type LoginPageProps = {
  searchParams: Promise<{ next?: string; error?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { next, error } = await searchParams;

  if (!isSupabaseConfigured()) {
    return (
      <main className="relative grid min-h-svh place-items-center px-5 py-12">
        <div className="pointer-events-none fixed inset-0 -z-10">
          <StarField />
          <Aurora />
        </div>
        <div className="glass w-full max-w-md rounded-[2rem] p-8 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-full border border-gold/30 bg-night/40">
            <ShieldCheck className="size-6 text-gold" aria-hidden="true" />
          </span>
          <h1 className="mt-5 text-2xl text-white">El panel aún no está conectado</h1>
          <p className="mt-3 text-sm leading-relaxed text-lavender/60">
            Configura Supabase para habilitar el inicio de sesión y la administración del
            calendario.
          </p>
          <Link href="/setup" className="btn btn-primary mt-6">
            Ver la guía de configuración
          </Link>
        </div>
      </main>
    );
  }

  const context = await getAdminContext();
  if (context) redirect(next && next.startsWith("/admin") ? next : "/admin");

  return (
    <main className="relative grid min-h-svh place-items-center px-5 py-12">
      <div className="pointer-events-none fixed inset-0 -z-10">
        <StarField />
        <Aurora />
      </div>

      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-lavender/45 transition hover:text-lavender"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" /> Volver al sitio
        </Link>

        <div className="glass relative overflow-hidden rounded-[2rem] p-7 sm:p-9">
          <div
            className="pointer-events-none absolute -right-16 -top-16 size-52 rounded-full bg-purple/30 blur-3xl"
            aria-hidden="true"
          />
          <span className="chip border-gold/30 text-gold/90">
            <Sparkles className="size-3" aria-hidden="true" /> Acceso privado
          </span>
          <h1 className="mt-5 text-3xl leading-tight text-white">
            El taller de{" "}
            <span className="display italic gold-text">Purple Christmas</span>
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-lavender/55">
            Solo la persona administradora puede entrar aquí. La sesión se protege en el servidor.
          </p>

          {error === "forbidden" && (
            <p
              role="alert"
              className="mt-5 rounded-xl border border-rose-400/25 bg-rose-500/[0.07] px-4 py-3 text-xs text-rose-100"
            >
              Esta cuenta no tiene permisos de administración.
            </p>
          )}

          <LoginForm next={next} />
        </div>

        <p className="mt-5 text-center text-[10px] uppercase tracking-[0.18em] text-lavender/30">
          Purple Christmas · Panel privado
        </p>
      </div>
    </main>
  );
}
