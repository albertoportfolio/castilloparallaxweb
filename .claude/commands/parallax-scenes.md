# /parallax-scenes — Gestionar escenas del parallax

Este comando gestiona la composición de escenas en `src/components/ParallaxScene.tsx`.

> **Responsive:** al añadir o modificar cualquier escena, aplicar siempre los patrones de `/responsive-mobile`. Cargar esa skill junto con ésta.

---

## Reglas fundamentales (validadas por Zod en runtime)

### Capas por escena — background obligatorio, middle y foreground opcionales

| Capa | Campo | Ítems | Velocidad parallax | Descripción |
|------|-------|-------|--------------------|-------------|
| 1 | `background` | **exactamente 1** | lenta: 0.03–0.12 | Fondo completo — cielo, bosque, paisaje. **Obligatorio.** |
| 2 | `middle` | **máximo 2** | media: 0.15–0.35 | Objeto medio — castillo, pueblo, ruinas. **Opcional.** |
| 3 | `foreground` | **máximo 3** | rápida: 0.38–0.60 | Objeto particular — estandarte, ramas, rocas. **Opcional.** |

**Coherencia posicional:** las imágenes de `middle` y `foreground` deben tener sentido dentro del `background`. Ejemplo: si el fondo es un bosque, el middle podría ser un pueblo en el claro del bosque, y el foreground podría ser rocas + ramas en primer plano.

### Animación de entrada — cada capa diferente

Cada capa tiene un campo `enterAnimation` que determina cómo aparece al entrar en la escena:

| Valor | Efecto |
|-------|--------|
| `'fade'` | Solo opacidad, sin transform (recomendado para fondos) |
| `'slide-up'` | Sube desde +72px hasta su posición |
| `'slide-down'` | Baja desde -72px hasta su posición |
| `'slide-left'` | Entra desde +130px (desde la derecha) |
| `'slide-right'` | Entra desde -130px (desde la izquierda) |
| `'zoom-in'` | Escala de 0.88 → 1 |

**Regla:** las 3 capas de cada escena deben tener `enterAnimation` diferente. Ejemplo válido: `BG=fade`, `MID=zoom-in`, `FG=slide-up`.

### Texto por escena — requerido, único, medieval

- **Exactamente 1 `textOverlay` por escena** — campo requerido (no opcional).
- **Texto único** — cada escena tiene un título diferente.
- **Tipografía:** título con `font-medieval`, subtítulo con `font-cinzel`.
- **Contraste:** texto `text-amber-100` con `textShadow` oscuro fuerte. El texto siempre debe ser legible sobre el fondo.
- El texto tiene su **propio timeline de opacidad** (`opacityKeyframes`/`opacityValues`) que puede diferir del envelope de la escena.
- El texto se **desplaza verticalmente** con el scroll (`yRange: [inicio, fin]` en px).

### Transiciones entre escenas — fluidas y cortas

- **Overlap de ~8%** entre fade-out de una escena y fade-in de la siguiente.
- El `transitionFlash` en `ParallaxScene` añade un oscurecimiento suave (~22%) en el punto medio de cada crossfade.
- Ejemplo de timings para 3 escenas:
  - Escena 1: `[0, 0, 0.40, 0.48]`
  - Escena 2: `[0.40, 0.48, 0.68, 0.76]`
  - Escena 3: `[0.68, 0.76, 0.94, 1.00]`

---

## Estructura de datos

```typescript
// Ítem individual dentro de una capa
interface LayerItem {
  src: string;          // import de imagen
  alt: string;
  imageClassName: string;   // tamaño y ajuste de la imagen
  wrapperClassName: string; // posicionamiento (fixed inset-0 flex ...)
}

// Capa de la escena
interface SceneLayer {
  items: LayerItem[];          // 1 para BG, ≤2 para MID, ≤3 para FG
  speed: number;               // velocidad parallax (0–2)
  initialBlur: number;         // blur inicial en px (se disipa al scrollear)
  horizontalSpeed: number;     // drift horizontal (0 = sin drift)
  enterAnimation: EnterAnimation;
  xKeyframes?: number[];       // keyframes personalizados de x (e.g. cortina)
  xOutputPx?: number[];        // posiciones x en px para los keyframes
  scaleRange?: [number, number]; // escala animada durante el scroll [inicio, fin]
                                 // e.g. [1.0, 1.20] = zoom in fondo
                                 // e.g. [1.0, 0.35] = objeto que se aleja
}

// Texto de la escena
interface TextOverlay {
  title: string;
  subtitle?: string;
  opacityKeyframes: [number, number, number, number]; // [in-start, in-end, out-start, out-end]
  opacityValues: [number, number, number, number];    // típicamente [0, 1, 1, 0]
  yRange: [number, number];    // desplazamiento Y en px [inicio-scroll, fin-scroll]
  align: 'center' | 'top' | 'bottom';
}
```

---

## Qué hace este comando

