import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)

from studio_lib import anim_loc, anim_rot, make_box, make_cyl, make_pivot, make_sphere


def _leg(px, side, sx, mats, parent):
    hip = make_pivot(f"{px}_Hip_{side}", (sx, 0.0, 0.80), parent=parent)
    make_cyl(f"{px}_Thigh_{side}", 0.068, 0.056, 0.38, (0, 0, -0.19), mats["pants"], 14, parent=hip)
    make_cyl(f"{px}_Shin_{side}", 0.054, 0.044, 0.36, (0, 0, -0.55), mats["pants"], 14, parent=hip)
    make_box(f"{px}_Shoe_{side}", (0.095, 0.21, 0.07), (0, -0.04, -0.76), mats["panel"], 0.015, parent=hip)
    make_box(f"{px}_Sole_{side}", (0.10, 0.215, 0.025), (0, -0.04, -0.788), mats["blue"], 0.008, parent=hip)
    return hip


def _arm(px, side, sx, mats, parent, vr=False, tablet=False, pendant=False):
    sh = make_pivot(f"{px}_Sh_{side}", (sx, 0.0, 0.44), parent=parent)
    make_sphere(f"{px}_ShCap_{side}", 0.058, (0, 0, 0), mats["jacket"], parent=sh)
    make_cyl(f"{px}_UpArm_{side}", 0.052, 0.044, 0.25, (0, 0, -0.125), mats["jacket"], 12, parent=sh)
    el = make_pivot(f"{px}_El_{side}", (0, 0, -0.25), parent=sh)
    make_sphere(f"{px}_ElCap_{side}", 0.042, (0, 0, 0), mats["skin"], parent=el)
    make_cyl(f"{px}_Fore_{side}", 0.040, 0.032, 0.23, (0, 0, -0.115), mats["skin"], 12, parent=el)
    make_box(f"{px}_Hand_{side}", (0.048, 0.065, 0.075), (0, 0, -0.25), mats["skin"], 0.012, parent=el)
    if tablet and side == "L":
        make_box(f"{px}_Tab_{side}", (0.20, 0.14, 0.016), (0.03, -0.08, -0.26), mats["dark"], 0.005, rot=(0.55, 0, 0), parent=el)
        make_box(f"LED_{px}_TabScr", (0.17, 0.11, 0.006), (0.03, -0.085, -0.252), mats["LED_Blue"], 0.002, rot=(0.55, 0, 0), parent=el)
    if pendant and side == "L":
        make_box(f"{px}_Pend", (0.14, 0.10, 0.024), (0.02, -0.06, -0.25), mats["slate"], 0.006, rot=(0.5, 0, 0), parent=el)
        make_box(f"LED_{px}_PendScr", (0.10, 0.06, 0.008), (0.02, -0.065, -0.238), mats["LED_Amber"], 0.002, rot=(0.5, 0, 0), parent=el)
    if vr and side == "R":
        make_cyl(f"{px}_Ctrl", 0.02, 0.022, 0.10, (0, -0.04, -0.26), mats["panel"], 10, rot=(1.2, 0, 0), parent=el)
        make_sphere(f"LED_{px}_CtrlRing", 0.025, (0, -0.09, -0.24), mats["LED_Blue"], parent=el)
    return sh, el


