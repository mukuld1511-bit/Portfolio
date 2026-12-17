import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
if HERE not in sys.path:
    sys.path.insert(0, HERE)

from voxel_lib import box, build_grid, export_glb, reset_scene

OUT = os.path.join(ROOT, "public", "models", "fieldoffice")


def make_building_shell(mats):
    g, v = {}, 0.2
    for x in range(-19, 20):
        for y in range(-18, 19):
            cor = abs(x) <= 3 or abs(y) <= 2
            if cor:
                mk = "slate" if (x == 0 or y == 0) and (x + y) % 2 == 0 else "floor"
            else:
                mk = "panel" if (x + y) % 2 == 0 else "grid"
            box(g, x, y, 0, x, y, 0, mk)
    for x in (-19, 19):
        box(g, x, -18, 1, x, 18, 6, "slate")
    box(g, -19, 18, 1, 19, 18, 6, "slate")
    box(g, -19, -18, 1, -4, -18, 6, "slate")
    box(g, 4, -18, 1, 19, -18, 6, "slate")
    for x in (-4, 4):
        box(g, x, -17, 1, x, -3, 6, "grid")
        box(g, x, 3, 1, x, 17, 6, "grid")
        box(g, x, -12, 1, x, -9, 5, None)
        box(g, x, 9, 1, x, 12, 5, None)
    for y in (-3, 3):
        box(g, -18, y, 1, -4, y, 6, "grid")
        box(g, 4, y, 1, 18, y, 6, "grid")
        box(g, -13, y, 1, -10, y, 5, None)
        box(g, 10, y, 1, 13, y, 5, None)
    for y in (-15, -5, 5, 15):
        box(g, 0, y, 0, 0, y, 0, "LED_Blue")
    for sx, sy in ((-4, -10), (4, -10), (-4, 10), (4, 10)):
        box(g, sx, sy, 5, sx, sy, 5, "LED_Green")
    return build_grid("building_shell", g, v, mats, origin=(0.0, 0.0, -v))


def make_room_101(mats):
    g = {}
    box(g, -12, -12, 0, 12, 12, 0, "panel")
    for i in range(-10, 11, 4):
        box(g, i, -11, 0, i + 1, 11, 0, "grid")
    box(g, -9, 2, 1, -2, 8, 9, "slate")
    box(g, -8, 1, 3, -3, 2, 7, "steel")
    box(g, -9, 2, 9, -2, 8, 10, "amber")
    for hx, hy in ((3, -5), (-5, -6)):
        box(g, hx, hy, 1, hx + 1, hy + 1, 2, "amber")
        box(g, hx, hy, 3, hx, hy, 3, "LED_Amber")
    box(g, 6, 4, 1, 7, 5, 8, "steel")
    box(g, 5, 3, 8, 8, 5, 10, "panel")
    box(g, 6, 2, 9, 7, 2, 9, "LED_Blue")
    box(g, 2, 9, 1, 10, 10, 10, "grid")
    box(g, 3, 8, 5, 8, 8, 6, "LED_Green")
    return build_grid("room_101_safety", g, 0.08, mats)


def make_room_102(mats):
    g = {}
    box(g, -12, -12, 0, 12, 12, 0, "panel")
    for i in range(-12, 13, 4):
        box(g, i, -12, 0, i, 12, 0, "cyan")
        box(g, -12, i, 0, 12, i, 0, "cyan")
    box(g, -8, -8, 1, -5, -5, 4, "steel")
    box(g, -9, -7, 4, -4, -6, 10, "panel")
    box(g, -8, -5, 5, -5, -5, 9, "LED_Blue")
    box(g, 2, 2, 1, 6, 6, 4, "mid")
    box(g, 3, 3, 5, 5, 5, 5, "amber")
    for x in (0, 8):
        for y in (0, 8):
            box(g, x, y, 1, x, y, 8, "cyan")
        for z in (1, 8):
            box(g, x, 0, z, x, 8, z, "cyan")
    for y in (0, 8):
        for z in (1, 8):
            box(g, 0, y, z, 8, y, z, "cyan")
    for cx in (0, 8):
        for cy in (0, 8):
            box(g, cx, cy, 8, cx, cy, 8, "LED_Blue")
    box(g, -6, -6, 11, -6, -6, 11, "LED_Green")
    return build_grid("room_102_spatial", g, 0.08, mats)


