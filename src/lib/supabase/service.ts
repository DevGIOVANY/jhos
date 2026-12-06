import "server-only";

import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/database.types";
import { requireServiceRoleKey, requireSupabaseConfig } from "@/lib/env";

/**
 * Cliente con service role. SOLO debe usarse en el servidor, después de
 * validar el desbloqueo o la sesión de administrador. Nunca importar desde
 * un Client Component.
 */
export function createSupabaseServiceClient() {
  const { url } = requireSupabaseConfig();
  const serviceRoleKey = requireServiceRoleKey();

  return createClient<Database>(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });
}
