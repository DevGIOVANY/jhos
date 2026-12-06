"use client";

import { useActionState } from "react";
import { LockKeyhole, LogIn, Mail } from "lucide-react";

import { loginAction } from "@/app/admin/actions";
import { initialActionState } from "@/lib/action-state";

export function LoginForm({ next }: { next?: string }) {
  const [state, formAction, pending] = useActionState(loginAction, initialActionState);

  return (
    <form action={formAction} className="mt-8 space-y-4">
      <input type="hidden" name="next" value={next ?? "/admin"} />

      <label className="block">
        <span className="label">Correo electrónico</span>
        <div className="relative">
          <Mail
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-lavender/35"
            aria-hidden="true"
          />
          <input
            type="email"
            name="email"
            autoComplete="email"
            required
            className="input pl-10"
            placeholder="tu@correo.com"
          />
        </div>
      </label>

      <label className="block">
        <span className="label">Contraseña</span>
        <div className="relative">
          <LockKeyhole
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-lavender/35"
            aria-hidden="true"
          />
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            required
            className="input pl-10"
            placeholder="••••••••"
          />
        </div>
      </label>

      {state.status === "error" && (
        <p role="alert" className="rounded-xl border border-rose-400/25 bg-rose-500/[0.07] px-4 py-3 text-xs text-rose-100">
          {state.message}
        </p>
      )}

      <button type="submit" disabled={pending} className="btn btn-primary w-full disabled:opacity-50">
        <LogIn className="size-4" aria-hidden="true" />
        {pending ? "Entrando…" : "Entrar al panel"}
      </button>
    </form>
  );
}
