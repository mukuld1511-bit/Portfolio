# Task: Agent 4 — Server Floor UI & Morph Agent

## Rules
- Every file under 200 lines.
- NO gradients, NO glow blobs. LED colors only (`#3FB950`, `#D29922` max 1/section, `#58A6FF`). 1px LED edge glow max.
- Soft morphism (`morph.css`) applies ONLY to Field Office and Hall of Fame.
- Detail panel & achievement modal ONLY use glass (`backdrop-filter: blur(16px) saturate(120%)`, `rgba(22,27,34,0.72)`), no glass on glass.
- AA contrast everywhere (use `--muted: #8B949E`), 2px `--led-blue` focus rings outside morph shadows, semantic HTML, zero horizontal scroll at 390px.

## Deliverables
1. `src/styles/tokens.css`, `src/styles/global.css`, `src/styles/morph.css` (including 40px 4% opacity hairline grid background).
2. `src/sections/TopBar.tsx`: fixed 56px, left `MUKUL.DHANKHAR`, center pills `01`–`06` (`06 = FIELD`, active has green LED dot), right email CTA, mobile 390px menu button + accessible drawer.
3. `src/sections/Hero.tsx`: `"Mukul Dhankhar"`, `"AI/ML Engineer — Computer Vision & Intelligent Systems"`, mono status key-value panel.
4. `src/sections/Chapter.tsx`: left bordered panel (`--panel`, `1px --grid`, `12px` radius) with `"01 / 05"` index, heading, body, 3-row mono spec table; right 3D space (or compact fallback image on mobile).
5. `src/sections/Projects.tsx`: `"05 / 05"` mono table (`ID`, `NAME`, `STACK`, `STATUS LED`, `LINK`) from `src/data/projects.ts` (cards on mobile 390px for zero overflow).
6. `src/sections/FieldOffice.tsx` & `src/sections/HallOfFame.tsx`: `"06 / 06 — FIELD OFFICE"`, IntersectionObserver lazy-load for `FieldOfficeCanvas`, SVG floor plan fallback (`feDropShadow` raised, selected pressed + green LED) for mobile/no-WebGL, room detail panel, Hall of Fame filterable mono table (`All`, `Patent`, `Paper`, `Project`, `Hackathon`, `Experience`) + detail modal, full keyboard nav (arrow keys, Enter, Esc).
7. `src/sections/Footer.tsx`: `"ALL SYSTEMS OPERATIONAL"` + green LED, email, GitHub, `[ADD LINKEDIN URL]`.
