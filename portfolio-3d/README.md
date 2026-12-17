# SERVER FLOOR — 3D Portfolio (`portfolio-3d`)

Vite + React + TypeScript + React Three Fiber + GSAP ScrollTrigger + Lenis + Blender 4.5 voxel assets.

## Local Development

```bash
cd portfolio-3d
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Regenerate Blender Voxel Models

```bash
blender --background --factory-startup --python blender/gen_assets.py
blender --background --factory-startup --python blender/gen_field_office.py
node blender/verify_glbs.mjs
```

## Vercel Deployment

1. Import repository in Vercel (or run `npx vercel` inside `portfolio-3d/`).
2. Set **Root Directory** to `portfolio-3d`.
3. Build command: `npm run build` · Output directory: `dist`.
