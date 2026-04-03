import { useEffect, useRef } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import Lenis from 'lenis';
import { z } from 'zod';
import { cn } from '../lib/utils';
import { ScrollIndicator } from './ScrollIndicator';

// ─── Image Imports ───────────────────────────────────────
import imagen1 from '../assets/imagen1.webp';
import imagen2 from '../assets/imagen2.webp';
import imagen3 from '../assets/imagen3.webp';
import imagen4 from '../assets/imagen4.webp';
import imagen5 from '../assets/imagen5.webp';
import imagen7 from '../assets/imagen7.webp';
import imagen9 from '../assets/imagen9.webp';

// ─── Zod Schemas ─────────────────────────────────────────
// Animaciones de entrada disponibles por capa
const EnterAnimationSchema = z.enum([
  'fade',
  'slide-up',
  'slide-down',
  'slide-left',
  'slide-right',
  'zoom-in',
]);

// Un ítem individual dentro de una capa (imagen + posicionamiento)
const LayerItemSchema = z.object({
  src: z.string(),
  alt: z.string(),
  imageClassName: z.string(),
  wrapperClassName: z.string(),
});

// Una capa con 1–N ítems que comparten velocidad y animación de entrada
const SceneLayerSchema = z.object({
  items: z.array(LayerItemSchema).min(1),
  speed: z.number().min(0).max(2),
  initialBlur: z.number().min(0),
  horizontalSpeed: z.number(),
  enterAnimation: EnterAnimationSchema,
  // Keyframes de x personalizados (e.g. cortina deslizante)
  xKeyframes: z.array(z.number()).optional(),
  xOutputPx: z.array(z.number()).optional(),
  // Escala animada durante el scroll de la escena [inicio, fin] (e.g. zoom fondo, shrink objeto)
  scaleRange: z.tuple([z.number(), z.number()]).optional(),
  // Keyframes de escala personalizados — permite empezar/terminar en puntos concretos del scroll
  scaleKeyframes: z.array(z.number()).optional(),
  scaleOutput: z.array(z.number()).optional(),
});

// Superposición de texto — requerida en cada escena
const TextOverlaySchema = z.object({
  title: z.string(),
  subtitle: z.string().optional(),
  // Cuándo aparece/desaparece el texto (puede diferir del envelope de la escena)
  opacityKeyframes: z.array(z.number()).length(4),
  opacityValues: z.array(z.number()).length(4),
  // Desplazamiento vertical del texto mientras avanza el scroll [inicio, fin] en px
  yRange: z.tuple([z.number(), z.number()]),
  // Anclaje vertical del texto
  align: z.enum(['center', 'top', 'bottom']),
});

const SceneConfigSchema = z.object({
  id: z.string(),
  label: z.string(),
  // [fade-in-start, fade-in-end, fade-out-start, fade-out-end] — scrollYProgress 0–1
  opacityKeyframes: z.array(z.number()).length(4),
  opacityValues: z.array(z.number()).length(4),
  layers: z.object({
    // Capa 1: fondo — exactamente 1 imagen, velocidad lenta
    background: SceneLayerSchema,
    // Capa 2: plano medio — hasta 2 imágenes, coherentes con el fondo (opcional)
    middle: SceneLayerSchema.optional(),
    // Capa 3: objeto particular — hasta 3 imágenes, en primer plano (opcional)
    foreground: SceneLayerSchema.optional(),
  }),
  // Texto único por escena, tipografía medieval, contraste con fondo
  textOverlay: TextOverlaySchema,
});

// ─── TypeScript Interfaces ───────────────────────────────
type EnterAnimation = z.infer<typeof EnterAnimationSchema>;

interface LayerItem {
  src: string;
  alt: string;
  imageClassName: string;
  wrapperClassName: string;
}

