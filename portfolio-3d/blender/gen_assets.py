import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
if HERE not in sys.path:
    sys.path.insert(0, HERE)

from voxel_lib import box, build_grid, export_glb, render_png, reset_scene

V = 0.08
MODELS = os.path.join(ROOT, "public", "models")
FALLBACK = os.path.join(ROOT, "public", "fallback")


def make_neural_core(mats):
    g = {}
    box(g, -6, -5, 0, 6, 5, 1, "panel")
    box(g, -6, -5, 26, 6, 5, 27, "panel")
    for sx in (-6, 6):
        box(g, sx, -5, 2, sx, 5, 25, "panel")
    box(g, -5, -3, 2, 5, 5, 25, "grid")
    for rx, ry in ((-5, -4), (5, -4), (-5, 4), (5, 4)):
        box(g, rx, ry, 2, rx, ry, 25, "steel")
    for z0 in (3, 8, 13, 18, 22):
        box(g, -4, -4, z0, 4, -3, z0 + 2, "slate")
        box(g, -2, -5, z0 + 1, 3, -5, z0 + 1, "mid")
        led = "LED_Amber" if z0 == 18 else ("LED_Blue" if z0 in (8, 22) else "LED_Green")
        box(g, -4, -5, z0 + 1, -4, -5, z0 + 1, led)
        box(g, 4, -5, z0 + 1, 4, -5, z0 + 1, "LED_Green")
    for hx in range(-4, 5, 2):
        box(g, hx, -3, 28, hx, 3, 29, "steel")
    return build_grid("neural_core", g, V, mats)


def make_camera_lens(mats):
    g = {}
    for dx, dy in ((-7, -6), (7, -6), (0, 8)):
        for i in range(11):
            t = i / 10.0
            x = round(dx * (1.0 - t))
            y = round(dy * (1.0 - t))
            mat = "steel" if i < 2 else "slate"
            box(g, x, y, i, x, y, i, mat)
    box(g, 0, 0, 10, 0, 0, 14, "steel")
    box(g, -2, -2, 14, 2, 2, 15, "grid")
    box(g, -5, -2, 16, 5, 4, 22, "panel")
    box(g, -4, -2, 22, 4, 3, 22, "slate")
    box(g, 3, 0, 23, 4, 1, 23, "amber")
    box(g, -4, -3, 21, -4, -3, 21, "LED_Green")
    box(g, -2, -7, 17, 2, -3, 21, "steel")
    box(g, -1, -8, 18, 1, -8, 20, "glass")
    box(g, -2, -19, 14, 2, -15, 18, "mid")
    box(g, -1, -18, 18, 1, -16, 19, "light")
    x0, x1, y0, y1, z0, z1 = -5, 5, -22, -12, 11, 21
    for x in (x0, x1):
        for y in (y0, y1):
            box(g, x, y, z0, x, y, z1, "cyan")
        for z in (z0, z1):
            box(g, x, y0, z, x, y1, z, "cyan")
    for y in (y0, y1):
        for z in (z0, z1):
            box(g, x0, y, z, x1, y, z, "cyan")
    for cx in (x0, x1):
        for cy in (y0, y1):
            for cz in (z0, z1):
                box(g, cx, cy, cz, cx, cy, cz, "LED_Blue")
    return build_grid("camera_lens", g, V, mats)


def make_diffusion_cloud(mats):
    g = {}
    for s in (-6, 6):
        for z in range(0, 22):
            y = -4 + round(z * 0.25)
            box(g, s, y, z, s, y, z, "slate")
    for z in range(0, 18):
        box(g, 0, 8 - round(z * 0.25), z, 0, 8 - round(z * 0.25), z, "steel")
    box(g, -7, -2, 6, 7, -1, 7, "steel")
    box(g, -9, -1, 8, 9, 1, 24, "panel")
    box(g, 8, -2, 23, 8, -2, 23, "LED_Green")
    noise = ("slate", "mid", "light", "grid", "white")
    for ix in range(-7, 8):
        for iz in range(9, 23):
            prog = (ix + 7) + (22 - iz)
            if prog < 12:
                mk = noise[((ix * 7 + iz * 13) & 255) % len(noise)]
            elif prog < 15:
                mk = "grid" if (ix + iz) % 2 == 0 else "cyan"
            else:
                peak = 11 + (4 - abs(ix - 1))
                if (ix - 4) ** 2 + (iz - 19) ** 2 <= 2:
                    mk = "LED_Amber"
                elif iz <= peak:
                    mk = "LED_Blue" if iz == peak else "cyan"
                else:
                    mk = "floor"
            box(g, ix, -2, iz, ix, -2, iz, mk)
    return build_grid("diffusion_cloud", g, V, mats)