def make_room_103(mats):
    g = {}
    box(g, -12, -12, 0, 12, 12, 0, "panel")
    box(g, -10, -8, 1, 10, 4, 3, "slate")
    zones = [(-8, -6, "LED_Green"), (-2, -6, "LED_Blue"), (4, -6, "LED_Green"),
             (-8, -1, "LED_Amber"), (-2, -1, "LED_Green"), (4, -1, "LED_Blue")]
    for zx, zy, led in zones:
        box(g, zx, zy, 4, zx + 4, zy + 3, 6, "grid")
        box(g, zx + 2, zy + 1, 7, zx + 2, zy + 1, 7, led)
    for mx in (-8, -2, 4):
        box(g, mx, 8, 1, mx + 4, 9, 10, "panel")
        box(g, mx + 1, 7, 4, mx + 3, 7, 8, "LED_Blue" if mx != -2 else "LED_Green")
    box(g, -9, 9, 1, 9, 9, 2, "steel")
    return build_grid("room_103_twin", g, 0.08, mats)


def make_room_104(mats):
    g = {}
    box(g, -12, -12, 0, 12, 12, 0, "panel")
    box(g, -10, 5, 1, 10, 8, 13, "panel")
    box(g, -11, 6, 1, -11, 7, 13, "steel")
    box(g, 11, 6, 1, 11, 7, 13, "steel")
    for idx, sx in enumerate((-7, -3, 1, 5)):
        box(g, sx, 4, 10, sx + 2, 4, 11, "LED_Green" if idx < 3 else "LED_Blue")
    box(g, -8, 4, 5, 1, 4, 8, "white")
    box(g, 3, 4, 5, 8, 4, 8, "LED_Amber")
    box(g, -8, 4, 2, 4, 4, 3, "LED_Green")
    box(g, 5, 4, 2, 8, 4, 3, "grid")
    box(g, -5, -7, 1, 5, -3, 4, "slate")
    box(g, -3, -6, 5, 3, -4, 5, "panel")
    box(g, -2, -5, 6, 2, -5, 6, "LED_Blue")
    return build_grid("room_104_training", g, 0.08, mats)


def make_hall_wall(mats):
    g = {}
    box(g, -20, -1, 0, 20, 2, 20, "panel")
    box(g, -20, -2, 0, 20, 2, 0, "steel")
    box(g, -20, -2, 20, 20, 2, 20, "steel")
    for px in (-18, -6, 6, 18):
        box(g, px, -2, 1, px, 2, 19, "grid")
    for sx in (-12, 0, 12):
        for sz in (9, 15):
            box(g, sx - 4, -2, sz - 2, sx + 4, -2, sz + 2, "slate")
            box(g, sx - 3, -3, sz - 1, sx + 3, -3, sz + 1, "light")
            box(g, sx + 3, -3, sz + 1, sx + 3, -3, sz + 1, "LED_Blue")
    box(g, -14, -5, 4, 14, -2, 4, "steel")
    box(g, -10, -4, 5, -7, -3, 6, "grid")
    box(g, -9, -4, 7, -8, -3, 10, "gold")
    box(g, -9, -4, 11, -8, -3, 11, "LED_Amber")
    box(g, 6, -4, 5, 11, -3, 7, "white")
    box(g, 8, -5, 5, 9, -2, 7, "amber")
    box(g, 8, -5, 6, 9, -5, 6, "LED_Green")
    return build_grid("hall_wall", g, 0.1, mats)


def make_plaque(mats):
    g = {}
    box(g, -8, -1, 0, 8, 1, 10, "panel")
    for x in (-8, 8):
        box(g, x, -1, 0, x, 1, 10, "steel")
    for z in (0, 10):
        box(g, -8, -1, z, 8, 1, z, "steel")
    box(g, -5, -2, 6, 5, -2, 7, "white")
    box(g, -5, -2, 3, 2, -2, 4, "light")
    box(g, 6, -2, 8, 6, -2, 8, "LED_Blue")
    return build_grid("plaque", g, 0.05, mats)


def make_trophy(mats):
    g = {}
    box(g, -3, -3, 0, 3, 3, 1, "panel")
    box(g, -2, -2, 2, 2, 2, 2, "grid")
    box(g, -1, -1, 3, 1, 1, 5, "gold")
    box(g, -3, -3, 6, 3, 3, 10, "gold")
    box(g, -2, -2, 8, 2, 2, 10, None)
    for sx in (-4, 4):
        box(g, sx, 0, 7, sx, 0, 9, "gold")
    box(g, 0, 0, 11, 0, 0, 11, "LED_Amber")
    return build_grid("trophy", g, 0.06, mats)


JOBS = [
    ("building_shell", make_building_shell),
    ("room_101_safety", make_room_101),
    ("room_102_spatial", make_room_102),
    ("room_103_twin", make_room_103),
    ("room_104_training", make_room_104),
    ("hall_wall", make_hall_wall),
    ("plaque", make_plaque),
    ("trophy", make_trophy),
]


def main():
    for name, fn in JOBS:
        mats = reset_scene()
        objs = fn(mats)
        export_glb(objs, os.path.join(OUT, f"{name}.glb"))


if __name__ == "__main__":
    main()
