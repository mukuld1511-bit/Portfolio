import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
if HERE not in sys.path:
    sys.path.insert(0, HERE)

from voxel_lib import box, build_grid, export_glb, frame, line, reset_scene

OUT = os.path.join(ROOT, "public", "models", "fieldoffice")


def make_building_shell(mats):
    g, v = {}, 0.2
    for x in range(-19, 20):
        for y in range(-18, 19):
            cor = abs(x) <= 3 or abs(y) <= 2
            mk = ("slate" if (x == 0 or y == 0) and (x + y) % 2 == 0 else "floor") if cor else ("panel" if (x + y) % 2 == 0 else "grid")
            box(g, x, y, 0, x, y, 0, mk)
    for x in (-19, 19):
        box(g, x, -18, 1, x, 18, 6, "slate")
        box(g, x, -18, 7, x, 18, 7, "steel")
    for sx in (-19, 19):
        for sy in (-18, 0, 18):
            box(g, sx, sy, 1, sx, sy, 7, "steel")
    box(g, -19, 18, 1, 19, 18, 6, "slate")
    box(g, -19, 18, 7, 19, 18, 7, "steel")
    for x0, x1 in ((-19, -4), (4, 19)):
        box(g, x0, -18, 1, x1, -18, 6, "slate")
        box(g, x0, -18, 7, x1, -18, 7, "steel")
    for x in (-4, 4):
        box(g, x, -17, 1, x, -3, 6, "grid")
        box(g, x, 3, 1, x, 17, 6, "grid")
        box(g, x, -12, 1, x, -9, 5, None)
        box(g, x, 9, 1, x, 12, 5, None)
        box(g, x, -17, 7, x, -3, 7, "slate")
        box(g, x, 3, 7, x, 17, 7, "slate")
    for y in (-3, 3):
        box(g, -18, y, 1, -4, y, 6, "grid")
        box(g, 4, y, 1, 18, y, 6, "grid")
        box(g, -13, y, 1, -10, y, 5, None)
        box(g, 10, y, 1, 13, y, 5, None)
    for y in range(-16, 17, 4):
        box(g, 0, y, 0, 0, y, 0, "LED_Blue")
    for sx, sy in ((-4, -10), (4, -10), (-4, 10), (4, 10)):
        box(g, sx, sy, 5, sx, sy, 5, "LED_Green")
    return build_grid("building_shell", g, v, mats, origin=(0.0, 0.0, -v))


def make_room_101(mats):
    g = {}
    box(g, -14, -14, 0, 14, 14, 0, "panel")
    for i in range(-12, 13, 4):
        box(g, i, -13, 0, i + 1, 13, 0, "grid")
    box(g, -12, -1, 0, 0, -1, 0, "amber")
    box(g, -11, 2, 1, -2, 10, 10, "slate")
    box(g, -9, 2, 3, -4, 4, 8, "steel")
    box(g, -11, 2, 10, -2, 10, 11, "amber")
    box(g, -7, 6, 12, -6, 6, 12, "LED_Amber")
    for hx, hy in ((3, -7), (-7, -8)):
        box(g, hx, hy, 1, hx + 1, hy + 1, 2, "amber")
        box(g, hx, hy, 3, hx, hy, 3, "LED_Amber")
    box(g, 6, 3, 1, 8, 5, 1, "steel")
    box(g, 7, 4, 2, 7, 4, 9, "steel")
    box(g, 5, 3, 9, 9, 5, 11, "panel")
    box(g, 6, 2, 10, 8, 2, 10, "LED_Blue")
    box(g, 2, 11, 1, 12, 12, 11, "grid")
    frame(g, 2, 11, 1, 12, 12, 11, "steel")
    box(g, 4, 10, 6, 10, 10, 7, "LED_Green")
    return build_grid("room_101_safety", g, 0.075, mats)


def make_room_102(mats):
    g = {}
    box(g, -14, -14, 0, 14, 14, 0, "panel")
    for i in range(-12, 13, 4):
        box(g, i, -13, 0, i, 13, 0, "cyan")
        box(g, -13, i, 0, 13, i, 0, "cyan")
    line(g, (-9, -9, 1), (-7, -7, 5), "steel")
    line(g, (-5, -9, 1), (-7, -7, 5), "steel")
    box(g, -10, -8, 5, -4, -6, 12, "panel")
    box(g, -9, -5, 6, -5, -5, 11, "LED_Blue")
    box(g, 2, 2, 1, 7, 7, 5, "mid")
    box(g, 3, 3, 6, 6, 6, 6, "amber")
    frame(g, 0, 0, 1, 9, 9, 9, "cyan")
    for cx in (0, 9):
        for cy in (0, 9):
            box(g, cx, cy, 9, cx, cy, 9, "LED_Blue")
    box(g, -7, -7, 13, -7, -7, 13, "LED_Green")
    return build_grid("room_102_spatial", g, 0.075, mats)