def make_robot_arm(mats):
    g = {}
    box(g, -6, -6, 0, 6, 6, 1, "panel")
    for bx, by in ((-5, -5), (5, -5), (-5, 5), (5, 5)):
        box(g, bx, by, 2, bx, by, 2, "steel")
    box(g, -3, -3, 2, 3, 3, 4, "grid")
    box(g, -2, -2, 5, 2, 2, 8, "amber")
    box(g, -3, 0, 6, -3, 0, 6, "LED_Amber")
    for i in range(9):
        y = round(i * 0.45)
        box(g, -2, y - 1, 9 + i, 2, y + 1, 9 + i, "slate")
        box(g, 0, y + 2, 9 + i, 0, y + 2, 9 + i, "steel")
    box(g, -2, 2, 18, 2, 6, 20, "amber")
    for i in range(11):
        y = 3 - i
        box(g, -1, y, 18, 1, y, 20, "slate")
        box(g, 0, y, 21, 0, y, 21, "steel")
    box(g, -2, -9, 17, 2, -7, 20, "amber")
    box(g, -2, -8, 21, -2, -8, 21, "LED_Green")
    box(g, -3, -14, 18, -2, -10, 19, "steel")
    box(g, 2, -14, 18, 3, -10, 19, "steel")
    box(g, -1, -14, 17, 1, -12, 19, "LED_Blue")
    return build_grid("robot_arm", g, V, mats)


def make_project_orbit(mats):
    g = {}
    for x in (-11, 11):
        for y in (-4, 4):
            box(g, x, y, 0, x, y, 21, "steel")
    for sz in (1, 11, 21):
        box(g, -11, -4, sz, 11, 4, sz, "panel")
    box(g, -11, 4, 2, 11, 4, 20, "grid")
    cubes = [(-7, 2, False), (0, 2, False), (7, 2, False), (-5, 12, False), (5, 12, True)]
    for cx, cz, lit in cubes:
        base = "grid" if lit else "slate"
        band = "LED_Blue" if lit else "mid"
        box(g, cx - 2, -2, cz, cx + 2, 2, cz + 4, base)
        box(g, cx - 2, -2, cz + 2, cx + 2, 2, cz + 2, band)
        if lit:
            box(g, cx - 1, -3, cz + 1, cx + 1, -3, cz + 3, "LED_Green")
            box(g, cx, -5, 11, cx, -5, 11, "LED_Amber")
    return build_grid("project_orbit", g, V, mats)


JOBS = [
    ("neural_core", make_neural_core, "ch01.png", (3.0, -4.2, 2.2), (0.0, 0.0, 1.18)),
    ("camera_lens", make_camera_lens, "ch02.png", (3.2, -4.4, 2.2), (0.0, -0.45, 1.0)),
    ("diffusion_cloud", make_diffusion_cloud, "ch03.png", (2.5, -4.2, 2.0), (0.0, 0.0, 1.0)),
    ("robot_arm", make_robot_arm, "ch04.png", (3.0, -3.9, 2.1), (0.0, -0.35, 0.98)),
    ("project_orbit", make_project_orbit, "ch05.png", (2.9, -4.1, 2.0), (0.0, 0.0, 0.92)),
]


def main():
    for name, fn, png, cam, tgt in JOBS:
        mats = reset_scene()
        objs = fn(mats)
        export_glb(objs, os.path.join(MODELS, f"{name}.glb"))
        render_png(cam, tgt, os.path.join(FALLBACK, png), mats)
        if name == "neural_core":
            render_png((3.2, -4.4, 2.3), (0.0, 0.0, 1.18), os.path.join(FALLBACK, "hero.png"), mats)


if __name__ == "__main__":
    main()
