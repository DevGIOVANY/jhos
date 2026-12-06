# Diseño

## Concepto

«Una Navidad en tonos violeta»: la calidez de diciembre mezclada con la estética morada de BTS y un acabado editorial premium. Nada infantil: luz ambiental, cristal, oro suave y tipografía con carácter.

## Paleta

| Token | Hex | Uso |
| --- | --- | --- |
| `night` | `#160D25` | Fondo profundo |
| `deep` | `#2E174B` | Superficies y degradados |
| `purple` | `#7B2CBF` | Acento principal, focos |
| `lavender` | `#C8A2E8` | Bordes, textos secundarios |
| `lilac` | `#E9D5FF` | Texto sobre oscuro |
| `snow` | `#FFFFFF` | Títulos y nieve |
| `gold` | `#E8C878` | Detalles, día 24, cupones |

Los tokens viven en `src/app/globals.css` dentro de `@theme` (Tailwind 4). Se usan como `bg-purple`, `text-lavender`, `border-gold/30`, etc.

## Tipografía

- **Cormorant Garamond** (`--font-display`): títulos, números del calendario, citas. Aporta elegancia y contraste con la interfaz.
- **Manrope** (`--font-sans`): cuerpo, botones, etiquetas. Legible en móvil.

Escala aproximada: hero 44–70 px, títulos de sección 30–40 px, cuerpo 15–16 px, etiquetas 9–11 px con tracking amplio.

## Componentes visuales

| Componente | Efecto |
| --- | --- |
| `Snowfall` | Canvas con copos blancos, lilas y dorados; pausa al ocultar la pestaña; respeta movimiento reducido. |
| `StarField` | 84 estrellas con parpadeo determinista (sin hidratación inconsistente). |
| `Aurora` | Blobs de luz que derivan lentamente. |
| `FairyLights` | Guirnalda SVG con 24 bombillas. |
| `GiftIntro` | Modal de bienvenida con regalo que se abre y partículas. |
| `GiftReveal` | Cubierta de regalo antes de mostrar el contenido de un día. |
| `ProgressRing` | Anillo degradado con progreso. |
| `CalendarGrid` | Tarjetas con estados bloqueado/disponible/abierto; aviso accesible al tocar una bloqueada. |

## Movimiento

- Entradas con `FadeIn` (opacidad + desplazamiento, `once: true`).
- Transiciones de 0,7–0,9 s con `cubic-bezier(0.22, 1, 0.36, 1)`.
- Brillo dorado animado solo en textos destacados.
- **`prefers-reduced-motion`**: se desactivan animaciones y se reduce la duración a ~0 ms; la nieve se dibuja estática; el regalo se abre sin espera.

## Accesibilidad (objetivo WCAG 2.2 AA)

- Enlace «Saltar al contenido» al inicio del `body`.
- Foco visible dorado con `:focus-visible` y `outline-offset`.
- Contraste alto: texto principal blanco/lila sobre fondos oscuros.
- Todos los botones icono tienen `aria-label`; los estados usan `aria-pressed`, `aria-current`, `aria-live` y `role="status"`.
- Diálogos con `role="dialog"`, `aria-modal`, cierre con `Escape` y bloqueo de scroll.
- Imágenes con `alt` obligatorio en el editor; decorativas con `aria-hidden`.
- Cuenta regresiva con `role="timer"` y texto alternativo.
- Formularios con `<label>` real, mensajes de error con `role="alert"`.
- Navegación completa por teclado; carrusel con botones además del swipe.
- Respeto por `prefers-reduced-motion`.

## Responsive

- Mobile-first: una columna, tarjetas táctiles grandes, tipografía fluida.
- Calendario: 3 columnas en móvil, 4 en tablet, 6 en escritorio.
- Panel: navegación horizontal en móvil y lateral en escritorio.
- Imágenes con `sizes` adecuados y `object-contain` en visores.

## Tono de contenido

- Íntimo, adulto, sin diminutivos infantiles.
- Mensajes breves con espacio para respirar.
- El día 24 se reserva para el cierre emocional; el resto construye el recorrido.
- Evitar spoilers en títulos y teasers de días bloqueados.

## Archivos clave

- `src/app/globals.css`: tokens, glass, botones, inputs, animaciones.
- `src/app/layout.tsx`: fuentes y metadatos.
- `src/components/site/*`: atmósfera y navegación.
- `src/components/day/*`: bloques de contenido.
- `src/components/admin/*`: interfaz del panel.
