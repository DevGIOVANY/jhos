# Despliegue

Guía para poner el calendario en producción. El proyecto está completo y compila; lo único pendiente es conectar un proyecto real de Supabase y publicar.

## 1. Requisitos

- Node.js 20 o superior (probado con 24).
- Una cuenta en [Supabase](https://supabase.com).
- Una cuenta en [Vercel](https://vercel.com) (recomendado) o cualquier host que soporte Next.js 16.
- Opcional: Supabase CLI para migraciones locales.

## 2. Crear el proyecto en Supabase

1. Entra en el panel de Supabase y crea un proyecto.
   - Nombre: `purple-christmas`.
   - Región: la más cercana a Lima (`South America (São Paulo)` suele ser la mejor latencia).
   - Guarda la contraseña de la base en un lugar seguro.
2. Ve a **Project Settings → API** y copia:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public key` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role key` → `SUPABASE_SERVICE_ROLE_KEY` (**solo servidor**)

> La `service_role` omite RLS. No la pegues en el navegador ni en variables `NEXT_PUBLIC_`.

## 3. Aplicar el esquema

### Opción A — Desde el panel (sin CLI)

1. Abre **SQL Editor**.
2. Pega y ejecuta el contenido completo de `supabase/migrations/20261205000000_init.sql`.
3. Pega y ejecuta `supabase/seed.sql`.

### Opción B — Con Supabase CLI (recomendado para iterar)

```bash
npm install -g supabase
supabase login
supabase link --project-ref <tu-project-ref>
supabase db push
```

Si usas la base local:

```bash
npm run db:start
npm run db:reset
```

> **Nota local:** si el puerto `54322` está ocupado por otro proyecto de Supabase, detén ese proyecto (`supabase stop` en su carpeta) o cambia los puertos en `supabase/config.jsonc` antes de `db:start`.

## 4. Verificar RLS y Storage

En **Authentication → Policies** comprueba que las tablas `profiles`, `advent_calendars`, `advent_days`, `advent_contents`, `media_assets` y `day_views` tienen RLS activo.

En **Storage** debe existir el bucket `advent-media` con **Public bucket desactivado**. Las políticas de subida/lectura para administradores las crea la migración.

## 5. Crear la cuenta administradora

Con `.env.local` completo:

```bash
npm run admin:create -- --email tu@correo.com --password "una-clave-larga-y-unica" --name "Tu nombre"
```

El script crea el usuario en Auth y le asigna `role = 'admin'` en `profiles`. Si la cuenta ya existe, la promueve.

## 6. Variables de entorno

Copia `.env.example` a `.env.local` para desarrollo:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
NEXT_PUBLIC_SITE_URL=https://tu-dominio.com
ADVENT_CALENDAR_SLUG=purple-christmas
```

En Vercel, añade las mismas variables en **Settings → Environment Variables** para Production, Preview y Development. `SUPABASE_SERVICE_ROLE_KEY` debe quedar como secreto de servidor (no `NEXT_PUBLIC_`).

## 7. Desplegar en Vercel

1. Sube el repositorio a GitHub/GitLab.
2. En Vercel, **Add New → Project** e importa el repo.
3. Framework: Next.js (detectado automáticamente). No cambies el comando de build (`next build`).
4. Añade las variables de entorno del paso 6.
5. Deploy.

También puedes desplegar desde la CLI:

```bash
npm i -g vercel
vercel --prod
```

> **Archivos grandes:** las funciones de Vercel limitan el cuerpo de la petición a ~4.5 MB. Por eso las subidas usan URLs firmadas y el navegador envía el archivo directo a Supabase Storage, sin pasar por la función. Funciona igual en Vercel, Railway, Render o un VPS.

## 8. Configurar el dominio y Auth

1. En Vercel, **Settings → Domains**, añade tu dominio y sigue las instrucciones de DNS.
2. En Supabase, **Authentication → URL Configuration**:
   - `Site URL`: `https://tu-dominio.com`
   - `Redirect URLs`: `https://tu-dominio.com/**` y `http://localhost:3000/**` (para desarrollo).
3. Actualiza `NEXT_PUBLIC_SITE_URL` con el dominio final y vuelve a desplegar.

## 9. Cargar el contenido

1. Entra a `https://tu-dominio.com/login`.
2. En **Calendario**, define título, nombre, subtítulo, fecha de inicio y publica.
3. En **Días y contenido**, edita cada día. Los días permanecen bloqueados hasta su medianoche de Lima aunque estén publicados.
4. Sube fotos y videos desde **Biblioteca** o directamente en el editor.
5. Usa **Previsualizar** para revisar cada día.
6. Descarga un respaldo desde **Respaldo**.

## 10. Verificación post-despliegue

- [ ] `/` muestra la portada del calendario (no la guía de setup).
- [ ] `/calendario` lista 24 días con los estados correctos.
- [ ] Un día futuro (`/dia/24`) no revela título, texto ni medios.
- [ ] Un día pasado se puede volver a abrir y el progreso persiste al recargar.
- [ ] `/admin` redirige a `/login` sin sesión.
- [ ] La subida de una imagen funciona y la URL firmada se muestra en el día.
- [ ] La subida de un video grande (más de 5 MB) termina y aparece en la biblioteca.
- [ ] `/robots.txt` responde `Disallow: /`.
- [ ] El sitio se ve bien en móvil y con movimiento reducido.
- [ ] La cuenta administradora puede cerrar sesión.

## 11. Checklist de seguridad antes de compartir el enlace

- [ ] `SUPABASE_SERVICE_ROLE_KEY` no aparece en el bundle del cliente.
- [ ] Bucket privado y RLS activo.
- [ ] Contraseña de la administradora fuerte y única.
- [ ] Contenido futuro revisado en el HTML (sin spoilers).
- [ ] Respaldo JSON descargado.
- [ ] Dominio con HTTPS (Vercel lo hace automático).

## Problemas comunes

| Síntoma | Causa probable | Solución |
| --- | --- | --- |
| Se muestra `/setup` en producción | Faltan variables o no se redeployó | Revisa Environment Variables y redeploy. |
| Todo aparece bloqueado | Calendario o días sin publicar | Publica en `/admin/calendario` y en cada día. |
| «No autorizado» al subir | Sesión expirada o rol incorrecto | Vuelve a iniciar sesión; verifica `profiles.role = 'admin'`. |
| Las fotos no cargan | URL firmada vencida o bucket mal configurado | Recarga la página; confirma bucket privado y políticas. |
| Fechas desfasadas | `start_date` o `unlock_at` incorrectos | Ajusta en el panel; recuerda que se guardan en UTC. |
| Error de puerto `54322` en local | Otro proyecto Supabase activo | `supabase stop` en ese proyecto o cambia puertos. |
