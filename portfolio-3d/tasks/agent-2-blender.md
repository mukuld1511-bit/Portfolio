# Task: Agent 2 — Blender Voxel & Field Office Agent

## Rules
- Every script under 200 lines (`blender/gen_assets.py`, `blender/gen_field_office.py`, `blender/verify_glbs.mjs`).
- Run Blender 4.5 headless (`"C:\Program Files\Blender Foundation\Blender 4.5\blender.exe" --background --factory-startup --python ...`).
- Flat-shaded `Principled BSDF` (`Roughness=0.8`, `Metallic=0.1`, steel `Metallic=1.0`, `Roughness=0.2`). Emissive ONLY on LED voxels (`Emission Strength = 1.5`, palette LED colors `#3FB950`, `#D29922`, `#58A6FF`). Name LED objects or materials with `LED_` prefix so Three.js can animate random 300–900ms blinks.
- Export with `use_selection=True`, apply modifiers before export, Draco compressed (`export_draco_mesh_compression_enable=True`).

## Deliverables
1. `blender/gen_assets.py` -> `public/models/`:
   - `neural_core.glb`: voxel server rack with blinking `LED_` column.
   - `camera_lens.glb`: voxel camera on tripod with cyan voxel bounding box.
   - `diffusion_cloud.glb`: voxel easel showing pixel-noise grid resolving to an image.
   - `robot_arm.glb`: voxel robot arm, boxy segments, amber/orange joints, base plate.
   - `project_orbit.glb`: voxel shelf of 5 cubes, one lit (`LED_`).
   Also render lightweight dark (`#0E1116`) fallback PNG (`public/fallback/server_floor.png`, plus `ch01.png`..`ch05.png`) at 800x450 (< 60 KB each; optimize if needed) so mobile fallback LCP is fast.
2. `blender/gen_field_office.py` -> `public/models/fieldoffice/`:
   - `building_shell.glb`: 2x2 floor plan, voxel walls, door gaps, corridor, alternating floor tiles (<80k tris).
   - `room_101_safety.glb`, `room_102_spatial.glb`, `room_103_twin.glb`, `room_104_training.glb`: dioramas (16–48 voxels/side, >=2 `LED_` emissive voxels each).
   - `hall_wall.glb`: 6 plaque slots, 2 trophies (voxel cup, certificate roll).
   - `plaque.glb`, `trophy.glb`: reusable assets.
   All under 5 MB each; total Field Office < 15 MB.
3. Run `node blender/verify_glbs.mjs` (using `@gltf-transform/core` + `draco3dgltf` or byte/tri inspector) and update `STATUS.md`.
