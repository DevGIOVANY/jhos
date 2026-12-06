import Link from "next/link";
import { ArrowRight, Database, KeyRound, Terminal } from "lucide-react";

const envVars = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
];

export function SetupNotice({ compact = false }: { compact?: boolean }) {
  return (
    <section className={compact ? "px-5 py-10" : "mx-auto w-full max-w-4xl px-5 py-16 sm:px-8"}>
      <div className="glass relative overflow-hidden rounded-[2rem] p-7 sm:p-10">
        <div className="absolute -right-16 -top-16 size-56 rounded-full bg-purple/25 blur-3xl" aria-hidden="true" />
        <span className="chip border-gold/30 text-gold/90">
          <KeyRound className="size-3" aria-hidden="true" /> Configuración pendiente
        </span>
        <h2 className="mt-5 text-3xl text-white sm:text-4xl">Conecta tu Supabase para encender las luces</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-lavender/70">
          La experiencia ya está construida. Solo falta enlazar la base de datos, el almacenamiento y la
          autenticación. Sigue estos pasos y el calendario cobrará vida.
        </p>

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <div className="glass-soft rounded-2xl p-5">
            <div className="flex items-center gap-2 text-gold">
              <Terminal className="size-4" aria-hidden="true" />
              <p className="text-[10px] font-bold uppercase tracking-[0.22em]">1 · Variables</p>
            </div>
            <p className="mt-3 text-sm text-lavender/70">
              Copia <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-lilac">.env.example</code> a{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-lilac">.env.local</code> y completa:
            </p>
            <ul className="mt-3 space-y-1.5 font-mono text-[11px] text-lavender/60">
              {envVars.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </div>

          <div className="glass-soft rounded-2xl p-5">
            <div className="flex items-center gap-2 text-gold">
              <Database className="size-4" aria-hidden="true" />
              <p className="text-[10px] font-bold uppercase tracking-[0.22em]">2 · Base de datos</p>
            </div>
            <p className="mt-3 text-sm text-lavender/70">
              Aplica las migraciones incluidas en{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-lilac">supabase/migrations</code>:
            </p>
            <pre className="mt-3 overflow-x-auto rounded-xl bg-black/40 p-3 text-[11px] text-lilac/80">
              <code>{`npx supabase db push\n# o, en local:\nnpx supabase db reset`}</code>
            </pre>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-gold/20 bg-gold/[0.04] p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-lavender/75">
            Después crea tu usuario administrador y asigna el rol <code className="text-gold">admin</code>.
          </p>
          <Link href="/setup" className="btn btn-ghost shrink-0 text-[10px]">
            Ver guía completa <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
