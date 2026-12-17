import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
if HERE not in sys.path:
    sys.path.insert(0, HERE)

from avatar_rig import build_avatar
from studio_lib import anim_loc, anim_rot, export_glb, make_box, make_cyl, make_pivot, make_sphere, render_png, reset_scene

MODELS = os.path.join(ROOT, "public", "models")
FALLBACK = os.path.join(ROOT, "public", "fallback")


def _desk(px, loc, mats, w=1.25, d=0.62, h=0.76):
    root = make_pivot(f"{px}_Desk", loc)
    make_box(f"{px}_Top", (w, d, 0.04), (0, 0, h), mats["panel"], 0.015, parent=root)
    for sx in (-w * 0.44, w * 0.44):
        for sy in (-d * 0.38, d * 0.38):
            make_cyl(f"{px}_Leg", 0.022, 0.018, h, (sx, sy, h * 0.5), mats["silver"], 12, parent=root)
    return root


def make_neural_core(mats):
    roots = [build_avatar("Mukul", mats, (0.05, 0.28, 0), 0.0, "type")]
    desk = _desk("Ch1", (0.05, -0.28, 0), mats)
    make_box("Ch1_Kbd", (0.36, 0.13, 0.018), (0, 0.10, 0.79), mats["dark"], 0.005, parent=desk)
    make_box("LED_Ch1_Kbd", (0.32, 0.02, 0.008), (0, 0.07, 0.80), mats["LED_Blue"], 0.002, parent=desk)
    for sx, rz in ((-0.28, 0.22), (0.28, -0.22)):
        mon = make_pivot(f"Ch1_Mon_{sx:.1f}", (sx, -0.14, 0.98), (0, 0, rz), parent=desk)
        make_cyl("Ch1_Stand", 0.02, 0.02, 0.20, (0, 0.02, -0.12), mats["silver"], 12, parent=mon)
        make_box("Ch1_Bez", (0.50, 0.025, 0.30), (0, 0, 0), mats["dark"], 0.008, parent=mon)
        make_box("LED_Ch1_Scr", (0.46, 0.01, 0.26), (0, 0.014, 0), mats["LED_Blue"] if sx < 0 else mats["LED_Green"], 0.003, parent=mon)
    rk = make_pivot("Ch1_Rack", (-0.88, -0.15, 0))
    make_box("Ch1_RkBody", (0.52, 0.54, 1.56), (0, 0, 0.78), mats["panel"], 0.025, parent=rk)
    make_box("Ch1_RkFrame", (0.54, 0.50, 1.52), (0, 0.02, 0.78), mats["silver"], 0.02, parent=rk)
    for i in range(5):
        z = 0.26 + i * 0.26
        make_box(f"Ch1_Blade_{i}", (0.44, 0.48, 0.14), (0, -0.04, z), mats["slate"], 0.01, parent=rk)
        mk = "LED_Amber" if i == 3 else ("LED_Blue" if i % 2 else "LED_Green")
        make_box(f"LED_Ch1_Bl_{i}", (0.04, 0.02, 0.04), (-0.16, -0.285, z), mats[mk], 0.004, parent=rk)
    fan = make_pivot("Ch1_Fan", (0, 0, 1.58), parent=rk)
    make_cyl("Ch1_FanRing", 0.18, 0.18, 0.04, (0, 0, 0), mats["steel"], 24, parent=fan)
    for a in (0, 1.05, 2.1):
        make_box(f"Ch1_Fin_{a:.1f}", (0.30, 0.04, 0.015), (0, 0, 0), mats["slate"], 0.004, rot=(0, 0, a), parent=fan)
    anim_rot(fan, [(1, (0, 0, 0)), (61, (0, 0, math.pi)), (121, (0, 0, 2 * math.pi))])
    return roots + [desk, rk]


