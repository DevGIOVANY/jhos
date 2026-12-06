import "server-only";

const DEFAULT_SLUG = "purple-christmas";

export type SupabaseConfig = {
  url: string;
  anonKey: string;
  configured: boolean;
};

export function getSupabaseConfig(): SupabaseConfig {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ??
    "";

  return { url, anonKey, configured: Boolean(url && anonKey) };
}

export function getServiceRoleKey(): string {
  return process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig().configured;
}

export function isServiceRoleConfigured(): boolean {
  return Boolean(getSupabaseConfig().configured && getServiceRoleKey());
}

export function requireSupabaseConfig(): SupabaseConfig {
  const config = getSupabaseConfig();
  if (!config.configured) {
    throw new Error(
      "Supabase no está configurado. Define NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY en .env.local.",
    );
  }
  return config;
}

export function requireServiceRoleKey(): string {
  const key = getServiceRoleKey();
  if (!key) {
    throw new Error(
      "Falta SUPABASE_SERVICE_ROLE_KEY. Es necesaria para leer contenido publicado en el servidor y firmar archivos privados.",
    );
  }
  return key;
}

export function getCalendarSlug(): string {
  return process.env.ADVENT_CALENDAR_SLUG?.trim() || DEFAULT_SLUG;
}

export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  return "http://localhost:3000";
}

export { DEFAULT_SLUG };
export { MEDIA_BUCKET } from "@/lib/upload";

