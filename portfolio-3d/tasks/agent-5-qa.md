# Task: Agent 5 — QA & Lighthouse Agent

## Deliverables
1. Verify every `.ts`, `.tsx`, `.css`, `.py` file under `src/` and `blender/` is `< 200` lines.
2. Verify all GLBs in `public/models/` and `public/models/fieldoffice/` load cleanly (`<5MB` each, Field Office `<15MB`).
3. Verify `npm run build` succeeds with zero errors.
4. Audit live preview (`npm run preview`):
   - Zero console/network errors.
   - Desktop (`1440x900`) and Mobile (`390x844`, zero horizontal scroll).
   - `prefers-reduced-motion: reduce` disables camera scroll moves, LED blink, and shadow transitions.
   - Contrast AA, keyboard nav in Field Office (arrows, Enter, Esc), valid links, flagged placeholders only.
   - Run Lighthouse Desktop (`90+` Performance target) and Mobile (`75+` Performance target), fix any issues blocking targets, and update `STATUS.md`.
