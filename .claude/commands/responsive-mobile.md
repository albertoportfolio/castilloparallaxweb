# /responsive-mobile — Patrones responsive para móvil

Este comando documenta las convenciones responsive del proyecto `castilloparallax` y se aplica **siempre que se modifique un tamaño, se añada una escena o se cambie cualquier elemento visual**.

---

## Regla fundamental: mobile-first con breakpoints `sm:` y `md:`

Todo valor de tamaño, espaciado o tipografía debe tener **primero el valor móvil**, luego escalar con `sm:` (≥640px) y `md:` (≥768px).

---

## Altura del contenedor parallax

El contenedor de scroll usa altura responsive para reducir el scroll físico en móvil:

```tsx
// En ParallaxScene.tsx — return principal
className="relative bg-black h-[750vh] md:h-[1200vh]"
```

| Dispositivo | Altura | Motivo |
|-------------|--------|--------|
| Móvil       | `750vh` | Menos scroll físico (~5000px en iPhone) |
| Desktop     | `1200vh` | Experiencia de scroll largo |

> **Al añadir escenas:** si se añade una 4ª escena, aumentar a `h-[900vh] md:h-[1500vh]`.

---

## Imágenes de capas — tamaños responsive

### Background (capa 1)
```
imageClassName: "w-full h-screen object-cover object-center"
```
Los fondos usan `h-screen` — al ser `fixed inset-0` se recortan al viewport. **Sin cambios responsive.**

### Middle (capa 2) — elementos centrados
```
imageClassName: "h-[52vh] w-auto object-contain [mix-blend-mode:lighten] md:h-[80vh]"
wrapperClassName: "items-end justify-center"
```

### Middle — aldea/pueblo isométrico
```
imageClassName: "h-[34vh] w-auto object-contain [mix-blend-mode:lighten] md:h-[50vh]"
wrapperClassName: "items-end justify-center"
```

### Foreground — estandarte lateral derecho
```
imageClassName: "h-[38vh] w-auto object-contain [mix-blend-mode:lighten] md:h-[60vh]"
wrapperClassName: "items-start justify-end pr-[6vw] pt-[4vh]"
```

### Foreground — estandarte lateral izquierdo
```
imageClassName: "h-[36vh] w-auto object-contain [mix-blend-mode:lighten] md:h-[55vh]"
wrapperClassName: "items-end justify-start pl-[5vw] pb-[2vh]"
```

### Foreground — cortina/ramas pantalla completa
```
imageClassName: "w-full h-screen object-cover object-left [mix-blend-mode:lighten] ..."
```
Sin cambios responsive — `fixed inset-0` maneja el clipping.

**Regla de escala para nuevas imágenes:**
- Móvil: tomar el valor desktop y multiplicar por ~0.65
- Ejemplos: `80vh` → `52vh` / `60vh` → `38vh` / `50vh` → `34vh`

---

## Tipografía responsive

### Título principal (Kingdom of Shadows)
```tsx
className="font-medieval text-4xl leading-tight text-amber-100 sm:text-6xl md:text-8xl lg:text-9xl"
```

### Título de escena (h2 en SceneRenderer)
```tsx
className="font-medieval text-2xl text-amber-100 sm:text-4xl md:text-6xl lg:text-7xl"
```

### Subtítulo de escena
```tsx
className="font-cinzel text-xs uppercase tracking-[0.2em] text-amber-200/75 sm:tracking-[0.45em] md:text-sm"
```
> `tracking` reducido en móvil para evitar desbordamiento horizontal.

### Subtítulo del título principal
```tsx
className="mt-3 text-xs font-light uppercase tracking-[0.2em] text-amber-300/65 sm:tracking-[0.5em] md:mt-5 md:text-base"
```

---

## Posición del título principal

```tsx
className="pointer-events-none absolute inset-x-0 top-[28vh] flex justify-center md:top-[36vh]"
```

| Dispositivo | `top` | Motivo |
|-------------|-------|--------|
| Móvil       | `28vh` | Más arriba para evitar solapamiento con gestos |
| Desktop     | `36vh` | Centrado visual en la mitad superior |

---

## Padding de escenas (alineación de texto)

En `SceneRenderer`, el `alignClass` usa padding responsive:

```typescript
const alignClass = {
  center: 'items-center justify-center',
  top:    'items-start justify-center pt-[10vh] md:pt-[17vh]',
  bottom: 'items-end justify-center pb-[10vh] md:pb-[18vh]',
}[to.align];
```

---

## Secciones de contenido (App.tsx)

### Welcome section
```tsx
className="mx-auto max-w-4xl px-4 py-12 text-center md:px-6 md:py-20"
```

### Feature cards grid
```tsx
// Wrapper
className="mx-auto max-w-6xl px-4 pb-16 md:px-6 md:pb-28"

// Card individual
className="... p-5 ... md:p-8"
```

### Lore section
```tsx
className="mx-auto max-w-3xl px-4 pb-16 md:px-6 md:pb-28"
```

### Título de sección (h2)
```tsx
className="font-medieval text-3xl text-amber-100 md:text-6xl"
```

---

## Checklist al añadir o modificar elementos

Cuando se añada una escena nueva o se modifique el tamaño de cualquier elemento:

- [ ] **Imagen MID/FG**: valor móvil = desktop × 0.65, usando `h-[Xvh] ... md:h-[Yvh]`
- [ ] **Texto de escena**: siempre `text-2xl sm:text-4xl md:text-6xl lg:text-7xl`
- [ ] **Tracking de subtítulo**: siempre `tracking-[0.2em] sm:tracking-[0.45em]`
- [ ] **Altura del contenedor**: revisar si la nueva escena requiere más `vh` en ambos breakpoints
- [ ] **Padding de align**: usar los valores del `alignClass` responsive de arriba
- [ ] **No usar `px-6` solo**: siempre `px-4 md:px-6` en secciones de contenido