def build_avatar(px, mats, loc=(0, 0, 0), rot_z=0.0, pose="type", scale=1.0, vr=False, tablet=False):
    root = make_pivot(f"{px}_AvatarRoot", loc, (0, 0, rot_z))
    root.scale = (scale, scale, scale)
    pelvis = make_pivot(f"{px}_Pelvis", (0, 0, 0.80), parent=root)
    make_box(f"{px}_Hips", (0.28, 0.18, 0.12), (0, 0, 0.02), mats["pants"], 0.03, parent=pelvis)
    make_box(f"{px}_Belt", (0.29, 0.19, 0.032), (0, 0, 0.075), mats["dark"], 0.008, parent=pelvis)
    make_box(f"{px}_Buckle", (0.055, 0.02, 0.036), (0, -0.098, 0.075), mats["steel"], 0.004, parent=pelvis)
    _leg(px, "L", -0.085, mats, root)
    _leg(px, "R", 0.085, mats, root)

    torso = make_pivot(f"{px}_Torso", (0, 0, 0.09), parent=pelvis)
    make_box(f"{px}_Shirt", (0.26, 0.17, 0.44), (0, -0.006, 0.23), mats["shirt"], 0.035, parent=torso)
    for sx in (-0.095, 0.095):
        make_box(f"{px}_Jacket_{sx:.1f}", (0.14, 0.185, 0.45), (sx, 0.006, 0.23), mats["jacket"], 0.03, parent=torso)
    make_box(f"{px}_JacketBack", (0.31, 0.11, 0.45), (0, 0.045, 0.23), mats["jacket"], 0.03, parent=torso)
    make_box(f"{px}_Badge", (0.045, 0.012, 0.06), (0.08, -0.098, 0.30), mats["panel"], 0.004, parent=torso)
    make_box(f"LED_{px}_BadgePip", (0.025, 0.008, 0.012), (0.08, -0.104, 0.315), mats["LED_Blue"], 0.002, parent=torso)

    head = make_pivot(f"{px}_Head", (0, 0, 0.48), parent=torso)
    make_cyl(f"{px}_Neck", 0.046, 0.052, 0.09, (0, 0, 0.03), mats["skin"], 14, parent=head)
    make_sphere(f"{px}_Skull", 0.115, (0, -0.01, 0.16), mats["skin"], (0.92, 1.0, 1.08), sub=3, parent=head)
    make_box(f"{px}_Nose", (0.024, 0.035, 0.042), (0, -0.12, 0.15), mats["skin"], 0.008, parent=head)
    make_sphere(f"{px}_HairTop", 0.122, (0, 0.01, 0.20), mats["hair"], (0.96, 1.05, 0.90), sub=2, parent=head)
    make_box(f"{px}_HairFront", (0.17, 0.09, 0.055), (0, -0.065, 0.245), mats["hair"], 0.02, rot=(-0.2, 0, 0), parent=head)
    if vr:
        make_box(f"{px}_VR", (0.20, 0.09, 0.085), (0, -0.11, 0.17), mats["panel"], 0.02, parent=head)
        make_box(f"LED_{px}_VRVisor", (0.17, 0.02, 0.028), (0, -0.155, 0.17), mats["LED_Blue"], 0.005, parent=head)
    else:
        for gx in (-0.048, 0.048):
            make_box(f"{px}_Lens_{gx:.2f}", (0.065, 0.016, 0.042), (gx, -0.122, 0.168), mats["glass"], 0.004, parent=head)
        make_box(f"{px}_Bridge", (0.19, 0.014, 0.012), (0, -0.122, 0.184), mats["dark"], 0.003, parent=head)

    sh_l, el_l = _arm(px, "L", -0.195, mats, torso, vr=vr, tablet=tablet, pendant=(pose == "control"))
    sh_r, el_r = _arm(px, "R", 0.195, mats, torso, vr=vr)

    anim_loc(pelvis, [(1, (0, 0, 0.80)), (61, (0, 0, 0.818)), (121, (0, 0, 0.80))])
    if pose == "type":
        anim_rot(torso, [(1, (0.08, 0, 0)), (61, (0.10, 0, 0)), (121, (0.08, 0, 0))])
        anim_rot(head, [(1, (0.16, 0, -0.14)), (61, (0.14, 0, 0.14)), (121, (0.16, 0, -0.14))])
        anim_rot(sh_l, [(1, (-0.42, 0, 0.10)), (61, (-0.48, 0, 0.12)), (121, (-0.42, 0, 0.10))])
        anim_rot(sh_r, [(1, (-0.46, 0, -0.10)), (61, (-0.42, 0, -0.12)), (121, (-0.46, 0, -0.10))])
        anim_rot(el_l, [(1, (-1.05, 0, -0.15)), (31, (-1.20, 0, -0.15)), (61, (-1.02, 0, -0.15)), (91, (-1.18, 0, -0.15)), (121, (-1.05, 0, -0.15))])
        anim_rot(el_r, [(1, (-1.18, 0, 0.15)), (31, (-1.02, 0, 0.15)), (61, (-1.20, 0, 0.15)), (91, (-1.04, 0, 0.15)), (121, (-1.18, 0, 0.15))])
    elif pose in ("inspect", "vr"):
        anim_rot(head, [(1, (0.05, 0.04, -0.22)), (61, (-0.04, -0.04, 0.22)), (121, (0.05, 0.04, -0.22))])
        anim_rot(sh_l, [(1, (-0.52 if tablet else -0.15, 0, 0.1)), (61, (-0.60 if tablet else -0.22, 0, 0.1)), (121, (-0.52 if tablet else -0.15, 0, 0.1))])
        anim_rot(el_l, [(1, (-1.05 if tablet else -0.5, 0, -0.1)), (61, (-1.12 if tablet else -0.65, 0, -0.1)), (121, (-1.05 if tablet else -0.5, 0, -0.1))])
        anim_rot(sh_r, [(1, (-0.75, 0, -0.15)), (61, (-1.05, 0, -0.05)), (121, (-0.75, 0, -0.15))])
        anim_rot(el_r, [(1, (-0.65, 0, 0.1)), (61, (-0.45, 0, 0.1)), (121, (-0.65, 0, 0.1))])
    elif pose == "sketch":
        anim_rot(torso, [(1, (0.14, 0, 0)), (61, (0.16, 0, 0)), (121, (0.14, 0, 0))])
        anim_rot(head, [(1, (0.28, 0, -0.06)), (61, (0.24, 0, 0.08)), (121, (0.28, 0, -0.06))])
        anim_rot(sh_l, [(1, (-0.45, 0, 0.1)), (61, (-0.45, 0, 0.1)), (121, (-0.45, 0, 0.1))])
        anim_rot(el_l, [(1, (-0.95, 0, -0.2)), (61, (-0.95, 0, -0.2)), (121, (-0.95, 0, -0.2))])
        anim_rot(sh_r, [(1, (-0.55, 0, -0.05)), (41, (-0.68, 0, -0.18)), (81, (-0.60, 0, 0.05)), (121, (-0.55, 0, -0.05))])
        anim_rot(el_r, [(1, (-0.95, 0, 0.1)), (61, (-1.15, 0, 0.2)), (121, (-0.95, 0, 0.1))])
    elif pose == "control":
        anim_rot(head, [(1, (0.05, 0, -0.25)), (61, (-0.05, 0, 0.15)), (121, (0.05, 0, -0.25))])
        anim_rot(sh_l, [(1, (-0.50, 0, 0.08)), (61, (-0.55, 0, 0.08)), (121, (-0.50, 0, 0.08))])
        anim_rot(el_l, [(1, (-1.10, 0, -0.18)), (61, (-1.16, 0, -0.18)), (121, (-1.10, 0, -0.18))])
        anim_rot(sh_r, [(1, (-0.55, 0, -0.1)), (61, (-0.70, 0, -0.02)), (121, (-0.55, 0, -0.1))])
        anim_rot(el_r, [(1, (-1.00, 0, 0.15)), (61, (-0.82, 0, 0.15)), (121, (-1.00, 0, 0.15))])
    else:
        anim_rot(head, [(1, (0, 0, -0.12)), (61, (0, 0, 0.12)), (121, (0, 0, -0.12))])
        anim_rot(sh_l, [(1, (-0.20, 0, 0.15)), (61, (-0.35, 0, 0.22)), (121, (-0.20, 0, 0.15))])
        anim_rot(el_l, [(1, (-0.55, 0, -0.1)), (61, (-0.75, 0, -0.1)), (121, (-0.55, 0, -0.1))])
        anim_rot(sh_r, [(1, (-0.65, 0, -0.20)), (61, (-0.95, 0, -0.32)), (121, (-0.65, 0, -0.20))])
        anim_rot(el_r, [(1, (-0.75, 0, 0.15)), (61, (-0.45, 0, 0.25)), (121, (-0.75, 0, 0.15))])
    return root