def make_room_103(mats):
    g = {}
    box(g, -14, -14, 0, 14, 14, 0, "panel")
    for sx in (-11, 11):
        for sy in (-9, 4):
            box(g, sx, sy, 1, sx, sy, 2, "steel")
    box(g, -11, -9, 2, 11, 4, 3, "slate")
    zones = [(-9, -7, 7, "LED_Green"), (-2, -7, 6, "LED_Blue"), (5, -7, 8, "LED_Green"),
             (-9, -1, 7, "LED_Amber"), (-2, -1, 8, "LED_Green"), (5, -1, 6, "LED_Blue")]
    for zx, zy, zh, led in zones:
        box(g, zx, zy, 4, zx + 4, zy + 3, zh, "grid")
        box(g, zx + 1, zy + 1, zh + 1, zx + 2, zy + 2, zh + 1, led)
    for mx in (-10, -3, 4):
        box(g, mx, 9, 1, mx + 5, 10, 11, "panel")
        frame(g, mx, 9, 1, mx + 5, 10, 11, "steel")
        box(g, mx + 1, 8, 4, mx + 4, 8, 9, "LED_Blue" if mx != -3 else "LED_Green")
    return build_grid("room_103_twin", g, 0.075, mats)


def make_room_104(mats):
    g = {}
    box(g, -14, -14, 0, 14, 14, 0, "panel")
    box(g, -11, 6, 1, 11, 9, 14, "panel")
    frame(g, -12, 6, 1, 12, 9, 14, "steel")
    for idx, sx in enumerate((-8, -3, 2, 7)):
        box(g, sx, 5, 11, sx + 2, 5, 12, "LED_Green" if idx < 3 else "LED_Blue")
    box(g, -9, 5, 6, 1, 5, 9, "white")
    box(g, 3, 5, 6, 9, 5, 9, "LED_Amber")
    box(g, -9, 5, 3, 4, 5, 4, "LED_Green")
    box(g, 5, 5, 3, 9, 5, 4, "grid")
    box(g, -6, -8, 1, 6, -4, 4, "slate")
    box(g, -4, -7, 5, 4, -5, 5, "panel")
    box(g, -3, -6, 6, 3, -6, 6, "LED_Blue")
    box(g, -2, -12, 1, 2, -10, 3, "grid")
    return build_grid("room_104_training", g, 0.075, mats)


def make_hall_wall(mats):
    g = {}
    box(g, -21, -1, 0, 21, 2, 21, "panel")
    box(g, -21, -3, 0, 21, 2, 1, "steel")
    box(g, -21, -3, 20, 21, 2, 21, "steel")
    box(g, -19, -2, 19, 19, -2, 19, "LED_Blue")
    for px in (-19, -7, 7, 19):
        box(g, px, -2, 2, px, 2, 19, "grid")
    for sx in (-13, 0, 13):
        for sz in (9, 15):
            box(g, sx - 4, -2, sz - 2, sx + 4, -2, sz + 2, "slate")
            box(g, sx - 3, -3, sz - 1, sx + 3, -3, sz + 1, "light")
            box(g, sx + 3, -3, sz + 1, sx + 3, -3, sz + 1, "LED_Blue")
    box(g, -15, -5, 4, 15, -2, 4, "steel")
    box(g, -11, -4, 5, -7, -3, 6, "grid")
    box(g, -10, -4, 7, -8, -3, 10, "gold")
    box(g, -9, -4, 11, -9, -3, 11, "LED_Amber")
    box(g, 6, -4, 5, 11, -3, 7, "white")
    box(g, 8, -5, 5, 9, -2, 7, "amber")
    box(g, 8, -5, 6, 9, -5, 6, "LED_Green")
    return build_grid("hall_wall", g, 0.1, mats)


def make_plaque(mats):
    g = {}
    box(g, -9, -1, 0, 9, 1, 11, "panel")
    frame(g, -9, -1, 0, 9, 1, 11, "steel")
    box(g, -6, -2, 7, 6, -2, 8, "white")
    box(g, -6, -2, 3, 3, -2, 5, "light")
    box(g, 7, -2, 9, 7, -2, 9, "LED_Blue")
    return build_grid("plaque", g, 0.05, mats)


def make_trophy(mats):
    g = {}
    box(g, -4, -4, 0, 4, 4, 1, "panel")
    box(g, -3, -3, 2, 3, 3, 3, "grid")
    box(g, -1, -1, 4, 1, 1, 6, "gold")
    box(g, -3, -3, 7, 3, 3, 12, "gold")
    box(g, -2, -2, 9, 2, 2, 12, None)
    for sx in (-4, 4):
        box(g, sx, 0, 8, sx, 0, 11, "gold")
    box(g, 0, 0, 13, 0, 0, 13, "LED_Amber")
    return build_grid("trophy", g, 0.055, mats)


JOBS = [
    ("building_shell", make_building_shell), ("room_101_safety", make_room_101),
    ("room_102_spatial", make_room_102), ("room_103_twin", make_room_103),
    ("room_104_training", make_room_104), ("hall_wall", make_hall_wall),
    ("plaque", make_plaque), ("trophy", make_trophy),
]


def main():
    for name, fn in JOBS:
        mats = reset_scene()
        export_glb(fn(mats), os.path.join(OUT, f"{name}.glb"))


if __name__ == "__main__":
    main()