1. **Lee** `src/components/ParallaxScene.tsx` y muestra la distribución actual:

   | Escena | BG | MID (ítems) | FG (ítems) | Enter BG/MID/FG | Texto | Scroll |
   |--------|----|-------------|------------|-----------------|-------|--------|
   | sky    | imagen1 | imagen2 + imagen3 | imagen9 | fade/zoom-in/slide-up | "El Castillo..." | 0→48% |
   | forest | imagen5 | imagen4 | imagen6 + imagen8 | fade/slide-right/slide-up | "Las Tierras..." | 40→76% |
   | reveal | imagen1 | imagen3 | imagen7 | fade/zoom-in/slide-down | "El Horizonte..." | 68→100% |

2. **Pregunta** qué se quiere cambiar:
   - Reasignar imágenes entre escenas/capas/ítems
   - Ajustar timings de fade (`opacityKeyframes`)
   - Cambiar `enterAnimation` de una capa
   - Modificar texto, subtítulo, alineación o yRange de un `textOverlay`
   - Cambiar tamaño/posición de un ítem (`imageClassName` / `wrapperClassName`)
   - Añadir o eliminar una escena completa
   - Añadir un ítem a MID o FG

3. **Valida** que los cambios respetan las reglas:
   - BG tiene exactamente 1 ítem (obligatorio)
   - MID tiene ≤2 ítems (omitirlo elimina la capa)
   - FG tiene ≤3 ítems (omitirlo elimina la capa)
   - Las capas presentes tienen `enterAnimation` diferente entre sí
   - Hay exactamente 1 `textOverlay` por escena
   - Los timings de transición son breves (~8% overlap)
   - Las imágenes de MID y FG tienen coherencia posicional con el BG
   - `scaleRange` en BG para zoom: `[1.0, 1.20]`; en MID/FG para alejamiento: `[1.0, 0.35]`

4. **Aplica los cambios** editando únicamente el array `scenes` en el archivo.

---

## Referencia de imágenes disponibles

| Variable  | Contenido                    | Dimensiones | Uso típico |
|-----------|------------------------------|-------------|------------|
| imagen1   | Cielo tormentoso             | 1920×1080   | BG sky / reveal |
| imagen2   | Montañas y niebla            | 1920×1200   | MID (detrás de castillo) |
| imagen3   | Castillo principal           | 1200×900    | MID (hero) / MID reveal |
| imagen4   | Casas medievales             | 800×800     | MID pueblo |
| imagen5   | Bosque panorámico            | 2200×1000   | BG forest |
| imagen6   | Muralla / muro               | 1920×600    | FG (franja base) |
| imagen7   | Ramas superiores             | 1920×1400   | FG (cortina) / FG frame |
| imagen8   | Rocas / suelo                | 2560×1500   | FG (primer plano suelo) |
| imagen9   | Estandarte medieval          | 600×1200    | FG lateral / MID detalle |

---

## Clases útiles por tipo de imagen

**Fondos completos:**
```
imageClassName:   "w-full h-screen object-cover"
wrapperClassName: "items-start"
```

**Franja inferior ancha (muralla, rocas):**
```
imageClassName:   "w-full h-[28vh] object-cover object-top"
wrapperClassName: "items-end"
```

**Elemento central anclado abajo (castillo, pueblo):**
```
imageClassName:   "h-[85vh] w-auto object-contain"
wrapperClassName: "items-end justify-center pb-[2vh]"
```

**Elemento lateral derecho (estandarte, torre):**
```
imageClassName:   "h-[58vh] w-auto object-contain"
wrapperClassName: "items-start justify-end pr-[6vw] pt-[2vh]"
```

**Marco superior (ramas, arco):**
```
imageClassName:   "w-full h-[48vh] object-cover object-top"
wrapperClassName: "items-start"
```

**Cortina deslizante (con xKeyframes):**
```
imageClassName:   "w-full h-screen object-cover"
wrapperClassName: "items-start"
# + xKeyframes: [sceneStart, sceneEnd], xOutputPx: [0, 2600]
```

---

## Z-index layout interno

```
Escena i capas BG:  i*6 + 0
Escena i capas MID: i*6 + 1, i*6 + 2
Escena i capas FG:  i*6 + 3, i*6 + 4, i*6 + 5
Textos de escena:   18   (todos; opacidad controla cuál se ve)
Viñeta:             19
Flash transición:   20
Título principal:   21
ScrollIndicator:    50  (z-50 de Tailwind)
```

---

## Checklist responsive al aplicar cambios

Después de cada edición de escena, verificar con `/responsive-mobile`:

- [ ] Imagen MID/FG: valor móvil = desktop × 0.65 → `h-[Xvh] md:h-[Yvh]`
- [ ] Texto de escena: `text-2xl sm:text-4xl md:text-6xl lg:text-7xl`
- [ ] Subtítulo tracking: `tracking-[0.2em] sm:tracking-[0.45em]`
- [ ] Altura del contenedor: `h-[750vh] md:h-[1200vh]` (ajustar si hay más escenas)
