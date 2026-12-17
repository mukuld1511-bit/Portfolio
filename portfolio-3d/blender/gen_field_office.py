import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
if HERE not in sys.path:
    sys.path.insert(0, HERE)

from avatar_rig import build_avatar
from studio_lib import anim_rot, export_glb, make_box, make_cyl, make_pivot, make_sphere, reset_scene

OUT = os.path.join(ROOT, "public", "models", "fieldoffice")


def make_building_shell(mats):
    root = make_pivot("FO_Shell")
    make_box("FO_FloorBase", (7.8, 7.4, 0.14), (0, 0, -0.07), mats["floor"], 0.02, parent=root)
    make_box("FO_CorrNS", (1.3, 7.3, 0.02), (0, 0, -0.005), mats["panel"], 0.005, parent=root)
    make_box("FO_CorrEW", (7.7, 1.0, 0.02), (0, 0, -0.005), mats["panel"], 0.005, parent=root)
    for y in (-2.8, -1.4, 1.4, 2.8):
        make_box(f"LED_FO_Guide_{y:.1f}", (0.14, 0.50, 0.012), (0, y, 0.006), mats["LED_Blue"], 0.002, parent=root)
    walls = [
        ("W_West", (0.16, 7.4, 1.25), (-3.82, 0, 0.625)),
        ("W_East", (0.16, 7.4, 1.25), (3.82, 0, 0.625)),
        ("W_North", (7.8, 0.16, 1.25), (0, 3.62, 0.625)),
        ("W_SouthL", (3.1, 0.16, 1.25), (-2.35, -3.62, 0.625)),
        ("W_SouthR", (3.1, 0.16, 1.25), (2.35, -3.62, 0.625)),
        ("W_InNL", (0.12, 1.6, 1.10), (-0.70, 2.7, 0.55)),
        ("W_InSL", (0.12, 1.6, 1.10), (-0.70, -2.7, 0.55)),
        ("W_InNR", (0.12, 1.6, 1.10), (0.70, 2.7, 0.55)),
        ("W_InSR", (0.12, 1.6, 1.10), (0.70, -2.7, 0.55)),
        ("W_DivL", (2.8, 0.12, 1.10), (-2.3, 0.55, 0.55)),
        ("W_DivR", (2.8, 0.12, 1.10), (2.3, 0.55, 0.55)),
        ("W_DivLB", (2.8, 0.12, 1.10), (-2.3, -0.55, 0.55)),
        ("W_DivRB", (2.8, 0.12, 1.10), (2.3, -0.55, 0.55)),
    ]
    for nm, sz, loc in walls:
        make_box(nm, sz, loc, mats["panel"], 0.02, parent=root)
        make_box(f"{nm}_Cap", (sz[0] + 0.03, sz[1] + 0.03, 0.06), (loc[0], loc[1], sz[2] + 0.03), mats["silver"], 0.01, parent=root)
    for sx, sy in ((-0.7, -1.7), (0.7, -1.7), (-0.7, 1.7), (0.7, 1.7)):
        make_box(f"LED_FO_Door_{sx}_{sy}", (0.08, 0.22, 0.04), (sx, sy, 1.05), mats["LED_Green"], 0.006, parent=root)
    return [root]


def make_room_101(mats):
    root = make_pivot("R101_Root")
    make_box("R101_Pad", (2.3, 2.2, 0.03), (0, 0, 0.015), mats["silver"], 0.01, parent=root)
    av = build_avatar("R101", mats, (0.35, -0.25, 0.03), -0.75, "vr", scale=0.68, vr=True)
    av.parent = root
    cnc = make_pivot("R101_CNC", (-0.45, 0.35, 0.03), parent=root)
    make_box("R101_Base", (0.85, 0.72, 0.36), (0, 0, 0.18), mats["slate"], 0.025, parent=cnc)
    make_box("R101_Arch", (0.82, 0.16, 0.65), (0, 0.22, 0.62), mats["amber"], 0.02, parent=cnc)
    spindle = make_pivot("R101_Spindle", (0, -0.04, 0.65), parent=cnc)
    make_cyl("R101_Head", 0.09, 0.06, 0.24, (0, 0, 0), mats["steel"], 16, parent=spindle)
    make_cyl("LED_R101_Warn", 0.06, 0.06, 0.08, (0, 0.22, 0.98), mats["LED_Amber"], 16, parent=cnc)
    anim_rot(spindle, [(1, (0, 0, 0)), (61, (0, 0, math.pi)), (121, (0, 0, 2 * math.pi))])
    for cx, cy in ((0.65, -0.55), (-0.75, -0.55)):
        make_cyl(f"R101_Cone_{cx}", 0.09, 0.02, 0.22, (cx, cy, 0.14), mats["amber"], 14, parent=root)
    make_box("R101_Board", (0.75, 0.06, 0.58), (0.45, 0.75, 0.52), mats["panel"], 0.015, parent=root)
    make_box("LED_R101_Prog", (0.55, 0.02, 0.10), (0.45, 0.71, 0.56), mats["LED_Green"], 0.004, parent=root)
    return [root]


