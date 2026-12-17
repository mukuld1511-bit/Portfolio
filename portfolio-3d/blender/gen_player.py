import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
if HERE not in sys.path:
    sys.path.insert(0, HERE)

import bpy
from avatar_rig import build_avatar
from studio_lib import export_glb, reset_scene

OUT_PATH = os.path.join(ROOT, "public", "models", "player_mukul.glb")


def main():
    mats = reset_scene()
    root = build_avatar("Mukul", mats, loc=(0, 0, 0), rot_z=0.0, pose="stand", scale=1.0)
    # Clear baked keyframes so Three.js drives real-time idle/walk/sprint cycles cleanly
    for obj in bpy.data.objects:
        if obj.animation_data:
            obj.animation_data_clear()
    export_glb([root], OUT_PATH)
    print(f"[BLENDER] Exported player avatar: {OUT_PATH} ({os.path.getsize(OUT_PATH)} bytes)")


if __name__ == "__main__":
    main()