def make_camera_lens(mats):
    roots = [build_avatar("Mukul", mats, (0.62, 0.15, 0), -0.45, "inspect", tablet=True)]
    rig = make_pivot("Ch2_Rig", (-0.10, 0.18, 0))
    for a in (0.3, 2.4, 4.5):
        make_cyl(f"Ch2_Trip_{a:.1f}", 0.018, 0.014, 1.02, (math.cos(a) * 0.22, math.sin(a) * 0.22, 0.48),
                 mats["slate"], 12, (math.sin(a) * 0.35, -math.cos(a) * 0.35, 0), parent=rig)
    cam_piv = make_pivot("Ch2_CamHead", (0, 0, 1.02), parent=rig)
    make_box("Ch2_CamBody", (0.28, 0.22, 0.20), (0, 0, 0.08), mats["slate"], 0.02, parent=cam_piv)
    make_box("Ch2_Prism", (0.14, 0.12, 0.07), (0, 0, 0.20), mats["silver"], 0.01, parent=cam_piv)
    make_box("LED_Ch2_Tally", (0.04, 0.02, 0.02), (-0.09, -0.115, 0.14), mats["LED_Green"], 0.003, parent=cam_piv)
    for y, r, d, mk in ((-0.16, 0.085, 0.10, "silver"), (-0.25, 0.078, 0.08, "steel"), (-0.31, 0.092, 0.05, "dark")):
        make_cyl(f"Ch2_Lens_{y:.2f}", r, r, d, (0, y, 0.08), mats[mk], 24, (math.pi / 2, 0, 0), parent=cam_piv)
    make_cyl("Ch2_Glass", 0.072, 0.072, 0.02, (0, -0.33, 0.08), mats["glass"], 24, (math.pi / 2, 0, 0), parent=cam_piv)
    anim_rot(cam_piv, [(1, (0, 0, 0.42)), (61, (0, 0, 0.65)), (121, (0, 0, 0.42))])
    tgt = make_pivot("Ch2_Target", (-0.52, -0.55, 1.05))
    make_sphere("Ch2_Obj", 0.15, (0, 0, 0), mats["silver"], (1.1, 0.9, 1.0), sub=2, parent=tgt)
    make_cyl("LED_Ch2_Ring", 0.26, 0.26, 0.02, (0, 0, 0), mats["LED_Blue"], 32, (0.3, 0.2, 0), parent=tgt)
    anim_loc(tgt, [(1, (-0.52, -0.55, 1.02)), (61, (-0.52, -0.55, 1.12)), (121, (-0.52, -0.55, 1.02))])
    anim_rot(tgt, [(1, (0, 0, 0)), (61, (0, 0, math.pi)), (121, (0, 0, 2 * math.pi))])
    return roots + [rig, tgt]


def make_diffusion_cloud(mats):
    roots = [build_avatar("Mukul", mats, (-0.18, 0.28, 0), -0.15, "sketch")]
    desk = _desk("Ch3", (-0.05, -0.28, 0), mats, w=1.40, d=0.66)
    make_box("Ch3_PadBase", (0.48, 0.34, 0.03), (-0.12, 0.04, 0.80), mats["silver"], 0.01, rot=(-0.28, 0, 0), parent=desk)
    make_box("LED_Ch3_Canvas", (0.42, 0.28, 0.01), (-0.12, 0.035, 0.818), mats["LED_Blue"], 0.004, rot=(-0.28, 0, 0), parent=desk)
    make_cyl("Ch3_Proj", 0.18, 0.22, 0.06, (0.42, -0.04, 0.81), mats["slate"], 24, parent=desk)
    make_cyl("LED_Ch3_ProjRing", 0.15, 0.15, 0.02, (0.42, -0.04, 0.845), mats["LED_Green"], 24, parent=desk)
    holo = make_pivot("Ch3_Holo", (0.37, -0.32, 1.14))
    make_sphere("Ch3_Sculpt", 0.16, (0, 0, 0), mats["panel"], (1, 1, 1.15), sub=2, parent=holo)
    for i in range(6):
        a = i * math.pi / 3
        mk = "LED_Amber" if i == 0 else ("LED_Blue" if i % 2 else "cyan")
        make_box(f"Ch3_Px_{i}", (0.045, 0.045, 0.045), (math.cos(a) * 0.24, math.sin(a) * 0.24, (i - 2.5) * 0.03), mats[mk], 0.006, parent=holo)
    anim_rot(holo, [(1, (0, 0, 0)), (61, (0, 0, math.pi)), (121, (0, 0, 2 * math.pi))])
    anim_loc(holo, [(1, (0.37, -0.32, 1.12)), (61, (0.37, -0.32, 1.20)), (121, (0.37, -0.32, 1.12))])
    return roots + [desk, holo]


