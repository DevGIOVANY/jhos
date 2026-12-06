import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/database.types";

let client: SupabaseClient<Database> | null = null;

/**
 * Cliente de Supabase para el navegador. Solo usa la clave pública (anon),
 * que ya viaja al cliente por diseño. La sesión del administrador se lee
 * de las cookies que dejó el login.
 */
export function getBrowserSupabase(): SupabaseClient<Database> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!url || !anonKey) {
    throw new Error("Supabase no está configurado en este entorno.");
  }

  if (!client) {
    client = createBrowserClient<Database>(url, anonKey);
  }

  return client;
}
