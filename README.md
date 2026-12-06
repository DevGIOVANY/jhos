# Purple Christmas

Calendario de Adviento digital privado de 24 días (1–24 de diciembre), construido con Next.js 16, React 19, Tailwind CSS 4, Motion y Supabase.

La experiencia combina una estética navideña en tonos violeta con contenido personal: mensajes, fotografías, galerías, videos, enlaces a YouTube/Spotify y pequeñas experiencias interactivas. El día 24 está reservado para la sorpresa final.

> **Estado:** aplicación completa, con pruebas unitarias y E2E en modo configuración aprobadas. La conexión con Supabase queda como último paso (ver [Despliegue](docs/DESPLIEGUE.md)). Sin variables de entorno, el sitio muestra una guía de configuración en lugar de fallar.

---

## Características

- **24 días con desbloqueo real**: cada ventana se abre a medianoche de `America/Lima`; el servidor valida la fecha, el cliente no puede adelantar contenido.
- **Contenido combinable por día**: mensaje, imagen, galería (carrusel o mosaico), video (YouTube/Vimeo/archivo), enlace externo, experiencia interactiva y cierre final.
- **Experiencias**: tarjetas que se voltean, pregunta con respuesta, cupón, mensaje oculto, ruleta y rompecabezas fotográfico.
- **Progreso persistente** sin cuenta para la destinataria: cookie `httpOnly` por dispositivo + tabla `day_views`.
- **Panel de administración** en `/admin`: resumen, edición de los 24 días, constructor visual de contenido, biblioteca de medios con subida, ajustes del calendario y exportación JSON.
- **Seguridad**: RLS en todas las tablas, contenido futuro invisible, bucket privado con URLs firmadas, rutas y Server Actions protegidas, validación con Zod.
- **Diseño premium**: glassmorphism, aurora, estrellas, nieve en canvas, luces navideñas, animaciones cinematográficas y respeto por `prefers-reduced-motion`.
- **Accesibilidad**: navegación por teclado, foco visible, etiquetas ARIA, texto alternativo, contraste alto y modo de movimiento reducido.
- **Mobile-first**: rejilla de 3 columnas en móvil, 4 en tablet y 6 en escritorio; carruseles con swipe.

## Stack

| Capa | Tecnología |
| --- | --- |
| Framework | Next.js 16.5 (App Router, Turbopack) |
| UI | React 19, Tailwind CSS 4, Motion, Lucide |
| Datos | Supabase (PostgreSQL, Auth, Storage, RLS) |
| Validación | Zod 4 |
| Pruebas | Vitest (unidad) + Playwright (E2E) |
| Lenguaje | TypeScript estricto |

## Estructura

```
src/
  app/
    (site)/            # portada, calendario, día, final, setup
    admin/             # panel privado + Server Actions
    api/admin/         # subida de archivos y respaldo
    login/             # acceso administrativo
  components/
    site/              # navegación, nieve, estrellas, regalo, cuenta regresiva…
    day/               # bloques de contenido y experiencias
    admin/             # formularios, editor visual, biblioteca
    ui/                # piezas compartidas
  lib/
    data/              # acceso a datos público y admin
    supabase/          # clientes server/service/proxy
    dates.ts           # zona America/Lima, desbloqueo, cuenta regresiva
    schemas.ts         # validación y plantillas de contenido
    content.ts         # resolución de contenido + URLs firmadas
supabase/
  migrations/          # esquema, RLS, storage
  seed.sql             # calendario + 24 días vacíos
docs/                  # arquitectura, datos, seguridad, diseño, despliegue, operación
tests/                 # unidad y E2E
scripts/               # creación de administradora
```

## Puesta en marcha

```bash
npm install
cp .env.example .env.local   # completa las claves de Supabase
npx supabase db push         # o: npx supabase db reset (local)
npm run admin:create -- --email tu@correo.com --password "clave-segura"
npm run dev
```

Abre `http://localhost:3000`. Sin Supabase configurado verás `/setup` con la guía; con Supabase, la portada del calendario.

### Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compilación de producción |
| `npm start` | Servidor de producción |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript sin emitir |
| `npm test` | Pruebas unitarias |
| `npm run test:e2e` | Playwright |
| `npm run db:start` / `db:stop` / `db:reset` | Supabase local |
| `npm run db:types` | Regenerar tipos desde Supabase |
| `npm run admin:create` | Crear/promover administradora |

## Cómo se usa el panel

1. Entra a `/login` con la cuenta administradora.
2. En **Calendario**, escribe el título, el nombre de ella, la fecha de inicio y publica.
3. En **Días y contenido**, abre cada día, ajusta su fecha y añade bloques con el editor visual.
4. Sube fotos y videos en **Biblioteca** y selecciónalos desde el editor.
5. Usa **Previsualizar** para ver el día tal como lo verá ella, incluso en borrador.
6. Descarga un respaldo JSON en **Respaldo**.

## Documentación

- [Arquitectura](docs/ARQUITECTURA.md)
- [Modelo de datos](docs/MODELO-DE-DATOS.md)
- [Seguridad](docs/SEGURIDAD.md)
- [Diseño](docs/DISENO.md)
- [Despliegue](docs/DESPLIEGUE.md)
- [Operación](docs/OPERACION.md)

## Licencia

Proyecto privado. Todos los derechos reservados.