def make_room_102(mats):
    root = make_pivot("R102_Root")
    make_box("R102_Pad", (2.3, 2.2, 0.03), (0, 0, 0.015), mats["silver"], 0.01, parent=root)
    av = build_avatar("R102", mats, (-0.42, -0.25, 0.03), 0.65, "inspect", scale=0.68, tablet=True)
    av.parent = root
    rov = make_pivot("R102_Rover", (0.38, 0.25, 0.03), parent=root)
    make_box("R102_RovBody", (0.48, 0.58, 0.22), (0, 0, 0.20), mats["panel"], 0.025, parent=rov)
    make_box("R102_RovTop", (0.32, 0.36, 0.08), (0, 0, 0.34), mats["amber"], 0.015, parent=rov)
    for wx in (-0.28, 0.28):
        for wy in (-0.20, 0.20):
            make_cyl(f"R102_Wh_{wx}_{wy}", 0.10, 0.10, 0.07, (wx, wy, 0.10), mats["dark"], 16, (0, math.pi / 2, 0), parent=rov)
    ring = make_pivot("R102_ScanRing", (0, 0, 0.36), parent=rov)
    make_cyl("LED_R102_Bbox", 0.44, 0.44, 0.025, (0, 0, 0), mats["LED_Blue"], 32, parent=ring)
    make_sphere("LED_R102_Lock", 0.045, (0, 0, 0.12), mats["LED_Green"], parent=ring)
    anim_rot(ring, [(1, (0.15, 0, 0)), (61, (-0.15, 0, math.pi)), (121, (0.15, 0, 2 * math.pi))])
    return [root]


def make_room_103(mats):
    root = make_pivot("R103_Root")
    make_box("R103_Pad", (2.3, 2.2, 0.03), (0, 0, 0.015), mats["silver"], 0.01, parent=root)
    av = build_avatar("R103", mats, (0.0, -0.58, 0.03), 0.0, "type", scale=0.68)
    av.parent = root
    tbl = make_pivot("R103_Table", (0, 0.05, 0.03), parent=root)
    make_box("R103_Top", (1.35, 0.72, 0.05), (0, 0, 0.54), mats["panel"], 0.015, parent=tbl)
    for sx in (-0.58, 0.58):
        for sy in (-0.28, 0.28):
            make_cyl(f"R103_Leg_{sx}_{sy}", 0.025, 0.02, 0.54, (sx, sy, 0.27), mats["steel"], 12, parent=tbl)
    zones = [(-0.42, -0.14, 0.16, "LED_Green"), (0, -0.14, 0.22, "LED_Blue"), (0.42, -0.14, 0.14, "LED_Green"),
             (-0.42, 0.16, 0.18, "LED_Amber"), (0, 0.16, 0.24, "LED_Green"), (0.42, 0.16, 0.16, "LED_Blue")]
    for i, (zx, zy, zh, led) in enumerate(zones):
        make_box(f"R103_Z_{i}", (0.28, 0.22, zh), (zx, zy, 0.57 + zh * 0.5), mats["silver"], 0.012, parent=tbl)
        make_box(f"LED_R103_Z_{i}", (0.07, 0.07, 0.04), (zx, zy, 0.58 + zh), mats[led], 0.006, parent=tbl)
    radar = make_pivot("R103_Radar", (0, 0.72, 0.65), parent=root)
    for i, mx in enumerate((-0.52, 0.0, 0.52)):
        make_box(f"R103_Mon_{i}", (0.46, 0.03, 0.34), (mx, 0.72, 0.62), mats["dark"], 0.008, parent=root)
        make_box(f"LED_R103_Scr_{i}", (0.42, 0.01, 0.30), (mx, 0.70, 0.62), mats["LED_Blue" if i != 1 else "LED_Green"], 0.003, parent=root)
    make_cyl("R103_Dish", 0.10, 0.04, 0.06, (0, 0, 0.30), mats["steel"], 16, (0.6, 0, 0), parent=radar)
    anim_rot(radar, [(1, (0, 0, 0)), (61, (0, 0, math.pi)), (121, (0, 0, 2 * math.pi))])
    return [root]


