# OG WORLD — Agencia de Transformación Digital

Sitio web de alta conversión para OG WORLD. Diseño premium, globo 3D interactivo y automatización de contacto.

## Stack

| Tech | Version |
|------|---------|
| Astro | 4.x (SSG) |
| React | 18 (islas interactivas) |
| Three.js | 0.169 (globo 3D) |
| Tailwind CSS | 3.x |
| TypeScript | 5.x |
| pnpm | — |

## Inicio rápido

```bash
pnpm install
pnpm dev          # http://localhost:4321
```

## Scripts

```bash
pnpm dev          # Servidor de desarrollo
pnpm build        # Type-check + build de producción → dist/
pnpm preview      # Preview del build local
pnpm typecheck    # Verificar tipos sin compilar
pnpm lint         # ESLint (0 warnings permitidos)
pnpm format       # Prettier
```

## Deploy

### Vercel (recomendado)

1. Conectar repositorio en [vercel.com](https://vercel.com)
2. Framework: **Astro** (auto-detectado)
3. Build command: `pnpm build`
4. Output: `dist`

O vía CLI:
```bash
npx vercel --prod
```

### Netlify

1. Conectar repositorio en [netlify.com](https://netlify.com)
2. La configuración en `netlify.toml` se aplica automáticamente

```bash
npx netlify deploy --prod
```

## Variables de entorno

Copiar `.env.example` a `.env` y completar valores. El `.env` nunca se sube a git.

## Estructura

```
src/
├── components/
│   ├── GlobeCanvas.tsx    # Globo 3D (Three.js, client:only)
│   └── ContactForm.tsx    # Formulario React
├── layouts/
│   └── BaseLayout.astro   # Layout base con SEO + fonts
├── pages/
│   └── index.astro        # Página principal (toda la data aquí)
└── styles/
    └── globals.css        # Design tokens + estilos globales
public/
├── site.webmanifest       # PWA manifest
└── robots.txt
```

## Seguridad

- Headers de seguridad configurados en `vercel.json` y `netlify.toml`
- HSTS habilitado (max-age 2 años)
- X-Frame-Options: DENY
- No hay secretos en el código fuente

## Performance

- HTML comprimido (`compressHTML: true`)
- Three.js en chunk separado (manualChunks)
- Assets con cache inmutable (1 año)
- `client:only="react"` — el globo no bloquea SSG

## Licencia

MIT © 2016 OG WORLD
