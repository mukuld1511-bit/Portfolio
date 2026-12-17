# SPEC — SERVER FLOOR Portfolio (`portfolio-3d/`)

## 1. Profile & Constraints
- **Name**: Mukul Dhankhar
- **Role**: AI/ML Engineer | Computer Vision & Intelligent Systems
- **Education**: B.Tech CSE (AI/ML), PIET Panipat
- **Email**: `mukuld1511@gmail.com` · **GitHub**: `github.com/mukuld1511-bit` · **Location**: Delhi, India
- **Copy rule**: Short, concrete, no buzzwords, no emojis. AI/ML first; AR/VR appears only inside Section 06 (Field Office & Hall of Fame).
- **File size rule**: Every source and Blender script file under 200 lines.

## 2. Tokens (`src/styles/tokens.css`, `src/styles/morph.css`)
- `--floor: #0E1116`, `--panel: #161B22`, `--grid: #232A34`, `--text: #E6EDF3`, `--muted: #8B949E` (AA >= 4.5:1 on `--floor` and `--panel`).
- `--led-green: #3FB950`, `--led-amber: #D29922` (max 1/section), `--led-blue: #58A6FF`.
- LED colors only; no gradients, no glow blobs (only 1px LED edge glow).
- Soft morphism (Field Office & Hall of Fame only): `--morph-surface: #161B22`, `--morph-light: #1E2530`, `--morph-dark: #0A0D12`, `--morph-radius: 20px`, `--morph-radius-s: 12px`, `--morph-border: rgba(255,255,255,0.04)`.

## 3. Sections & Scroll Mapping
- **TopBar**: Fixed 56px. Left `MUKUL.DHANKHAR` mono, center pills `01`–`06` (`06 = FIELD`), right email CTA. Mobile 390px: logo + menu button.
- **Hero**: `"Mukul Dhankhar"`, `"AI/ML Engineer — Computer Vision & Intelligent Systems"`, mono status panel (`Status: Available | Location: Delhi | Focus: LLMs / CV / Diffusion / Robotics`).
- **Chapters 01–05** (`progress 0..1`, `activeChapter = min(4, floor(progress * 5))`):
  - `01 / 05` **LLMs & Transformers** -> `neural_core.glb` (voxel server rack, blinking LEDs)
  - `02 / 05` **Computer Vision** -> `camera_lens.glb` (voxel camera on tripod + cyan bbox)
  - `03 / 05` **Image Generation** -> `diffusion_cloud.glb` (voxel easel noise -> image)
  - `04 / 05` **Agentic Robotics** -> `robot_arm.glb` (voxel robot arm, orange joints)
  - `05 / 05` **Projects** -> `project_orbit.glb` (voxel shelf of 5 cubes, 1 lit) + mono project table
- **Section 06**: `06 / 06 — FIELD OFFICE` (IntersectionObserver lazy-loaded 3D cutaway building `R-101`..`R-104`, Hall of Fame wall + filterable mono table, SVG floor plan fallback on mobile/no WebGL, soft morphism + glass modal/detail).
- **Footer**: `"ALL SYSTEMS OPERATIONAL"` with green LED + email, GitHub, LinkedIn (`[ADD LINKEDIN URL]`).
