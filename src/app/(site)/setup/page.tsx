import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Database,
  KeyRound,
  LockKeyhole,
  Server,
  Terminal,
  UploadCloud,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Configuración",
  description: "Guía para conectar el calendario con Supabase.",
  robots: { index: false, follow: false },
};

const steps = [
  {
    icon: Terminal,
    title: "1 · Variables de entorno",
    body: (
      <>
        Copia <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-lilac">.env.example</code>{" "}
        a <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-lilac">.env.local</code> y
        completa las tres claves de Supabase:
      </>
    ),
    code: `NEXT_PUBLIC_SUPABASE_URL=...\nNEXT_PUBLIC_SUPABASE_ANON_KEY=...\nSUPABASE_SERVICE_ROLE_KEY=...`,
  },
  {
    icon: Database,
    title: "2 · Esquema y datos",
    body: (
      <>
        Aplica la migración incluida (tablas, RLS, bucket privado y políticas) y luego el seed que
        crea el calendario con sus 24 días vacíos.
      </>
    ),
    code: `npx supabase db push\n# local:\nnpx supabase db reset`,
  },
  {
    icon: LockKeyhole,
    title: "3 · Usuario administrador",
    body: (
      <>
        Crea tu cuenta desde Supabase Auth y asígnale el rol <code className="text-gold">admin</code>.
        Puedes usar el script incluido o actualizar el perfil directamente.
      </>
    ),
    code: `npm run admin:create -- --email tu@correo.com\n# o en SQL:\nupdate profiles set role = 'admin' where id = '...';`,
  },
  {
    icon: UploadCloud,
    title: "4 · Contenido y publicación",
    body: (
      <>
        Entra a <code className="text-gold">/login</code>, escribe los 24 días desde el panel y
        publica el calendario. Los archivos se guardan en el bucket privado y se sirven con URLs
        firmadas.
      </>
    ),
    code: `npm run dev\n# abre http://localhost:3000/login`,
  },
];

export default function SetupPage() {
  return (
    <div className="relative mx-auto w-full max-w-4xl px-5 pb-20 pt-4 sm:px-8 sm:pt-8">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-lavender/45 transition hover:text-lavender"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" /> Volver al inicio
      </Link>

      <header className="mt-10">
        <span className="chip border-gold/30 text-gold/90">
          <KeyRound className="size-3" aria-hidden="true" /> Puesta en marcha
        </span>
        <h1 className="mt-5 text-4xl leading-tight text-white sm:text-5xl">
          Enciende el calendario
          <br />
          <span className="display italic purple-text">en cuatro pasos</span>
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-lavender/65">
          La aplicación ya está construida y protegida. Solo falta conectar tu proyecto de Supabase.
          Nada de esto se muestra al público: esta página no está indexada.
        </p>
      </header>

      <div className="mt-10 space-y-4">
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <section key={step.title} className="glass rounded-2xl p-6 sm:p-7">
              <div className="flex items-start gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-lavender/25 bg-gradient-to-br from-purple/35 to-deep/60 text-lilac">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-lg font-semibold text-white">{step.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-lavender/65">{step.body}</p>
                  <pre className="mt-4 overflow-x-auto rounded-xl bg-black/40 p-3.5 text-[11px] leading-relaxed text-lilac/80">
                    <code>{step.code}</code>
                  </pre>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <section className="glass-soft mt-8 rounded-2xl p-6">
        <div className="flex items-center gap-2 text-gold">
          <Server className="size-4" aria-hidden="true" />
          <h2 className="text-sm font-semibold uppercase tracking-[0.18em]">Notas importantes</h2>
        </div>
        <ul className="mt-4 space-y-3 text-sm leading-relaxed text-lavender/65">
          {[
            "La service role key solo se usa en el servidor. Nunca se envía al navegador.",
            "El bucket advent-media es privado: las fotos se sirven con URLs firmadas tras validar el desbloqueo.",
            "El desbloqueo se calcula en el servidor con la zona America/Lima. El cliente no puede adelantar días.",
            "El progreso de la persona se guarda con una cookie httpOnly propia del dispositivo, sin necesidad de cuenta.",
          ].map((note) => (
            <li key={note} className="flex gap-2.5">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-gold/70" aria-hidden="true" />
              <span>{note}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/login" className="btn btn-primary">
          Ir al inicio de sesión
        </Link>
        <Link href="/" className="btn btn-ghost">
          Ver la portada
        </Link>
      </div>
    </div>
  );
}