def make_room_104(mats):
    root = make_pivot("R104_Root")
    make_box("R104_Pad", (2.3, 2.2, 0.03), (0, 0, 0.015), mats["silver"], 0.01, parent=root)
    av = build_avatar("R104", mats, (-0.48, -0.30, 0.03), 0.55, "present", scale=0.68)
    av.parent = root
    kiosk = make_pivot("R104_Kiosk", (0.28, 0.52, 0.03), parent=root)
    make_box("R104_Wall", (1.25, 0.10, 0.92), (0, 0, 0.46), mats["panel"], 0.02, parent=kiosk)
    for i in range(4):
        mk = "LED_Green" if i < 3 else "LED_Blue"
        make_box(f"LED_R104_Step_{i}", (0.16, 0.03, 0.10), (-0.42 + i * 0.28, -0.06, 0.72), mats[mk], 0.006, parent=kiosk)
    make_box("R104_Quiz", (0.58, 0.03, 0.24), (-0.22, -0.06, 0.46), mats["floor"], 0.008, parent=kiosk)
    make_box("LED_R104_Ans", (0.32, 0.03, 0.24), (0.32, -0.06, 0.46), mats["LED_Amber"], 0.008, parent=kiosk)
    make_box("LED_R104_Bar", (0.76, 0.03, 0.08), (-0.12, -0.06, 0.20), mats["LED_Green"], 0.004, parent=kiosk)
    orb = make_pivot("R104_Orb", (0.35, -0.20, 0.72), parent=root)
    make_sphere("LED_R104_Orb", 0.09, (0, 0, 0), mats["LED_Blue"], sub=2, parent=orb)
    anim_rot(orb, [(1, (0, 0, 0)), (61, (0, 0, math.pi)), (121, (0, 0, 2 * math.pi))])
    return [root]


def make_hall_wall(mats):
    root = make_pivot("HW_Root")
    make_box("HW_Wall", (4.2, 0.30, 2.0), (0, 0, 1.0), mats["panel"], 0.025, parent=root)
    make_box("HW_Trim", (4.26, 0.38, 0.10), (0, 0, 2.02), mats["silver"], 0.015, parent=root)
    make_box("LED_HW_Wash", (3.8, 0.04, 0.03), (0, -0.18, 1.95), mats["LED_Blue"], 0.004, parent=root)
    for sx in (-1.25, 0.0, 1.25):
        for sz in (0.92, 1.50):
            make_box(f"HW_Pl_{sx}_{sz}", (0.82, 0.06, 0.44), (sx, -0.16, sz), mats["silver"], 0.012, parent=root)
            make_box(f"LED_HW_Pip_{sx}_{sz}", (0.06, 0.02, 0.06), (sx + 0.32, -0.195, sz + 0.14), mats["LED_Blue"], 0.003, parent=root)
    make_box("HW_Shelf", (3.2, 0.36, 0.08), (0, -0.30, 0.44), mats["silver"], 0.015, parent=root)
    make_cyl("HW_Cup", 0.12, 0.18, 0.34, (-0.85, -0.32, 0.65), mats["gold"], 20, parent=root)
    make_sphere("LED_HW_Gem", 0.045, (-0.85, -0.32, 0.86), mats["LED_Amber"], parent=root)
    make_cyl("HW_Scroll", 0.07, 0.07, 0.44, (0.85, -0.32, 0.56), mats["panel"], 18, (0, math.pi / 2, 0), parent=root)
    make_cyl("LED_HW_Seal", 0.08, 0.08, 0.05, (0.85, -0.32, 0.56), mats["LED_Green"], 16, (0, math.pi / 2, 0), parent=root)
    return [root]


def make_plaque(mats):
    root = make_pivot("Pl_Root")
    make_box("Pl_Body", (0.84, 0.08, 0.54), (0, 0, 0.27), mats["silver"], 0.015, parent=root)
    make_box("Pl_Face", (0.74, 0.04, 0.44), (0, -0.03, 0.27), mats["panel"], 0.008, parent=root)
    make_box("LED_Pl_Pip", (0.05, 0.02, 0.05), (0.30, -0.05, 0.42), mats["LED_Blue"], 0.003, parent=root)
    return [root]


def make_trophy(mats):
    root = make_pivot("Tr_Root")
    make_box("Tr_Base", (0.36, 0.36, 0.10), (0, 0, 0.05), mats["slate"], 0.015, parent=root)
    make_cyl("Tr_Stem", 0.06, 0.05, 0.18, (0, 0, 0.19), mats["gold"], 18, parent=root)
    make_cyl("Tr_Cup", 0.09, 0.18, 0.26, (0, 0, 0.40), mats["gold"], 22, parent=root)
    make_sphere("LED_Tr_Gem", 0.045, (0, 0, 0.56), mats["LED_Amber"], parent=root)
    return [root]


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