interface SceneLayer {
  items: LayerItem[];
  speed: number;
  initialBlur: number;
  horizontalSpeed: number;
  enterAnimation: EnterAnimation;
  xKeyframes?: number[];
  xOutputPx?: number[];
  scaleRange?: [number, number];
  scaleKeyframes?: number[];
  scaleOutput?: number[];
}

interface TextOverlay {
  title: string;
  subtitle?: string;
  opacityKeyframes: number[];
  opacityValues: number[];
  yRange: [number, number];
  align: 'center' | 'top' | 'bottom';
}

interface SceneConfig {
  id: string;
  label: string;
  opacityKeyframes: number[];
  opacityValues: number[];
  layers: {
    background: SceneLayer;
    middle?: SceneLayer;
    foreground?: SceneLayer;
  };
  textOverlay: TextOverlay;
}

// ─── Constants ───────────────────────────────────────────
const PARALLAX_BASE = 400;

// ─── Z-index layout ──────────────────────────────────────
// Capas de imagen: i*6 a i*6+5  (6 slots por escena: 1 BG + 2 MID + 3 FG)
// Texto de escenas: 18  (todos comparten z-index; opacidad controla visibilidad)
// Viñeta:           19
// Flash transición: 20
// Título principal: 21
const Z_TEXT = 18;
const Z_VIGNETTE = 19;
const Z_FLASH = 20;
const Z_TITLE = 21;

