"""
Blender 4.5 Open-World Environment Builder
Generates:
  - public/models/world_arena.glb (stepped compound, pathways, hub rings, perimeter beacons, tech trees)
  - public/models/zone_arch.glb (beveled station portal arch + chevron pad)
"""

import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
if HERE not in sys.path:
    sys.path.insert(0, HERE)

import bpy
from studio_lib import anim_loc, anim_rot, export_glb, make_box, make_cyl, make_pivot, make_sphere, reset_scene

MODELS = os.path.join(ROOT, "public", "models")

ZONES = [
    ("LLM", (-13.0, -11.0), "LED_Green"),
    ("CV", (13.0, -11.0), "LED_Blue"),
    ("GEN", (15.5, 3.5), "LED_Amber"),
    ("ROB", (10.0, 15.0), "LED_Amber"),
    ("HALL", (-11.5, 14.0), "LED_Blue"),
]


def _make_torus(name, maj, min_r, loc, mat, rot=(0, 0, 0), parent=None, seg=36):
    bpy.ops.mesh.primitive_torus_add(
        major_segments=seg, minor_segments=10, major_radius=maj, minor_radius=min_r, location=loc, rotation=rot
    )
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    if parent is not None:
        obj.parent = parent
    return obj


def _tech_tree(px, loc, mats, root, scale=1.0):
    t = make_pivot(f"Tree_{px}", loc, parent=root)
    t.scale = (scale, scale, scale)
    make_cyl(f"Trunk_{px}", 0.14, 0.22, 1.3, (0, 0, 0.65), mats["dark"], 8, parent=t)
    for idx, (z, r, h, mk) in enumerate([(1.45, 0.95, 0.75, "slate"), (2.05, 0.72, 0.68, "panel"), (2.58, 0.45, 0.55, "LED_Green")]):
        make_cyl(f"Canopy_{px}_{idx}", r, 0.12, h, (0, 0, z), mats[mk], 6, parent=t)


