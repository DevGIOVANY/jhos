import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import type { Database } from "@/lib/database.types";
import { getSupabaseConfig } from "@/lib/env";

export type ProxySessionResult = {
  response: NextResponse;
  user: { sub?: string; email?: string } | null;
};

/**
 * Refresca la sesión de Supabase y devuelve el usuario verificado.
 * No confía en `getSession()`: usa `getClaims()`.
 */
export async function updateSession(request: NextRequest): Promise<ProxySessionResult> {
  let response = NextResponse.next({ request });
  const { configured, url, anonKey } = getSupabaseConfig();

  if (!configured) {
    return { response, user: null };
  }

  const supabase = createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
        if (headers) {
          Object.entries(headers).forEach(([key, value]) => {
            response.headers.set(key, value);
          });
        }
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims ?? null;

  return {
    response,
    user: claims ? { sub: claims.sub, email: claims.email } : null,
  };
}