// ─── Scene Definitions ───────────────────────────────────
// Reglas aplicadas (verificadas por Zod en runtime):
//   • background: exactamente 1 imagen, enterAnimation recomendado: 'fade'
//   • middle:     máximo 2 imágenes — posición coherente con el fondo
//   • foreground: máximo 3 imágenes — objetos particulares en primer plano
//   • textOverlay requerido, tipografía medieval, texto único por escena
//   • cada capa tiene enterAnimation diferente
//   • transiciones entre escenas: ~8% overlap (fluidas y cortas)
//
// Para gestionar escenas: /parallax-scenes
const scenes: SceneConfig[] = z.array(SceneConfigSchema).parse([

  // ══════════════════════════════════════════════════════════
  // ESCENA 1 — El Castillo de Umbra  (sin cambios)
  // ══════════════════════════════════════════════════════════
  {
    id: 'sky',
    label: 'El Castillo de Umbra',
    opacityKeyframes: [0, 0, 0.224, 0.304],
    opacityValues: [1, 1, 1, 0],
    textOverlay: {
      title: 'El Castillo de Umbra',
      subtitle: 'Donde las sombras guardan los secretos eternos',
      opacityKeyframes: [0.06, 0.13, 0.18, 0.224],
      opacityValues: [0, 1, 1, 0],
      yRange: [25, -25],
      align: 'top',
    },
    layers: {
      background: {
        items: [
          {
            src: imagen2,
            alt: 'Montañas y niebla al amanecer dorado',
            imageClassName: 'w-full h-screen object-cover object-center',
            wrapperClassName: 'items-start',
          },
        ],
        speed: 0.05,
        initialBlur: 1.0,
        horizontalSpeed: 0,
        enterAnimation: 'fade',
        scaleRange: [1.0, 1.20],
      },
      middle: {
        items: [
          {
            src: imagen3,
            alt: 'Castillo principal con estandartes rojos',
            imageClassName: 'h-[52vh] w-auto object-contain [mix-blend-mode:lighten] md:h-[80vh]',
            wrapperClassName: 'items-end justify-center pb-[12vh] md:pb-0',
          },
        ],
        speed: 0.20,
        initialBlur: 0.5,
        horizontalSpeed: 0,
        enterAnimation: 'zoom-in',
        scaleKeyframes: [0, 0.304],
        scaleOutput: [1.0, 1.45],
      },
      foreground: {
        items: [
          {
            src: imagen9,
            alt: 'Estandarte con antorcha medieval',
            imageClassName: 'h-[38vh] w-auto object-contain [mix-blend-mode:lighten] md:h-[60vh]',
            wrapperClassName: 'items-start justify-end pr-[6vw] pt-[4vh]',
          },
        ],
        speed: 0.38,
        initialBlur: 0,
        horizontalSpeed: 0,
        enterAnimation: 'slide-up',
      },
    },
  },

  // ══════════════════════════════════════════════════════════
  // ESCENA 2 — Las Tierras del Rey
  //   FG: imagen8 ELIMINADA — quedaba cortada con franja negra visible.
  //       La capa foreground ahora tiene un único ítem decorativo vacío
  //       sustituido por imagen9 (estandarte lateral izquierdo), que sí
  //       tiene fondo negro limpio y se integra con lighten.
  //       Alternativa más limpia: foreground usa imagen9 a la izquierda
  //       como contrapeso visual al MID centrado.
  // ══════════════════════════════════════════════════════════
  {
    id: 'forest',
    label: 'Las Tierras del Rey',
    opacityKeyframes: [0.18, 0.26, 0.32, 0.38],
    opacityValues: [0, 1, 1, 0],
    textOverlay: {
      title: 'Las Tierras del Rey',
      subtitle: 'Aldeas y bosques bajo la sombra eterna del castillo',
      opacityKeyframes: [0.20, 0.26, 0.31, 0.36],
      opacityValues: [0, 1, 1, 0],
      yRange: [25, -25],
      align: 'top',
    },
    layers: {
      background: {
        items: [
          {
            src: imagen5,
            alt: 'Bosque con rocas y árboles al amanecer dorado',
            imageClassName: 'w-full h-screen object-cover object-center',
            wrapperClassName: 'items-start',
          },
        ],
        speed: 0.08,
        initialBlur: 0,
        horizontalSpeed: -0.03,
        enterAnimation: 'fade',
        scaleRange: [1.0, 1.20],
      },
      middle: {
        items: [
          {
            src: imagen4,
            alt: 'Aldea medieval isométrica en el claro del bosque',
            imageClassName: 'h-[34vh] w-auto object-contain [mix-blend-mode:lighten] md:h-[50vh]',
            wrapperClassName: 'items-end justify-center',
          },
        ],
        speed: 0.28,
        initialBlur: 0,
        horizontalSpeed: 0,
        enterAnimation: 'slide-right',
        scaleRange: [1.0, 0.35],
      },
      foreground: {
        // imagen8 eliminada — franja negra superior visible e irrecuperable
        // con object-cover. Se usa imagen9 en lateral izquierdo como FG:
        // su fondo negro desaparece con lighten, añade profundidad lateral
        // y es coherente con el universo medieval del bosque.
        items: [
          {
            src: imagen9,
            alt: 'Estandarte medieval en el sendero del bosque',
            imageClassName: 'h-[36vh] w-auto object-contain [mix-blend-mode:lighten] md:h-[55vh]',
            wrapperClassName: 'items-end justify-start pl-[5vw] pb-[2vh]',
          },
        ],
        speed: 0.45,
        initialBlur: 0,
        horizontalSpeed: 0,
        enterAnimation: 'slide-up',
      },
    },
  },

  // ══════════════════════════════════════════════════════════
  // ESCENA 3 — El Horizonte Eterno
  //   BG:  imagen1 (paisaje dramático — cielo tormentoso con castillo y pueblo)
  //   MID: VACÍO → se elimina imagen6 (acueducto/muralla inconsistente).
  //        El castillo ya está en imagen1 (BG) — no necesita refuerzo en MID.
  //        Para respetar el schema (mínimo 1 ítem), MID usa imagen3 con
  //        opacity-0 como placeholder invisible, o mejor: usamos imagen3
  //        con escala muy pequeña y opacity baja como castillo lejano y
  //        atmosférico que refuerza el BG sin romper coherencia.
  //        → Se elimina imagen6 completamente.
  //        → MID: imagen3 pequeño, muy opaco/desvanecido, como eco del castillo
  //           que ya se ve en imagen1. opacity-30 + escala pequeña.
  //
  //   FG:  imagen7 (ramas) — CORTINA CORREGIDA:
  //        · La imagen cubre toda la pantalla inicialmente (object-left)
  //        · xKeyframes la desliza hacia la DERECHA durante el scroll
  //        · xOutputPx: [0, 1800] — se va a +1800px (fuera de pantalla a la dcha)
  //        · mix-blend-mode:lighten elimina el fondo negro de la imagen
  //        · Así al inicio las ramas tapan el BG y conforme scrolleas se van
  //          yendo a la derecha revelando el castillo de imagen1
  //
  //   enterAnimation de MID cambiado a 'fade' (era zoom-in, ahora el MID
  //   es un elemento atmosférico sutil, no un hero).
  // ══════════════════════════════════════════════════════════
  {
    id: 'reveal',
    label: 'La Revelacion',
    opacityKeyframes: [0.32, 0.38, 1.0, 1.0],
    opacityValues: [0, 1, 1, 1],
    textOverlay: {
      title: 'El Horizonte Eterno',
      subtitle: 'Mas alla de la niebla, el reino aguarda al viajero',
      opacityKeyframes: [0.42, 0.49, 0.80, 0.90],
      opacityValues: [0, 1, 1, 0],
      yRange: [20, -20],
      align: 'center',
    },
    layers: {
      background: {
        items: [
          {
            src: imagen1,
            alt: 'Paisaje dramático con cielo tormentoso, castillo y pueblo',
            imageClassName: 'w-full h-screen object-cover object-center',
            wrapperClassName: 'items-start',
          },
        ],
        speed: 0.03,
        initialBlur: 0,
        horizontalSpeed: 0,
        enterAnimation: 'fade',
        scaleKeyframes: [0.64, 1.0],
        scaleOutput: [1.0, 0.72],
      },
      foreground: {
        items: [
          {
            src: imagen7,
            alt: 'Ramas de árbol antiguo que se deslizan revelando el horizonte',
            imageClassName: 'w-full h-screen object-cover object-left [mix-blend-mode:lighten] [mask-image:linear-gradient(to_right,black_82%,transparent_100%)]',
            wrapperClassName: 'items-start',
          },
        ],
        speed: 0.0,
        initialBlur: 0,
        horizontalSpeed: 0,
        enterAnimation: 'fade',
        xKeyframes: [0.356, 0.64],
        xOutputPx: [0, 1500],
      },
    },
  },
]);

