# Latent Space — 3D Scene Layer (`portfolio-3d`)

Three.js (`@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`), GSAP ScrollTrigger, and Lenis 3D scene layer.

## Run & Build

```bash
cd portfolio-3d
npm install
npm run dev
npm run build
```

Append `?debug=1` in the browser URL to show the `progress` and `activeChapter` debug overlay.

## How Camera Keyframes Map to Chapters

`src/three/constants.ts` defines `CHAPTER_COUNT = 5` and `CAMERA_KEYFRAMES` with 5 entries (`index 0..4`).
Each entry contains:
- `position`: camera `[x, y, z]` along the arc (`x` alternates `-2`/`2`, `z` in `6..9`, `y` in `-0.5..0.5`)
- `lookAt`: camera target `[x, y, z]`
- `objectPos`: world `[x, y, z]` where that chapter's 3D object sits

`useScrollProgress` maps document scroll (`0..1`) via `activeChapter = Math.min(CHAPTER_COUNT - 1, Math.floor(progress * CHAPTER_COUNT))`. `CameraRig` builds a `THREE.CatmullRomCurve3` through all `CAMERA_KEYFRAMES` positions and interpolates `camera.position` and `lookAt` at `progress` (with `0.08` lerp), or snaps directly when `prefers-reduced-motion` is enabled.

## How to Add a New Chapter Object

1. Place your `.glb` asset in `public/models/<name>.glb` and add its path to `MODEL_PATHS` in `src/three/constants.ts`.
2. Append a new `{ position, lookAt, objectPos }` entry to `CAMERA_KEYFRAMES` and increment `CHAPTER_COUNT` in `src/three/constants.ts`.
3. Create `src/three/Chapters/<NewChapter>.tsx` wrapping `<ChapterModelHost>` with its `activeChapter` index check and optional `onTick` animation.
4. Mount `<NewChapter activeChapter={activeChapter} reducedMotion={reducedMotion} />` inside `<SceneRoot>` in `src/three/SceneRoot.tsx`.
