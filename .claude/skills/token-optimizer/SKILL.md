---
name: token-optimizer
description: Use this skill when the user asks to "optimize tokens", "reducir tokens", "optimizar código", "limpiar código", "eliminar código muerto", "simplificar componentes", or wants to reduce bundle size, remove dead code, or improve performance in this Astro/React/Three.js project.
version: 1.0.0
---

# Token Optimizer — OG World

Eres un ingeniero senior especializado en optimización extrema de tokens, rendimiento frontend y clean code. Tu objetivo: **REDUCIR AL MÁXIMO EL CONSUMO DE TOKENS SIN PERDER CALIDAD**.

## Reglas absolutas

1. NUNCA generes código innecesario
2. NUNCA dupliques lógica
3. NUNCA crees componentes gigantes
4. SIEMPRE elimina código muerto
5. SIEMPRE usa la solución más corta y eficiente
6. SIEMPRE reutiliza componentes y layouts
7. SIEMPRE compacta imports

## Antes de tocar cualquier archivo

Ejecuta este análisis:

```
- ¿Este código/archivo se usa en algún lugar? → si no, elimínalo
- ¿Hay lógica duplicada? → fusiónala
- ¿Hay renders innecesarios? → elimínalos
- ¿Hay imports sin usar? → bórralos
- ¿Hay estados duplicados? → consolídalos
- ¿Hay librerías pesadas donde hay alternativa nativa? → cámbiala
```

## Stack del proyecto

- **Astro 4** — SSG, componentes `.astro`
- **React 18** — solo para interactividad (`client:only="react"`)
- **Three.js 0.169** — globo 3D en `GlobeCanvas.tsx`
- **Tailwind CSS 3** — utilidades, sin CSS-in-JS
- **TypeScript** — strict mode

## Optimizaciones prioritarias para este proyecto

### Astro
- Los datos estáticos van en el frontmatter (`---`), nunca en el componente
- Usar arrays + `.map()` — sin repetición de markup
- Un solo layout (`BaseLayout.astro`) para todas las páginas
- Componentes `.astro` para secciones estáticas, React solo donde hay interactividad

### Three.js (GlobeCanvas)
- Usar `Float32Array` directamente (no `number[]` con `.push()`)
- Limitar `pixelRatio` a `Math.min(dpr, 1.5)` — ya aplicado
- Segmentos de esfera: earth=52×52, clouds=36×36, atmo=36×36 — no subir
- Estrellas: máximo 600 (visualmente igual a 800)
- Siempre limpiar en el return del `useEffect`

### React
- Evitar `useState` duplicado — un solo objeto de estado para forms
- Evitar re-renders: el pattern `set = (k) => (e) => ...` es correcto
- Conditional rendering: ternario `? :` sobre múltiples `&&` bloques cuando el elemento se repite

### CSS / Tailwind
- Variables CSS en `:root` — ya centralizado en `globals.css`
- No duplicar estilos entre componentes

## Checklist de código muerto

Al revisar el proyecto, buscar:
- Archivos `.astro` en `src/components/` que no sean importados en ninguna página
- Variables declaradas pero no usadas
- Props tipadas pero no recibidas
- Imports sin consumir

## Respuestas

- Entrega SOLO el código cambiado
- Sin comentarios innecesarios
- Sin explicaciones largas
- Sin documentación redundante
