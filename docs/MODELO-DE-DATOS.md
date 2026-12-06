# Modelo de datos

Esquema PostgreSQL definido en `supabase/migrations/20261205000000_init.sql`. Todas las tablas viven en `public` y tienen RLS activo.

## Diagrama

```
auth.users
   │ 1:1
   ▼
profiles ──────────────┐
                       │ owner_id (opcional)
advent_calendars       ▼
   │ 1:N          media_assets
   ▼
advent_days
   │ 1:N
   ▼
advent_contents

day_views ── N:1 ── advent_calendars
          └─ N:1 ── advent_days
```

## Tablas

### `profiles`

Perfil de cada usuario de Supabase Auth. El trigger `handle_new_user` crea uno automáticamente con rol `recipient`; la administradora se promueve con `scripts/create-admin.ts` o SQL.

| Columna | Tipo | Notas |
| --- | --- | --- |
| `id` | uuid PK | Referencia `auth.users` |
| `email` | text | Copia del correo |
| `display_name` | text | Nombre visible |
| `role` | `profile_role` | `admin` o `recipient` |
| `avatar_asset_id` | uuid | Reservado |
| `created_at`, `updated_at` | timestamptz | Auditoría |

El trigger `protect_profile_role` impide que una sesión no administradora cambie su propio rol.

### `advent_calendars`

Configuración única del calendario (el proyecto usa el slug `purple-christmas`).

| Columna | Tipo | Notas |
| --- | --- | --- |
| `id` | uuid PK | |
| `slug` | text único | `^[a-z0-9-]{3,64}$` |
| `title`, `recipient_name` | text | Portada |
| `subtitle`, `welcome_message`, `finale_message` | text | Textos largos opcionales |
| `start_date` | date | Día 1; por defecto 1 de diciembre |
| `timezone` | text | `America/Lima` |
| `theme` | jsonb | Reservado para temas |
| `is_published` | boolean | Si es `false`, todo se ve bloqueado |
| `created_by` | uuid | Referencia a Auth |

### `advent_days`

Las 24 casillas. `unlock_at` es la fuente de verdad del desbloqueo.

| Columna | Tipo | Notas |
| --- | --- | --- |
| `id` | uuid PK | |
| `calendar_id` | uuid FK | `on delete cascade` |
| `day_number` | integer | 1–24, único por calendario |
| `unlock_at` | timestamptz | Medianoche de Lima en UTC |
| `title`, `teaser`, `accent` | text | Visibles solo al desbloquear |
| `is_special` | boolean | Marca el día 24 u otros |
| `is_published` | boolean | Borrador si es `false` |

Restricciones: `unique (calendar_id, day_number)` y `check (day_number between 1 and 24)`.

### `advent_contents`

Bloques ordenados dentro de un día. `config` es JSON validado por Zod en la aplicación.

| Columna | Tipo | Notas |
| --- | --- | --- |
| `id` | uuid PK | |
| `day_id` | uuid FK | `on delete cascade` |
| `kind` | `content_kind` | Tipo de bloque |
| `title`, `body` | text | Texto principal |
| `config` | jsonb | Objeto específico del tipo |
| `position` | integer | Orden ascendente |
| `is_published` | boolean | Ocultar sin borrar |

### `media_assets`

Metadatos de archivos en el bucket privado `advent-media`. La ruta real es `bucket/path`.

| Columna | Tipo | Notas |
| --- | --- | --- |
| `id` | uuid PK | Se usa como `assetId` en los contenidos |
| `owner_id` | uuid | Quién subió el archivo |
| `bucket`, `path` | text | Únicos juntos |
| `file_name`, `mime_type`, `size_bytes` | | Metadatos |
| `width`, `height` | integer | Reservado |
| `alt_text` | text | Accesibilidad |

### `day_views`

Progreso de aperturas. Una fila por día y visitante.

| Columna | Tipo | Notas |
| --- | --- | --- |
| `id` | uuid PK | |
| `calendar_id`, `day_id` | uuid FK | |
| `viewer_id` | uuid | Si algún día hay login |
| `device_id` | text | UUID de la cookie `pc_device` |
| `opened_at` | timestamptz | |

Índices únicos parciales impiden duplicados por `(day_id, viewer_id)` y `(day_id, device_id)`.

## Enums

```sql
profile_role: 'admin' | 'recipient'
content_kind: 'message' | 'image' | 'gallery' | 'video' | 'link' | 'experience' | 'finale'
```

## Configuración por tipo de contenido

Todos los objetos se validan con `src/lib/schemas.ts`. Los medios usan `MediaRef`:

```json
{ "assetId": "uuid-opcional", "url": "https://…-opcional", "alt": "…", "caption": "…" }
```

Debe existir `assetId` o `url`. Solo se aceptan `http`/`https`.

### `message`

```json
{ "signature": "Con cariño" }
```

El texto va en `body`. Se admiten `**negrita**` y `*cursiva*`.

### `image`

```json
{ "assetId": "…", "alt": "Primera nevada", "caption": "Diciembre 2025" }
```

### `gallery`

```json
{
  "layout": "carousel",
  "items": [
    { "assetId": "…", "alt": "Foto 1" },
    { "url": "https://…", "alt": "Foto 2" }
  ]
}
```

`layout`: `carousel` o `grid`.

### `video`

```json
{ "provider": "youtube", "url": "https://youtu.be/…", "caption": "…" }
```

Para archivos: `{ "provider": "file", "assetId": "…", "posterAssetId": "…" }`.

### `link`

```json
{
  "provider": "spotify",
  "url": "https://open.spotify.com/track/…",
  "label": "Nuestra canción",
  "description": "Dale play."
}
```

`provider`: `spotify`, `youtube` o `web`.

### `experience`

Unión discriminada por `type`:

- `flip_cards`: `{ hint?, cards: [{ front, back }] }` (2–12)
- `question`: `{ prompt, options[2..6], correctIndex, successMessage, errorMessage? }`
- `coupon`: `{ title, description, code?, expires?, note? }`
- `reveal`: `{ label?, message, media? }`
- `roulette`: `{ message?, prizes[2..10] }`
- `puzzle`: `{ media, caption?, difficulty: "easy" | "normal" }`

### `finale`

```json
{ "headline": "Lo mejor siempre fuiste tú", "signature": "Feliz Navidad", "closing": "…" }
```

Solo se permite en el día 24 (validado en la Server Action).

## Estados de un día

```
borrador ──publicar──► programado ──llega unlock_at──► disponible ──abrir──► abierto
   ▲                        │                            │                    │
   └──────despublicar───────┴────────────────────────────┴────────────────────┘
```

- **Borrador**: `is_published = false` o calendario no publicado.
- **Programado**: publicado pero `unlock_at` futuro.
- **Disponible**: publicado y `unlock_at <= now()`.
- **Abierto**: además existe fila en `day_views` para el dispositivo.

## Operaciones frecuentes

```sql
-- Mover todo el calendario un día
update advent_days set unlock_at = unlock_at + interval '1 day';

-- Recalcular desde la fecha de inicio (24 días)
update advent_days d
set unlock_at = (c.start_date + (d.day_number - 1))::timestamp at time zone c.timezone
from advent_calendars c
where c.id = d.calendar_id;

-- Promover administradora
update profiles set role = 'admin' where email = 'tu@correo.com';
```
