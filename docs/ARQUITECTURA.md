# Arquitectura

## Visión general

Purple Christmas es una aplicación Next.js 16 con App Router que renderiza en el servidor y usa Supabase como fuente de verdad. La regla central es simple: **el contenido de un día solo se lee después de validar su desbloqueo en el servidor**.

```
Navegador
   │  GET /dia/12
   ▼
Next.js (servidor)
   │  1. cookie pc_device (httpOnly)
   │  2. consulta calendario/día
   │  3. valida is_published + unlock_at <= now()
   │  4. solo entonces lee advent_contents y firma archivos
   ▼
Supabase (PostgreSQL + Storage privado)
```

No hay una API pública que devuelva contenido futuro. El HTML de un día bloqueado no contiene títulos, textos ni URLs de medios.

## Capas

### 1. Presentación (`src/app`, `src/components`)

- **`(site)`**: experiencia pública (portada, calendario, día, final, setup). Comparte layout con navegación, nieve, estrellas y aurora.
- **`admin`**: panel privado. Su layout llama a `requireAdmin()`; cada página y Server Action vuelve a validar la sesión.
- **`login`**: formulario de acceso, fuera del layout público.
- **`api/admin`**: Route Handlers para subida de archivos y exportación JSON.

### 2. Acceso a datos (`src/lib/data`)

| Archivo | Responsabilidad |
| --- | --- |
| `public.ts` | Lee calendario y días, calcula estado y devuelve solo lo visible. |
| `progress.ts` | Cookie de dispositivo, aperturas y registro server-side. |
| `admin.ts` | Lecturas del panel, estadísticas y biblioteca con URLs firmadas. |

El acceso público usa el **cliente service role** porque necesita leer contenido privado y firmar archivos después de validar la fecha. Ese cliente nunca se importa en componentes de cliente (`import "server-only"`).

### 3. Dominio (`src/lib`)

- `dates.ts`: conversión `datetime-local` ↔ UTC con `Intl` para `America/Lima`, cálculo de desbloqueo, cuenta regresiva y formatos en español.
- `schemas.ts`: esquemas Zod de configuración de contenido, formularios y plantillas.
- `content.ts`: convierte filas `advent_contents` en uniones discriminadas `DayContent`, resuelve IDs de medios a URLs firmadas y valida la configuración.
- `embeds.ts`: parseo de YouTube, Vimeo y Spotify (puro, testeable).
- `types.ts`: modelos de vista públicos y de administración.

### 4. Infraestructura (`src/lib/supabase`)

- `server.ts`: cliente con cookies para RLS y Auth.
- `service.ts`: cliente service role, solo servidor.
- `proxy.ts`: refresco de sesión y primera barrera para `/admin` y `/api/admin`.

## Flujo de desbloqueo

1. `getPublicCalendar()` lee el calendario por slug y sus 24 días.
2. Para cada día calcula `resolveDayStatus(day, opened, now)`:
   - sin publicar o antes de `unlock_at` → `locked`
   - desbloqueado y no abierto → `available`
   - desbloqueado y abierto → `opened`
3. En días bloqueados, `title`, `teaser` y `accent` se devuelven como `null`; el HTML no filtra pistas.
4. `getPublicDay()` repite la validación antes de consultar `advent_contents`.
5. `markDayOpened()` vuelve a validar contra la base de datos (no confía en el cliente), crea la cookie si falta y registra la apertura con `ON CONFLICT` tolerante.

La cookie `pc_device` es `httpOnly`, `SameSite=Lax`, `Secure` en producción y dura un año. No contiene datos personales: solo un UUID aleatorio.

## Renderizado

- Las páginas públicas y el panel usan `export const dynamic = "force-dynamic"` porque dependen de la hora, cookies y sesión.
- Las mutaciones son **Server Actions**; tras guardar se invalida la caché con `revalidatePath`.
- La subida de archivos usa **URLs de subida firmadas**: el servidor valida tipo/tamaño y entrega un token; el navegador sube directo a Supabase Storage y luego un segundo Route Handler registra el archivo leyendo sus metadatos reales. Así los archivos grandes no pasan por la función del servidor.
- `cacheComponents` y el prefetch parcial están desactivados para que el desbloqueo por fecha sea siempre actual.

## Decisiones y compromisos

| Decisión | Motivo | Compromiso |
| --- | --- | --- |
| Service role para lectura pública | Evita depender de RLS para contenido futuro y permite firmar archivos. | Debe validarse el desbloqueo en código; por eso está centralizado en `public.ts`. |
| Cookie de dispositivo en vez de login | La destinataria no debe crear cuenta. | El progreso no viaja entre dispositivos; es intencional. |
| JSON validado para configuración | Un solo esquema flexible para 7 tipos de contenido. | El editor visual evita editar JSON a mano. |
| Bucket privado + URLs firmadas | Las fotos no son públicas ni indexables. | Las URLs caducan (4 h en público, 2 h en admin) y se regeneran en cada render. |
| `proxy.ts` + validación por página | El proxy no es una frontera de seguridad suficiente. | Cada ruta y acción repite `requireAdmin()`. |
| Fecha en UTC en la base | Comparaciones correctas y sin ambigüedad. | El panel convierte a hora de Lima al editar. |

## Rutas

| Ruta | Tipo | Protección |
| --- | --- | --- |
| `/` | Pública | Solo lectura validada |
| `/calendario` | Pública | Solo lectura validada |
| `/dia/[day]` | Pública | Validación de desbloqueo |
| `/final` | Pública | Día 24 validado |
| `/setup` | Pública, no indexada | Ninguna (no expone secretos) |
| `/login` | Pública | Redirige si ya es admin |
| `/admin/*` | Privada | `requireAdmin()` en layout y páginas |
| `/api/admin/upload` | Privada | `getAdminContext()` (firma y limpieza) |
| `/api/admin/upload/complete` | Privada | `getAdminContext()` (registro) |
| `/api/admin/backup` | Privada | `getAdminContext()` |

## Extensiones previstas

- Notificaciones por correo o push al abrir cada día.
- Múltiples calendarios por slug (la base ya tiene `slug` único).
- Analítica agregada sin datos personales.
- Restauración automática desde el JSON de respaldo.