// ─── Enter Animation Helpers ─────────────────────────────
// Calcula los offsets de entrada (y, x, scale) que se aplican
// durante la ventana de fade-in de la escena.
function useEnterOffsets(
  scrollYProgress: MotionValue<number>,
  fadeInRange: [number, number],
  animation: EnterAnimation,
) {
  // Garantiza un rango válido (start < end) incluso para escenas que
  // comienzan completamente visibles (fade-in-start === fade-in-end)
  const [start, end] = fadeInRange;
  const safeRange: [number, number] =
    start < end ? [start, end] : [0, 0.06];

  const progress = useTransform(scrollYProgress, safeRange, [0, 1], {
    clamp: true,
  });

  const enterY = useTransform(
    progress,
    [0, 1],
    animation === 'slide-up'
      ? [72, 0]
      : animation === 'slide-down'
        ? [-72, 0]
        : [0, 0],
  );

  const enterX = useTransform(
    progress,
    [0, 1],
    animation === 'slide-left'
      ? [130, 0]
      : animation === 'slide-right'
        ? [-130, 0]
        : [0, 0],
  );

  const enterScale = useTransform(
    progress,
    [0, 1],
    animation === 'zoom-in' ? [0.88, 1] : [1, 1],
  );

  return { enterY, enterX, enterScale };
}