def make_robot_arm(mats):
    roots = [build_avatar("Mukul", mats, (0.68, 0.18, 0), -0.55, "control")]
    rb = make_pivot("Ch4_Robot", (-0.42, -0.10, 0))
    make_cyl("Ch4_Base", 0.30, 0.26, 0.14, (0, 0, 0.07), mats["panel"], 24, parent=rb)
    turret = make_pivot("Ch4_Turret", (0, 0, 0.14), parent=rb)
    make_cyl("Ch4_TurCyl", 0.20, 0.18, 0.22, (0, 0, 0.11), mats["silver"], 20, parent=turret)
    make_cyl("Ch4_ShServo", 0.11, 0.11, 0.24, (0, 0, 0.24), mats["amber"], 20, (0, math.pi / 2, 0), parent=turret)
    arm1 = make_pivot("Ch4_Arm1", (0, 0, 0.24), parent=turret)
    make_box("Ch4_Link1", (0.12, 0.14, 0.56), (0, 0, 0.28), mats["panel"], 0.025, parent=arm1)
    make_cyl("Ch4_Piston", 0.025, 0.025, 0.44, (0.09, 0, 0.26), mats["steel"], 12, parent=arm1)
    arm2 = make_pivot("Ch4_Arm2", (0, 0, 0.56), parent=arm1)
    make_cyl("Ch4_ElServo", 0.09, 0.09, 0.22, (0, 0, 0), mats["amber"], 20, (0, math.pi / 2, 0), parent=arm2)
    make_box("Ch4_Link2", (0.10, 0.50, 0.10), (0, -0.25, 0), mats["silver"], 0.02, parent=arm2)
    wrist = make_pivot("Ch4_Wrist", (0, -0.50, 0), parent=arm2)
    make_cyl("Ch4_WrServo", 0.065, 0.065, 0.14, (0, 0, 0), mats["amber"], 16, (math.pi / 2, 0, 0), parent=wrist)
    make_box("LED_Ch4_Status", (0.04, 0.04, 0.04), (0, -0.04, 0.06), mats["LED_Green"], 0.008, parent=wrist)
    make_box("Ch4_ClawL", (0.025, 0.12, 0.04), (-0.06, -0.10, 0), mats["steel"], 0.005, parent=wrist)
    make_box("Ch4_ClawR", (0.025, 0.12, 0.04), (0.06, -0.10, 0), mats["steel"], 0.005, parent=wrist)
    make_box("LED_Ch4_Payload", (0.09, 0.09, 0.09), (0, -0.12, 0), mats["LED_Blue"], 0.015, parent=wrist)
    anim_rot(turret, [(1, (0, 0, -0.35)), (61, (0, 0, 0.35)), (121, (0, 0, -0.35))])
    anim_rot(arm1, [(1, (0.28, 0, 0)), (61, (0.08, 0, 0)), (121, (0.28, 0, 0))])
    anim_rot(arm2, [(1, (-0.15, 0, 0)), (61, (0.25, 0, 0)), (121, (-0.15, 0, 0))])
    return roots + [rb]


