import type { ContentKind } from "@/lib/database.types";
import type { ContentConfig } from "@/lib/schemas";

export type RemainingDayContentSeed = {
  kind: ContentKind;
  title: string | null;
  body: string | null;
  config: ContentConfig;
};

export type RemainingDaySeed = {
  dayNumber: number;
  title: string;
  teaser: string;
  accent: string;
  isSpecial: boolean;
  contents: RemainingDayContentSeed[];
};

export const PRESERVED_EXISTING_DAYS = new Set<number>([1, 2, 5, 6, 7, 8, 9, 10, 13]);

export const GENERATED_MEDIA_IDS = {
  day11Puzzle: "bf293aa4-c12b-4728-bde4-bf0ea5e59a23",
  day18Reveal: "74a01ff3-89c8-4fbb-87d1-66d7d4c9da20",
  day21Puzzle: "38ee0efa-1eec-4253-aa7d-4c0a438b844b",
  day23Eve: "46aa1613-3846-4f94-8087-3aa99e66e597",
} as const;

export const REAL_MULTIMEDIA_IDS = {
  caporalesPareja: "0ca49020-176d-4f6f-860a-31f2a043880f",
  day21CaporalesSquare: "30965de6-a30d-4956-bc4c-7bfc82e63761",
  day11PlazaSquare: "67de6e55-e90a-45bc-9d92-4f00d40f4058",
  jhosPlazaNoche: "c31d0871-6f15-43f1-8dd1-7ce8eef5c495",
  jhosCasaCabeza: "3c738f8e-015b-4f99-84cd-cf5919a88a77",
  ensayoBaileJuntos: "e093cceb-e635-4192-8d4a-cb4a5a895823",
  huancayoFelizNavidad: "e2a3f160-a87c-4d1d-8a44-b302eeb22c37",
  huancayoLucesNavidad: "3088e3fe-3a1c-4609-9b0b-1353838834b2",
} as const;

export const EXISTING_MEMORY_IDS = {
  armyAmor: "ba3e5364-e597-407c-a638-ff2b54c4fdf0",
  caporalFoto: "de8b3d69-d088-4a77-9304-f37617a49cb6",
  viaje: "4e598619-9c6a-4c60-ae69-5d4827dd6d94",
  futuro: "40b81ca0-ae67-41df-8bab-1bbe452786cf",
  visita: "e8ec2bed-a8f1-49f7-a166-403190d89af1",
} as const;

/**
 * Contenidos limpios y sin redundancias para los 14 días completados
 * (3, 4, 11, 12, 14, 15, 16, 17, 18, 19, 20, 21, 22 y 23).
 * Los días originales (1, 2, 5, 6, 7, 8, 9, 10 y 13) se conservan intactos,
 * y el Día 24 queda vacío por indicación expresa.
 */