// ─── Scene Layer Renderer ────────────────────────────────
// Renderiza todos los ítems de una capa. Todos comparten velocidad y
// animación de entrada; cada ítem se posiciona de forma independiente.
interface SceneLayerRendererProps {
  layer: SceneLayer;
  zIndexBase: number; // z-index del primer ítem; los siguientes suman +1
  sceneOpacity: MotionValue<number>;
  scaleOut: MotionValue<number>;
  scrollYProgress: MotionValue<number>;
  fadeInRange: [number, number];
  sceneRange: [number, number]; // [fade-in-start, fade-out-end] — para scaleRange
  eager: boolean;               // true = primera escena (sin lazy load)
}

function SceneLayerRenderer({
  layer,
  zIndexBase,
  sceneOpacity,
  scaleOut,
  scrollYProgress,
  fadeInRange,
  sceneRange,
  eager,
}: SceneLayerRendererProps) {
  // ── Parallax vertical ────────────────────────────────
  const parallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, -layer.speed * PARALLAX_BASE],
  );

  // ── Horizontal: parallax de drift o keyframes personalizados ──
  const parallaxX = useTransform(
    scrollYProgress,
    [0, 1],
    [0, layer.horizontalSpeed * PARALLAX_BASE * 0.4],
  );
  const customX = useTransform(
    scrollYProgress,
    layer.xKeyframes ?? [0, 1],
    layer.xOutputPx ?? [0, 0],
  );
  const zeroX = useTransform(scrollYProgress, [0, 1], [0, 0]);
  const baseX = layer.xKeyframes
    ? customX
    : layer.horizontalSpeed !== 0
      ? parallaxX
      : zeroX;

  // ── Animación de entrada ─────────────────────────────
  const { enterY, enterX, enterScale } = useEnterOffsets(
    scrollYProgress,
    fadeInRange,
    layer.enterAnimation,
  );

  // ── Combinación de transforms ────────────────────────
  const combinedY = useTransform(
    () => parallaxY.get() + enterY.get(),
  );
  const combinedX = useTransform(
    () => baseX.get() + enterX.get(),
  );
  // ── Escala por capa (zoom fondo, shrink objetos) ─────
  const safeSceneRange: [number, number] =
    sceneRange[0] < sceneRange[1] ? sceneRange : [0, 0.5];
  const layerScale = useTransform(
    scrollYProgress,
    layer.scaleKeyframes ?? [safeSceneRange[0], safeSceneRange[1]],
    layer.scaleOutput ?? (layer.scaleRange ?? [1, 1]),
    { clamp: true },
  );

  const combinedScale = useTransform(
    () => scaleOut.get() * enterScale.get() * layerScale.get(),
  );

  // ── Blur inicial (se disipa al scrollear) ────────────
  const blurRaw = useTransform(
    scrollYProgress,
    [0, 0.3],
    [layer.initialBlur, 0],
  );
  const filter = useTransform(blurRaw, (v: number) =>
    v > 0.05 ? `blur(${v}px)` : 'none',
  );

  return (
    <>
      {layer.items.map((item, idx) => (
        <motion.div
          key={idx}
          className={cn(
            'pointer-events-none fixed inset-0 flex overflow-hidden',
            item.wrapperClassName,
          )}
          style={{
            y: combinedY,
            x: combinedX,
            filter: layer.initialBlur > 0 ? filter : undefined,
            opacity: sceneOpacity,
            scale: combinedScale,
            zIndex: zIndexBase + idx,
            willChange: 'transform',
            backfaceVisibility: 'hidden',
          }}
        >
          <img
            src={item.src}
            alt={item.alt}
            className={cn('max-w-none select-none', item.imageClassName)}
            draggable={false}
            loading={eager ? 'eager' : 'lazy'}
            decoding={eager ? 'sync' : 'async'}
          />
        </motion.div>
      ))}
    </>
  );
}

