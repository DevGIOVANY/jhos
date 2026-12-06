# Seguridad

El calendario es privado y contiene contenido personal. El diseño asume que cualquiera puede conocer la URL y aun así no debe poder leer días futuros ni entrar al panel.

## Principios

1. **El servidor decide.** El desbloqueo se valida con la hora del servidor y la base de datos; el navegador nunca recibe contenido bloqueado.
2. **Mínimo privilegio.** La service role key solo existe en el servidor. El navegador usa la clave anónima y RLS.
3. **Defensa en profundidad.** Proxy + layout + página + Server Action + RLS. Ninguna capa se considera suficiente sola.
4. **Nada de datos personales en cookies.** El identificador de dispositivo es un UUID aleatorio sin relación con la identidad.
5. **Archivos privados.** El bucket no es público; se sirven URLs firmadas de corta duración.

## Variables de entorno

| Variable | Dónde vive | Riesgo si se filtra |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Cliente y servidor | Bajo (es pública) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Cliente y servidor | Bajo si RLS está bien; permite operaciones anónimas |
| `SUPABASE_SERVICE_ROLE_KEY` | **Solo servidor** | **Crítico**: omite RLS. Nunca debe llevar prefijo `NEXT_PUBLIC_` |
| `NEXT_PUBLIC_SITE_URL` | Cliente | Bajo |
| `ADVENT_CALENDAR_SLUG` | Servidor | Bajo |

Controles:

- `.env.local` está en `.gitignore`.
- `src/lib/env.ts` importa `server-only`, así que un componente cliente que lo importe falla en compilación.
- La service role solo se usa en `public.ts`, `progress.ts`, `admin.ts` y `content.ts`, todos server-only.

## RLS

Todas las tablas tienen `enable row level security`. Resumen:

| Tabla | anon | authenticated | service_role |
| --- | --- | --- | --- |
| `profiles` | — | ver/editar el propio; admin todo | todo |
| `advent_calendars` | solo publicados y sin `finale_message` | admin todo | todo |
| `advent_days` | solo publicados + desbloqueados + calendario publicado | admin todo | todo |
| `advent_contents` | solo publicados y de día desbloqueado | admin todo | todo |
| `media_assets` | — | admin todo | todo |
| `day_views` | — | propias (login) o admin | todo |
| `storage.objects` | — | admin del bucket | todo |

Funciones `security definer` con `search_path = ''` y referencias cualificadas:

- `is_admin()`: comprueba el rol del usuario actual.
- `day_is_unlocked(day_id)`: publicado + calendario publicado + `unlock_at <= now()`.
- `next_unlock_at(calendar_id)`: próxima apertura.

> **Nota:** el progreso de la destinataria se escribe con service role desde el servidor, porque no tiene cuenta. La política `views_insert_own` existe para un futuro login opcional, pero no se usa hoy. La clave anónima solo puede leer columnas públicas del calendario (se excluye `finale_message`), y únicamente días y contenidos ya desbloqueados.

## Protección del panel

- `src/proxy.ts` refresca la sesión y redirige `/admin` sin usuario a `/login`.
- `requireAdmin()` se ejecuta en el layout de `/admin` y en cada Server Action sensible.
- `getAdminContext()` protege los Route Handlers (`upload`, `upload/complete`, `backup`) y devuelve 401 si no hay admin.
- Las subidas directas usan un token firmado de corta vida; el registro final vuelve a comprobar que el objeto exista y lee su tamaño y MIME de Storage, no del cliente.
- `loginAction` verifica el rol después de autenticar y cierra la sesión si no es admin.
- `logoutAction` elimina la sesión del servidor.

Un usuario autenticado sin rol `admin` no puede leer ni escribir datos: RLS lo bloquea y el panel lo expulsa.

## Contenido futuro

- `getPublicCalendar` y `getPublicDay` calculan el estado en el servidor y no incluyen títulos, textos ni URLs de medios de días bloqueados.
- El HTML de `/dia/[day]` bloqueado solo contiene la fecha de apertura y la cuenta regresiva.
- Las URLs firmadas se generan únicamente después de validar el desbloqueo, con caducidad de 4 horas.
- `robots.txt` bloquea toda la indexación y las páginas incluyen `robots: noindex`.

## Validación de entrada

- Todos los formularios y configuraciones pasan por Zod (`src/lib/schemas.ts`).
- Las URLs externas se limitan a `http`/`https` (se rechaza `javascript:`, `data:`, etc.).
- Los IDs se validan como UUID antes de consultar.
- Las subidas se limitan por MIME type y tamaño: imágenes 20 MB, videos 200 MB, audio 40 MB.
- El nombre del archivo se conserva solo como metadato; la ruta se genera con UUID.
- El registro final usa el tamaño y el MIME que reporta Storage, y la ruta debe coincidir con el patrón generado por el servidor.
- Los textos tienen límites de longitud alineados con la interfaz.

## Cabeceras y navegador

`next.config.ts` aplica:

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy` restrictiva
- `Cross-Origin-Opener-Policy: same-origin`

Además:

- Cookie de dispositivo `httpOnly`, `SameSite=Lax`, `Secure` en producción.
- `metadata.robots` con `index: false, follow: false`.
- Enlaces externos con `rel="noopener noreferrer"`.
- Iframes de video con `youtube-nocookie.com` y `referrerPolicy`.

## Checklist antes de publicar

- [ ] `SUPABASE_SERVICE_ROLE_KEY` existe solo en el entorno del servidor.
- [ ] RLS activo en las 6 tablas y en `storage.objects`.
- [ ] El bucket `advent-media` es privado.
- [ ] La cuenta administradora tiene rol `admin` y contraseña fuerte.
- [ ] El calendario y los días están en borrador hasta el momento de publicar.
- [ ] Se probó `/dia/24` antes del 24 y no revela contenido.
- [ ] Se revisó el HTML de un día bloqueado (sin títulos ni URLs).
- [ ] `robots.txt` responde `Disallow: /`.
- [ ] Se descargó un respaldo JSON.

## Limitaciones conocidas

- El progreso está ligado al dispositivo; limpiar cookies lo reinicia.
- No hay rate limiting propio en `/login`; se apoya en Supabase Auth. Para exposición pública, añadir un límite en el proxy o en el proveedor.
- Las URLs firmadas pueden compartirse mientras estén vigentes; caducan en 4 horas.
- No se registran direcciones IP ni datos personales de la destinataria.