export const REMAINING_DAYS_SEED: readonly RemainingDaySeed[] = [
  {
    dayNumber: 3,
    title: "Tu propia banda sonora",
    teaser: "Sube el volumen un par de minutos.",
    accent: "#c8a2e8",
    isSpecial: false,
    contents: [
      {
        kind: "experience",
        title: null,
        body: null,
        config: {
          type: "flip_cards",
          subtitle: "Cuatro razones por las que admiro tanto quién eres.",
          hint: "Toca cada tarjeta para descubrirla",
          cards: [
            {
              badge: "Pista 01",
              title: "Tu vocación de obstetra",
              theme: "dreamer",
              front: "Cuidar vidas nuevas exige una valentía que muy pocos entienden.",
              back: "Admiro la paciencia, la entrega y el cariño con los que atiendes cada guardia, incluso cuando el turno parece eterno.",
            },
            {
              badge: "Pista 02",
              title: "Tu temple en el SERUMS",
              theme: "adventurer",
              front: "Dejaste comodidad y rutina atrás para asumir un reto gigante.",
              back: "Estar lejos de casa en tu posta no te frenó: solo dejó más claro lo fuerte, decidida y valiosa que eres.",
            },
            {
              badge: "Pista 03",
              title: "Tu energía y carácter",
              theme: "caporal",
              front: "Entre BTS y pasos de caporal, siempre sabes volver a tu esencia.",
              back: "Pase lo que pase en el día, encuentras la fuerza para levantarte, sonreír y seguir brillando a tu propio ritmo.",
            },
            {
              badge: "Pista 04",
              title: "Tu forma de iluminar",
              theme: "army",
              front: "Tienes una manera única de hacer más bonito todo lo que tocas.",
              back: "Incluso a kilómetros de distancia, escuchar tu voz o saber que estás bien alegra cualquier noche pesada.",
            },
          ],
          finale: {
            headline: "Tu música nunca se apaga",
            message:
              "Que nunca te falten razones para sentirte orgullosa de todo lo que logras.\n\nSiempre tienes a alguien escuchando tu historia desde primera fila.",
            signature: "Con todo mi cariño 💜",
          },
        },
      },
    ],
  },
  {
    dayNumber: 4,
    title: "Pausa para reír",
    teaser: "Cero estrés médico por diez minutos.",
    accent: "#e8c878",
    isSpecial: false,
    contents: [
      {
        kind: "video",
        title: "Habla Good — Momento antiestrés",
        body: null,
        config: {
          provider: "youtube",
          url: "https://www.youtube.com/watch?v=0iemeqcp7bE",
          caption: "Dale play y desconéctate de guardias y papeles por un rato.",
        },
      },
      {
        kind: "message",
        title: null,
        body: "A veces el mejor alivio después de un día pesado en la posta es reírse de cualquier ocurrencia al estilo *Habla Good*. Que este video te regale una buena sonrisa hoy.",
        config: {
          signature: "Tu dosis de buen humor ✨",
        },
      },
    ],
  },
  {
    dayNumber: 11,
    title: "Pieza por pieza",
    teaser: "Como armar cada día lejos de casa.",
    accent: "#a45fe0",
    isSpecial: false,
    contents: [
      {
        kind: "experience",
        title: null,
        body: "Desliza las piezas junto al espacio vacío para armar la foto.",
        config: {
          type: "puzzle",
          difficulty: "easy",
          media: {
            assetId: REAL_MULTIMEDIA_IDS.day11PlazaSquare,
            alt: "Jhoselyn sonriendo de noche en la plaza",
          },
          caption: "Cada día en el SERUMS te acerca un paso más a todo lo lindo que viene.",
        },
      },
    ],
  },
  {
    dayNumber: 12,
    title: "Mitad del camino",
    teaser: "Ya cruzamos la mitad de diciembre.",
    accent: "#e8c878",
    isSpecial: false,
    contents: [
      {
        kind: "link",
        title: null,
        body: null,
        config: {
          provider: "spotify",
          url: "https://open.spotify.com/track/3XYRV7ZSHqIRDG87DKTtry",
          label: "Permission to Dance — BTS",
          description: "Energía morada para recargar el ánimo hoy.",
        },
      },
      {
        kind: "message",
        title: null,
        body: "Doce días quedaron atrás y sigues avanzando con una fuerza admirable.\n\nSube el volumen, respira hondo y celebra cada paso que das lejos de casa.",
        config: {
          signature: "Siempre haciéndote barra 💜",
        },
      },
    ],
  },
  {
    dayNumber: 14,
    title: "La ruleta de los mimos",
    teaser: "Gira y reclama lo que te toque.",
    accent: "#d48ce8",
    isSpecial: false,
    contents: [
      {
        kind: "experience",
        title: null,
        body: null,
        config: {
          type: "roulette",
          message: "Pulsa girar y envíame tu premio directo por WhatsApp.",
          prizes: [
            "Audio de ánimo",
            "Playlist nueva",
            "Postre favorito",
            "Deseo libre",
            "Llamada al salir",
            "Abrazo XXL",
          ],
          whatsappPhone: "51956261852",
        },
      },
    ],
  },
  {
    dayNumber: 15,
    title: "Momentos que guardo",
    teaser: "Pequeñas postales para no olvidar.",
    accent: "#c8a2e8",
    isSpecial: false,
    contents: [
      {
        kind: "message",
        title: null,
        body: "Recuerdos nuestros y tuyos que siempre llevo conmigo: desde el traje morado hasta las salidas que alegran cualquier semana.",
        config: {
          signature: "Cada recuerdo contigo vale oro 💜",
        },
      },
      {
        kind: "gallery",
        title: null,
        body: null,
        config: {
          layout: "carousel",
          items: [
            {
              assetId: REAL_MULTIMEDIA_IDS.caporalesPareja,
              alt: "Juntos vestidos de Caporales en traje morado",
              caption: "Nuestro traje morado de Caporales: pasión y complicidad.",
            },
            {
              assetId: REAL_MULTIMEDIA_IDS.jhosPlazaNoche,
              alt: "Jhoselyn sonriendo de noche frente al monumento",
              caption: "Tu sonrisa iluminando incluso los días largos.",
            },
            {
              assetId: REAL_MULTIMEDIA_IDS.jhosCasaCabeza,
              alt: "Jhoselyn en la casa de cabeza",
              caption: "Contigo hasta poner el mundo de cabeza es divertido.",
            },
            {
              assetId: EXISTING_MEMORY_IDS.visita,
              alt: "Recuerdo especial de visita",
              caption: "Kilómetros que valieron completamente la pena.",
            },
            {
              assetId: EXISTING_MEMORY_IDS.caporalFoto,
              alt: "Pasión por el caporal",
              caption: "Tu fuerza y alegría al bailar.",
            },
            {
              assetId: EXISTING_MEMORY_IDS.viaje,
              alt: "Recuerdo de viaje",
              caption: "Caminos recorridos y aventuras que aún nos faltan.",
            },
            {
              assetId: EXISTING_MEMORY_IDS.futuro,
              alt: "Sueños de obstetricia y futuro",
              caption: "El futuro hermoso que te espera haciendo lo que amas.",
            },
            {
              assetId: EXISTING_MEMORY_IDS.armyAmor,
              alt: "Momento ARMY",
              caption: "Y tu lado ARMY (pero el novio sigo siendo yo 😌💜).",
            },
          ],
        },
      },
    ],
  },
  {
    dayNumber: 16,
    title: "Tu color",
    teaser: "Todo en clave violeta.",
    accent: "#7b2cbf",
    isSpecial: true,
    contents: [
      {
        kind: "experience",
        title: null,
        body: null,
        config: {
          type: "constellation",
          subtitle: "Cinco deseos pensados para lo que viene.",
          constellationName: "Constelación Violeta",
          hint: "Toca cada estrella para encenderla",
          stars: [
            {
              id: "serums",
              label: "Paz en tu SERUMS",
              title: "🩺 Paz en tu SERUMS",
              message:
                "Deseo que cada semana en tu posta se haga más llevadera, con calma en cada guardia y orgullo por todo lo que resuelves.",
              x: 50,
              y: 19,
            },
            {
              id: "caporal",
              label: "Volver a bailar",
              title: "💃 Volver a bailar caporales",
              message:
                "Deseo que apenas cierres esta etapa vuelvas a ponerte el traje y zapatear con esa fuerza tan tuya que hace vibrar la pista.",
              x: 20,
              y: 44,
            },
            {
              id: "obstetra",
              label: "Crecer sin límites",
              title: "🏥 Crecer como obstetra",
              message:
                "Deseo que cada meta profesional que sueñes te traiga reconocimiento y alegría genuina por la gran obstetra que eres.",
              x: 80,
              y: 44,
            },
            {
              id: "army",
              label: "Música que abrace",
              title: "💜 Música que te abrace",
              message:
                "Que nunca te falte una canción de BTS justo cuando necesites respirar hondo, sonreír o sentir calma.",
              x: 28,
              y: 77,
            },
            {
              id: "juntos",
              label: "Ser muy felices",
              title: "✨ Ser feliz juntos",
              message:
                "Y mi deseo favorito: seguir sumando viajes, risas y noches tranquilas donde nunca te falte mi abrazo.",
              x: 72,
              y: 77,
            },
          ],
          finale: {
            headline: "Cinco estrellas brillando por ti",
            message:
              "Borahae significa quererte, confiar en ti y acompañarte por mucho tiempo.\n\nMereces ver cumplidos cada uno de estos cinco deseos y muchos más.",
            signature: "Con todo mi corazón violeta 💜",
          },
        },
      },
    ],
  },
  {
    dayNumber: 17,
    title: "Modo concierto",
    teaser: "Imagina un lightstick encendido para ti.",
    accent: "#a45fe0",
    isSpecial: false,
    contents: [
      {
        kind: "video",
        title: "BTS — Mikrokosmos (Live in Seoul)",
        body: null,
        config: {
          provider: "youtube",
          url: "https://www.youtube.com/watch?v=Iq6RdCTLBd8",
        },
      },
      {
        kind: "message",
        title: null,
        body: "En *Mikrokosmos*, cada persona brilla como una estrella única en medio de la noche. Así luces tú en cada guardia del SERUMS.\n\nNo estás sola: aquí siempre tienes barra desde la distancia.",
        config: {
          signature: "Tu fan número uno 💜",
        },
      },
    ],
  },
  {
    dayNumber: 18,
    title: "Para los días difíciles",
    teaser: "Ábrelo cuando necesites fuerza extra.",
    accent: "#9a55d6",
    isSpecial: false,
    contents: [
      {
        kind: "experience",
        title: null,
        body: null,
        config: {
          type: "reveal",
          label: "Abrir cuando necesites fuerza",
          media: {
            assetId: GENERATED_MEDIA_IDS.day18Reveal,
            alt: "Vela encendida junto a una ventana nevada y flores de lavanda",
          },
          message:
            "Si hoy el turno pesó demasiado o extrañas casa, lee esto despacio:\n\n**No tienes que cargar con todo en un solo día.** Ya demostraste una valentía gigante entregando el corazón por tus pacientes.\n\nRespira hondo, descansa y recuerda lo orgulloso que estoy de ti.",
        },
      },
    ],
  },
  {
    dayNumber: 19,
    title: "Volver a bailar",
    teaser: "La música sigue esperando por tus pasos.",
    accent: "#e8c878",
    isSpecial: false,
    contents: [
      {
        kind: "video",
        title: "Nuestro ensayo de noche",
        body: null,
        config: {
          provider: "file",
          assetId: REAL_MULTIMEDIA_IDS.ensayoBaileJuntos,
          caption: "Las vueltas contigo siempre se quedan en el corazón 💜.",
        },
      },
      {
        kind: "image",
        title: null,
        body: null,
        config: {
          assetId: REAL_MULTIMEDIA_IDS.caporalesPareja,
          alt: "Juntos bailando Caporales con traje morado",
          caption: "Cuando vuelvas a ponerte el traje morado, ahí estaré haciéndote barra.",
        },
      },
      {
        kind: "experience",
        title: null,
        body: null,
        config: {
          type: "coupon",
          title: "Vale por verte bailar caporales",
          description:
            "Válido por acompañarte, aplaudirte y grabarte en primera fila apenas regreses a la pista.",
          recipient: "Jhoselyn",
          options: [
            "💃 Ir a verte bailar en primera fila con barra incluida.",
            "🎶 Acompañarte a ensayos y celebrar con tu comida favorita.",
            "📸 Sesión de fotos y videos luciendo tu traje.",
          ],
          code: "JHOS-CAPORAL-19",
          expires: "Cuando vuelvas a bailar",
          note: "Tu pasión solo está tomando impulso para volver con más fuerza.",
          whatsappPhone: "51956261852",
          autoRedirect: true,
        },
      },
    ],
  },
  {
    dayNumber: 20,
    title: "Lo que admiro de ti",
    teaser: "No siempre te lo dicen suficiente.",
    accent: "#c8a2e8",
    isSpecial: false,
    contents: [
      {
        kind: "message",
        title: null,
        body: "Dejaste tu ciudad y tu rutina para hacer el SERUMS y cuidar a mujeres, bebés y familias que confían en tus manos. No cualquiera tiene ese temple, esa dulzura y esa entereza para levantarse temprano incluso cuando el cuerpo pide una pausa.\n\n**Admiro profundamente a la mujer fuerte, sensible y capaz que eres.**",
        config: {
          signature: "Con todo mi orgullo 💜",
        },
      },
    ],
  },
  {
    dayNumber: 21,
    title: "Último rompecabezas",
    teaser: "Un reto un poco más difícil.",
    accent: "#7b2cbf",
    isSpecial: false,
    contents: [
      {
        kind: "experience",
        title: null,
        body: "Ármalo paso a paso (4×4) para descubrir uno de nuestros recuerdos favoritos.",
        config: {
          type: "puzzle",
          difficulty: "normal",
          media: {
            assetId: REAL_MULTIMEDIA_IDS.day21CaporalesSquare,
            alt: "Nosotros dos bailando Caporales en traje morado",
          },
          caption: "Entre pasos, sonrisas y abrazos: siempre un gran equipo.",
        },
      },
    ],
  },
  {
    dayNumber: 22,
    title: "Diciembre en calma",
    teaser: "Falta muy poco para el cierre.",
    accent: "#9a55d6",
    isSpecial: false,
    contents: [
      {
        kind: "video",
        title: "V (BTS) — Winter Bear",
        body: null,
        config: {
          provider: "youtube",
          url: "https://www.youtube.com/watch?v=pk7ESz6vtyA",
        },
      },
      {
        kind: "message",
        title: null,
        body: "Hoy no hay juegos ni pruebas: solo una melodía tibia para abrigar la noche y recordarte que pienso en ti en esta recta final del año.",
        config: {
          signature: "Descansa bonito 🌙",
        },
      },
    ],
  },
  {
    dayNumber: 23,
    title: "La víspera",
    teaser: "Mañana se abre la última puerta.",
    accent: "#e8c878",
    isSpecial: false,
    contents: [
      {
        kind: "video",
        title: "Tu sonrisa entre luces de Navidad",
        body: null,
        config: {
          provider: "file",
          assetId: REAL_MULTIMEDIA_IDS.huancayoFelizNavidad,
          caption: "Esa sonrisa en Huancayo vale todas las navidades ✨.",
        },
      },
      {
        kind: "video",
        title: "Caminando bajo las luces",
        body: null,
        config: {
          provider: "file",
          assetId: REAL_MULTIMEDIA_IDS.huancayoLucesNavidad,
        },
      },
      {
        kind: "message",
        title: null,
        body: "Quise guardar aquí esa noche navideña en Huancayo para agradecerte por haber compartido conmigo estos 23 días, tus sonrisas y todo el esfuerzo de este año.",
        config: {
          signature: "Mañana te espera el cierre ✨",
        },
      },
    ],
  },
];
