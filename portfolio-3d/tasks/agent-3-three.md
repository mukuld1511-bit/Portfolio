# Task: Agent 3 — 3D Web & Field Office 3D Agent

## Rules
- Every file under 200 lines. Split helpers cleanly.
- No bloom, no particle field. Transparent Canvas (`alpha: true`), `dpr={[1, 1.75]}`, `pointerEvents: 'none'`.
- Soft white key (`#E6EDF3`, 1.0) from above with `shadow-mapSize={[2048, 2048]}`, two cool fills (`#58A6FF`, 0.3), `<Environment preset="warehouse" environmentIntensity={0.3} />` wrapped in ErrorBoundary+Suspense so it never blocks/crashes.
- Missing GLB: render `null` via ErrorBoundary, never crash, never show placeholder cubes.
- Dispose geometries/materials on unmount.
- `prefers-reduced-motion`: skip Lenis and camera tween, no LED blink, keep fades.

## Deliverables
1. `src/three/constants.ts`: 5 camera keyframes on gentle arc (`x` alternates `-2`/`2`, `z` `6`..`9`, `y` `-0.5`..`0.5`) + chapter positions.
2. `src/three/useScrollProgress.ts`: Lenis (`duration: 1.0`) wired to GSAP ScrollTrigger (`progress` `0..1`, `activeChapter = min(4, floor(progress * 5))`), skips Lenis/camera tween on reduced motion.
3. `src/three/CameraRig.tsx`: `lerp` `0.08` along keyframes on scroll.
4. `src/three/Chapters/VoxelModel.tsx` + 5 chapter components (`LLMServer.tsx`, `CVCamera.tsx`, `DiffusionEasel.tsx`, `RoboticsArm.tsx`, `ProjectsShelf.tsx`) loading `/models/*.glb` with `useGLTF(url, '/draco/')`. Crossfade 0.8–1.0s (`active: scale 1, opacity 1`; `inactive: scale 0.92, opacity 0.15`). Blink `LED_` materials randomly every 300–900ms (disabled on reduced motion).
5. `src/three/Fallback.tsx`: static fallback image from `/fallback/` for mobile/no WebGL.
6. `src/three/SceneRoot.tsx`: desktop-only R3F `<Canvas>` with dark shadow-receiving grid floor + chapter units.
7. `src/three/FieldOffice/FieldOffice3D.tsx` & `FieldOfficeCanvas.tsx`: loads `building_shell.glb`, 4 room GLBs on 2x2 grid, `hall_wall.glb`, `plaque.glb`/`trophy.glb`. Overhead 3/4 camera tween (`1.2s`), room click fly-in (`1.0s`), hover `--led-blue` outline + tooltip, selected room LED `1.5`, others `0.3`, clean disposal.