def build_world_arena(mats):
    root = make_pivot("WorldArena_Root", (0, 0, 0))

    # Main stepped octagonal compound deck (Blender Z-up -> glTF Y-up)
    make_cyl("Arena_Deck_Base", 27.5, 28.5, 0.4, (0, 0, -0.22), mats["dark"], 8, parent=root)
    make_cyl("Arena_Deck_Inner", 24.5, 24.8, 0.12, (0, 0, -0.05), mats["slate"], 8, parent=root)
    _make_torus("LED_Arena_Border", 24.4, 0.06, (0, 0, 0.04), mats["LED_Blue"], parent=root, seg=64)

    # Central Hub Monument (Animated Gyroscope + Floating Core)
    hub = make_pivot("Hub_Monument", (0, 0, 0), parent=root)
    make_cyl("Hub_Plinth_A", 2.2, 2.5, 0.24, (0, 0, 0.12), mats["dark"], 8, parent=hub)
    make_cyl("Hub_Plinth_B", 1.3, 1.6, 0.36, (0, 0, 0.40), mats["panel"], 8, parent=hub)
    _make_torus("LED_Hub_RingBase", 1.45, 0.04, (0, 0, 0.58), mats["LED_Blue"], parent=hub)

    core = make_sphere("LED_Hub_Core", 0.42, (0, 0, 1.85), mats["LED_Blue"], sub=1, parent=hub)
    anim_loc(core, [(1, (0, 0, 1.82)), (61, (0, 0, 2.02)), (121, (0, 0, 1.82))])
    anim_rot(core, [(1, (0, 0, 0)), (61, (0, 0, math.pi)), (121, (0, 0, 2 * math.pi))])

    g1 = _make_torus("Hub_Gyro_A", 0.88, 0.032, (0, 0, 1.85), mats["steel"], rot=(0.55, 0.2, 0), parent=hub)
    g2 = _make_torus("LED_Hub_Gyro_B", 0.68, 0.025, (0, 0, 1.85), mats["LED_Green"], rot=(-0.6, 0.4, 0), parent=hub)
    anim_rot(g1, [(1, (0.55, 0.2, 0)), (61, (0.55 + math.pi, 0.2, math.pi)), (121, (0.55 + 2 * math.pi, 0.2, 2 * math.pi))])
    anim_rot(g2, [(1, (-0.6, 0.4, 0)), (61, (-0.6, 0.4 - math.pi, math.pi)), (121, (-0.6, 0.4 - 2 * math.pi, 2 * math.pi))])

    # Note: In Blender Z-up -> glTF Y-up: glTF (x, z) corresponds to Blender (x, -y)
    for name, (gx, gz), led_mat in ZONES:
        bx, by = gx, -gz
        dist = math.hypot(bx, by)
        ang = math.atan2(by, bx)
        mx, my = bx * 0.5, by * 0.5
        make_box(f"Path_Deck_{name}", (max(1.0, dist - 2.6), 1.15, 0.06), (mx, my, 0.03), mats["dark"], 0.015, rot=(0, 0, ang), parent=root)
        make_box(f"LED_Path_{name}", (max(1.0, dist - 3.0), 0.10, 0.02), (mx, my, 0.065), mats[led_mat], 0.004, rot=(0, 0, ang), parent=root)

        # Station Pad
        make_cyl(f"Pad_{name}", 2.8, 3.1, 0.14, (bx, by, 0.07), mats["dark"], 12, parent=root)
        _make_torus(f"LED_Pad_{name}", 2.85, 0.035, (bx, by, 0.14), mats[led_mat], parent=root)

    # Perimeter Lamp Pylons & Stylized Tech Trees
    for i in range(12):
        ang = i * (2 * math.pi / 12.0)
        px, py = math.cos(ang) * 21.8, math.sin(ang) * 21.8
        make_box(f"Pylon_{i}", (0.42, 0.42, 2.8), (px, py, 1.4), mats["slate"], 0.03, rot=(0, 0, ang), parent=root)
        led = mats["LED_Blue"] if i % 2 == 0 else mats["LED_Amber"]
        make_box(f"LED_Pylon_{i}", (0.14, 0.14, 0.65), (px * 0.985, py * 0.985, 2.55), led, 0.01, rot=(0, 0, ang), parent=root)

    tree_spots = [(-18.5, -2.5), (-18.0, 6.5), (19.0, -5.0), (18.5, 11.5), (-3.0, -19.5), (5.5, -19.0), (0.0, 19.5), (-17.5, -16.5), (17.5, -17.0), (16.5, 17.5)]
    for idx, (tx, ty) in enumerate(tree_spots):
        _tech_tree(f"{idx}", (tx, ty, 0), mats, root, scale=0.9 + (idx % 3) * 0.18)

    out_path = os.path.join(MODELS, "world_arena.glb")
    export_glb([root], out_path)
    print(f"[BLENDER] Exported world_arena.glb ({os.path.getsize(out_path)} bytes)")


def build_zone_arch(mats):
    root = make_pivot("ZoneArch_Root", (0, 0, 0))
    for sx in (-2.05, 2.05):
        make_box(f"Arch_Pillar_{sx:.1f}", (0.36, 0.36, 3.1), (sx, 0, 1.55), mats["slate"], 0.03, parent=root)
        make_box(f"LED_Arch_Strip_{sx:.1f}", (0.08, 0.08, 2.6), (sx * 0.94, -0.16, 1.55), mats["LED_Blue"], 0.01, parent=root)
    make_box("Arch_Beam", (4.55, 0.42, 0.34), (0, 0, 3.22), mats["dark"], 0.03, parent=root)
    make_box("LED_Arch_Top", (3.8, 0.08, 0.08), (0, -0.20, 3.22), mats["LED_Green"], 0.01, parent=root)

    out_path = os.path.join(MODELS, "zone_arch.glb")
    export_glb([root], out_path)
    print(f"[BLENDER] Exported zone_arch.glb ({os.path.getsize(out_path)} bytes)")


def main():
    mats = reset_scene()
    build_world_arena(mats)
    reset_scene()
    mats = reset_scene()
    build_zone_arch(mats)


if __name__ == "__main__":
    main()