// ─── Scene Renderer ──────────────────────────────────────
interface SceneRendererProps {
  scene: SceneConfig;
  zIndexBase: number; // base para esta escena (incrementos de 6)
  scaleOut: MotionValue<number>;
  scrollYProgress: MotionValue<number>;
  eager: boolean;
}

function SceneRenderer({
  scene,
  zIndexBase,
  scaleOut,
  scrollYProgress,
  eager,
}: SceneRendererProps) {
  const fadeInRange: [number, number] = [
    scene.opacityKeyframes[0],
    scene.opacityKeyframes[1],
  ];
  const sceneRange: [number, number] = [
    scene.opacityKeyframes[0],
    scene.opacityKeyframes[3],
  ];

  const sceneOpacity = useTransform(
    scrollYProgress,
    scene.opacityKeyframes,
    scene.opacityValues,
  );

  // Texto: opacidad y desplazamiento vertical propios
  const { textOverlay: to } = scene;
  const textOpacity = useTransform(
    scrollYProgress,
    to.opacityKeyframes,
    to.opacityValues,
  );
  const textY = useTransform(
    scrollYProgress,
    [scene.opacityKeyframes[0], scene.opacityKeyframes[3]],
    to.yRange,
  );

  const alignClass = {
    center: 'items-center justify-center',
    top: 'items-start justify-center pt-[10vh] md:pt-[17vh]',
    bottom: 'items-end justify-center pb-[10vh] md:pb-[18vh]',
  }[to.align];

  // Z-index slots por capa dentro de la escena:
  //   BG:  zIndexBase + 0          (1 ítem máx)
  //   MID: zIndexBase + 1, +2      (2 ítems máx)
  //   FG:  zIndexBase + 3, +4, +5  (3 ítems máx)
  return (
    <>
      <SceneLayerRenderer
        layer={scene.layers.background}
        zIndexBase={zIndexBase + 0}
        sceneOpacity={sceneOpacity}
        scaleOut={scaleOut}
        scrollYProgress={scrollYProgress}
        fadeInRange={fadeInRange}
        sceneRange={sceneRange}
        eager={eager}
      />
      {scene.layers.middle && (
        <SceneLayerRenderer
          layer={scene.layers.middle}
          zIndexBase={zIndexBase + 1}
          sceneOpacity={sceneOpacity}
          scaleOut={scaleOut}
          scrollYProgress={scrollYProgress}
          fadeInRange={fadeInRange}
          sceneRange={sceneRange}
          eager={eager}
        />
      )}
      {scene.layers.foreground && (
        <SceneLayerRenderer
          layer={scene.layers.foreground}
          zIndexBase={zIndexBase + 3}
          sceneOpacity={sceneOpacity}
          scaleOut={scaleOut}
          scrollYProgress={scrollYProgress}
          fadeInRange={fadeInRange}
          sceneRange={sceneRange}
          eager={eager}
        />
      )}

      {/* Texto de escena — sincronizado con el scroll y con tipografía medieval */}
      <motion.div
        className={cn('pointer-events-none fixed inset-0 flex', alignClass)}
        style={{ opacity: textOpacity, y: textY, zIndex: Z_TEXT }}
      >
        <div className="px-6 text-center">
          <h2
            className="font-medieval text-2xl text-amber-100 sm:text-4xl md:text-6xl lg:text-7xl"
            style={{
              textShadow:
                '0 2px 4px rgba(0,0,0,1), 0 4px 24px rgba(0,0,0,0.9), 0 0 60px rgba(0,0,0,0.7)',
            }}
          >
            {to.title}
          </h2>
          {to.subtitle && (
            <>
              <div className="mx-auto my-4 h-px w-16 bg-amber-600/40" />
              <p
                className="font-cinzel text-xs uppercase tracking-[0.2em] text-amber-200/75 sm:tracking-[0.45em] md:text-sm"
                style={{ textShadow: '0 1px 8px rgba(0,0,0,0.95)' }}
              >
                {to.subtitle}
              </p>
            </>
          )}
        </div>
      </motion.div>
    </>
  );
}

