# PLAN — SERVER FLOOR (`portfolio-3d/`)

1. **M1 — Spec, Data & Draco Setup**: `SPEC.md`, `PLAN.md`, `STATUS.md`, `tasks/*.md`, `src/data/*.ts`, `public/draco/*`, `index.html`, `favicon.svg`, `robots.txt`.
2. **M2 — Blender Voxel Assets (Parallel)**:
   - `blender/gen_assets.py` (<200 lines) -> 5 Draco GLBs in `public/models/` + compressed static fallback images in `public/fallback/`.
   - `blender/gen_field_office.py` (<200 lines) -> 8 Draco GLBs in `public/models/fieldoffice/` (<5MB each, <15MB total).
   - Verify via `@gltf-transform/core`.
3. **M3 — Styles & UI Sections (Parallel)**:
   - `src/styles/tokens.css`, `global.css`, `morph.css`.
   - `src/sections/{TopBar,Hero,Chapter,Projects,FieldOffice,HallOfFame,Footer}.tsx` (each <200 lines).
4. **M4 — 3D Web Scene & Field Office 3D**:
   - `src/three/{SceneRoot,CameraRig,Fallback,useScrollProgress,constants}.ts(x)` + `Chapters/*` + `FieldOffice/*` (all <200 lines).
   - Desktop-only dynamic WebGL import; mobile/no-WebGL uses `Fallback` + SVG floor plan.
5. **M5 — Integration, Build & QA**:
   - `src/App.tsx`, `src/main.tsx`, `npm run build`, headless Chrome + Lighthouse Desktop (90+) and Mobile (75+) audit.