def make_project_orbit(mats):
    roots = [build_avatar("Mukul", mats, (-0.75, 0.18, 0), 0.85, "present")]
    pod = make_pivot("Ch5_Console", (0.30, -0.15, 0))
    make_cyl("Ch5_Base", 0.72, 0.68, 0.12, (0, 0, 0.06), mats["silver"], 36, parent=pod)
    make_cyl("Ch5_Table", 0.64, 0.66, 0.68, (0, 0, 0.46), mats["panel"], 36, parent=pod)
    make_cyl("LED_Ch5_Trim", 0.665, 0.665, 0.02, (0, 0, 0.78), mats["LED_Blue"], 36, parent=pod)
    carousel = make_pivot("Ch5_Carousel", (0, 0, 0.82), parent=pod)
    for i in range(5):
        a = i * 2 * math.pi / 5
        px, py = math.cos(a) * 0.42, math.sin(a) * 0.42
        make_cyl(f"Ch5_Ped_{i}", 0.11, 0.11, 0.06, (px, py, 0.03), mats["silver"], 18, parent=carousel)
        if i == 0:
            make_box("Ch5_Drone", (0.10, 0.14, 0.04), (px, py, 0.12), mats["slate"], 0.01, parent=carousel)
            for rx, ry in ((-0.08, -0.08), (0.08, -0.08), (-0.08, 0.08), (0.08, 0.08)):
                make_cyl(f"Ch5_Rot_{rx}_{ry}", 0.045, 0.045, 0.008, (px + rx, py + ry, 0.15), mats["steel"], 12, parent=carousel)
        elif i == 1:
            make_box("Ch5_Fin", (0.14, 0.02, 0.12), (px, py, 0.13), mats["dark"], 0.004, parent=carousel)
            make_box("LED_Ch5_Fin", (0.11, 0.01, 0.09), (px, py - 0.012, 0.13), mats["LED_Green"], 0.002, parent=carousel)
        elif i == 2:
            for h in (0.09, 0.14, 0.19):
                make_cyl(f"Ch5_Rag_{h:.2f}", 0.07, 0.07, 0.035, (px, py, h), mats["steel"], 16, parent=carousel)
        elif i == 3:
            make_sphere("Ch5_Mind", 0.075, (px, py, 0.14), mats["cyan"], sub=2, parent=carousel)
        else:
            make_box("Ch5_Core", (0.13, 0.13, 0.13), (px, py, 0.15), mats["dark"], 0.015, parent=carousel)
            make_box("LED_Ch5_Core", (0.14, 0.14, 0.04), (px, py, 0.15), mats["LED_Amber"], 0.006, parent=carousel)
    make_box("Ch5_HeroNode", (0.18, 0.18, 0.18), (0, 0, 0.22), mats["panel"], 0.02, parent=carousel)
    make_box("LED_Ch5_Hero", (0.19, 0.19, 0.05), (0, 0, 0.22), mats["LED_Green"], 0.008, parent=carousel)
    anim_rot(carousel, [(1, (0, 0, 0)), (61, (0, 0, math.pi)), (121, (0, 0, 2 * math.pi))])
    return roots + [pod]


JOBS = [
    ("neural_core", make_neural_core, "ch01.png", (2.2, -3.1, 1.90), (0.0, 0.0, 0.96)),
    ("camera_lens", make_camera_lens, "ch02.png", (2.5, -3.5, 1.85), (0.05, -0.1, 0.90)),
    ("diffusion_cloud", make_diffusion_cloud, "ch03.png", (2.0, -3.2, 1.80), (0.05, -0.05, 0.92)),
    ("robot_arm", make_robot_arm, "ch04.png", (2.5, -3.5, 1.85), (0.10, 0.0, 0.88)),
    ("project_orbit", make_project_orbit, "ch05.png", (2.3, -3.4, 1.85), (-0.1, 0.0, 0.88)),
]


def main():
    for name, fn, png, cam, tgt in JOBS:
        mats = reset_scene()
        roots = fn(mats)
        export_glb(roots, os.path.join(MODELS, f"{name}.glb"))
        render_png(cam, tgt, os.path.join(FALLBACK, png), mats)
        if name == "neural_core":
            render_png((2.3, -3.2, 1.95), (0.0, 0.0, 0.98), os.path.join(FALLBACK, "hero.png"), mats)


if __name__ == "__main__":
    main()
