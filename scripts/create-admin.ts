/**
 * Crea (o promueve) una cuenta administradora.
 *
 * Uso:
 *   npm run admin:create -- --email tu@correo.com --password "una-clave-segura" --name "Tu nombre"
 *
 * Requiere NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY en .env.local.
 * La service role key nunca debe compartirse ni exponerse en el navegador.
 */

import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

config({ path: ".env.local", quiet: true });
config({ path: ".env", quiet: true });

type Args = {
  email?: string;
  password?: string;
  name?: string;
};

function parseArgs(argv: string[]): Args {
  const args: Args = {};
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (!token?.startsWith("--")) continue;
    const key = token.slice(2);
    const value = argv[index + 1];
    if (!value || value.startsWith("--")) continue;
    if (key === "email") args.email = value;
    if (key === "password") args.password = value;
    if (key === "name") args.name = value;
    index += 1;
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !serviceKey) {
    console.error(
      "Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env.local.",
    );
    process.exit(1);
  }

  if (!args.email) {
    console.error(
      'Indica el correo: npm run admin:create -- --email tu@correo.com --password "clave"',
    );
    process.exit(1);
  }

  const supabase = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const email = args.email.trim().toLowerCase();
  const password = args.password ?? crypto.randomUUID() + "Aa1!";
  const displayName = args.name?.trim() || email.split("@")[0] || "Administradora";

  const { data: created, error: createError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { display_name: displayName },
  });

  let userId = created.user?.id;

  if (createError) {
    if (!/already|registered|exists/i.test(createError.message)) {
      console.error("No se pudo crear el usuario:", createError.message);
      process.exit(1);
    }

    // La cuenta ya existe: la buscamos para promoverla.
    const { data: list, error: listError } = await supabase.auth.admin.listUsers({
      page: 1,
      perPage: 1000,
    });

    if (listError) {
      console.error("No se pudo listar usuarios:", listError.message);
      process.exit(1);
    }

    const existing = list.users.find(
      (user) => user.email?.toLowerCase() === email,
    );

    if (!existing) {
      console.error("La cuenta ya existe pero no se encontró. Búscala en Supabase Auth.");
      process.exit(1);
    }

    userId = existing.id;
    console.log("La cuenta ya existía; se actualizará su perfil.");
  }

  if (!userId) {
    console.error("No se obtuvo el id del usuario.");
    process.exit(1);
  }

  const { error: profileError } = await supabase.from("profiles").upsert(
    {
      id: userId,
      email,
      display_name: displayName,
      role: "admin",
    },
    { onConflict: "id" },
  );

  if (profileError) {
    console.error("No se pudo asignar el rol admin:", profileError.message);
    process.exit(1);
  }

  console.log("\n✓ Cuenta administradora lista");
  console.log(`  Correo: ${email}`);
  if (!args.password && !createError) {
    console.log(`  Contraseña temporal: ${password}`);
    console.log("  Cámbiala después de iniciar sesión.");
  }
  console.log("  Entra en /login\n");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