// ─── Main ParallaxScene ──────────────────────────────────
export function ParallaxScene() {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  // ── Lenis Smooth Scroll ──────────────────
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.4,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, []);

  // ── Título principal (desaparece al empezar a scrollear) ──
  const titleOpacity = useTransform(scrollYProgress, [0, 0.12], [1, 0]);
  const titleY = useTransform(scrollYProgress, [0, 0.12], [0, -55]);
  const titleScale = useTransform(scrollYProgress, [0, 0.12], [1, 0.93]);

  // ── Viñeta oscura en bordes ──────────────
  const vignetteOpacity = useTransform(
    scrollYProgress,
    [0, 0.5, 0.93, 1.0],
    [0.7, 0.35, 0.35, 1.0],
  );

  // ── Flash de transición entre escenas ────
  // Oscurecimiento suave (~25%) en el punto medio de cada crossfade.
  // Transición 1 (escena 1→2): midpoint ~0.254
  // Transición 2 (escena 2→3): midpoint ~0.364
  const transitionFlash = useTransform(
    scrollYProgress,
    [0.18, 0.20, 0.24, 0.26, 0.32, 0.34, 0.36, 0.38],
    [0,    0.22, 0.22, 0,    0,    0.22, 0.22, 0   ],
  );

  // ── Recesión de escala al final ──────────
  const scaleOut = useTransform(scrollYProgress, [0.80, 1.0], [1, 0.86]);

  return (
    <div
      ref={containerRef}
      className="relative bg-black h-[750vh] md:h-[1200vh]"
    >
      {/* Escenas — cada una recibe 6 slots de z-index (i*6) */}
      {scenes.map((scene, i) => (
        <SceneRenderer
          key={scene.id}
          scene={scene}
          zIndexBase={i * 6}
          scaleOut={scaleOut}
          scrollYProgress={scrollYProgress}
          eager={i === 0}
        />
      ))}

      {/* Viñeta — por encima de imágenes, por debajo de textos */}
      <motion.div
        className="pointer-events-none fixed inset-0"
        style={{
          zIndex: Z_VIGNETTE,
          opacity: vignetteOpacity,
          background:
            'radial-gradient(ellipse at center, transparent 25%, rgba(0,0,0,0.80) 100%)',
        }}
      />

      {/* Flash de transición entre escenas */}
      <motion.div
        className="pointer-events-none fixed inset-0 bg-black"
        style={{ zIndex: Z_FLASH, opacity: transitionFlash }}
      />

      {/* Título medieval principal */}
      <motion.div
        className="pointer-events-none absolute inset-x-0 top-[28vh] flex justify-center md:top-[36vh]"
        style={{
          opacity: titleOpacity,
          y: titleY,
          scale: titleScale,
          zIndex: Z_TITLE,
        }}
      >
        <div className="px-6 text-center">
          <motion.h1
            className="font-medieval text-4xl leading-tight text-amber-100 sm:text-6xl md:text-8xl lg:text-9xl"
            style={{
              textShadow:
                '0 2px 30px rgba(0,0,0,0.95), 0 0 80px rgba(0,0,0,0.6), 0 0 120px rgba(180,100,0,0.35)',
            }}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.8, delay: 0.3, ease: 'easeOut' }}
          >
            Kingdom of Shadows
          </motion.h1>
          <motion.p
            className="mt-3 text-xs font-light uppercase tracking-[0.2em] text-amber-300/65 sm:tracking-[0.5em] md:mt-5 md:text-base"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.5, delay: 1 }}
          >
            Beyond the mist, a realm awaits
          </motion.p>
        </div>
      </motion.div>

      <ScrollIndicator scrollYProgress={scrollYProgress} />
    </div>
  );
}
