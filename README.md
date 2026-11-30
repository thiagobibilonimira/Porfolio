# Thiago Bibiloni Mira — Portfolio

React · TypeScript · Vite · Tailwind CSS 4 · Motion · Lucide.

## Desarrollo

```
npm install
npm run dev
npm run build
```

## Editar contenido

| Qué | Dónde |
| --- | --- |
| Proyectos (nombre, categoría, año, descripción, rol…) | `src/data/projects.ts` |
| Textos, correo y redes (LinkedIn, Instagram, Behance) | `src/data/site.ts` |
| Fotografía personal | `site.portrait` en `src/data/site.ts` (imagen en `public/`) |

Los campos vacíos no aparecen en la web publicada; en `npm run dev` se marcan como pendientes.

## Imágenes de proyectos

Flujo completo:

1. **Pantallas** — exportadas de Figma a 2x en `assets/screens/<slug>/` (un PNG por pantalla, nombre descriptivo).
2. **Mockups** — `npm run mockups` genera en `assets/projects/<slug>/`:
   - `cover.png` → portada de la galería de inicio (su proporción coincide con su lugar en la grilla).
   - `hero.png` → cabecera de la página del proyecto (16:9).
   - `01-….png`, `02-….png`… → galería del proyecto (ancho completo 16:10, luego dos 4:5).
   Las composiciones, colores y pantallas de cada proyecto se editan en `scripts/build-mockups.mjs`.
3. **Optimización** — `npm run images` genera WebP (900 / 1800 px) en `public/projects/` y el manifiesto `src/data/images.json`.

También podés saltear el paso 2 y poner tus propias imágenes directamente en `assets/projects/<slug>/`.

Slugs actuales: `pikisports`, `goaltime`, `piki`.

## Nuevo proyecto

Agregá un objeto a `projects` en `src/data/projects.ts` con un `slug` nuevo, sumá sus imágenes y listo: aparece en la galería (la composición asimétrica se repite cada 4 proyectos) y tiene su página en `/trabajos/<slug>`.

## Deploy

Incluye `vercel.json` y `public/_redirects` (Netlify) para que las rutas `/trabajos/...` funcionen al recargar.
