"""
Blender 4.5 Procedural 3D Animated AI / LLM Agentic & Project Studio Builder
Generates:
  - d:/Portfolio/blender/agentic_studio.blend
  - d:/Portfolio/assets/3d/agentic_studio.glb
  - d:/Portfolio/assets/3d/studio_glb_data.js (file:// fallback wrapper)
"""

import os
import math
import base64
import json
import bpy
from mathutils import Vector, Euler

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(SCRIPT_DIR)
BLEND_OUT = os.path.join(SCRIPT_DIR, "agentic_studio.blend")
GLB_OUT = os.path.join(ROOT_DIR, "assets", "3d", "agentic_studio.glb")
B64_JS_OUT = os.path.join(ROOT_DIR, "assets", "3d", "studio_glb_data.js")

TOTAL_FRAMES = 240
FPS = 30


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def get_or_create_collection(name, parent=None):
    if name in bpy.data.collections:
        return bpy.data.collections[name]
    col = bpy.data.collections.new(name)
    if parent is None:
        bpy.context.scene.collection.children.link(col)
    else:
        parent.children.link(col)
    return col


def link_to_collection(obj, col):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)


def make_pbr_mat(name, base_color, metallic=0.2, roughness=0.4, emission=None, emission_strength=0.0):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (*base_color, 1.0)
        if "Metallic" in bsdf.inputs:
            bsdf.inputs["Metallic"].default_value = metallic
        if "Roughness" in bsdf.inputs:
            bsdf.inputs["Roughness"].default_value = roughness
        if emission is not None and emission_strength > 0.0:
            if "Emission Color" in bsdf.inputs:
                bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
            elif "Emission" in bsdf.inputs:
                bsdf.inputs["Emission"].default_value = (*emission, 1.0)
            if "Emission Strength" in bsdf.inputs:
                bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def assign_mat(obj, mat):
    if obj.data is None:
        return
    if len(obj.data.materials) == 0:
        obj.data.materials.append(mat)
    else:
        obj.data.materials[0] = mat


def add_bevel(obj, width=0.015, segments=1):
    mod = obj.modifiers.new(name="Bevel", type="BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"


def create_empty(name, location, col, parent=None):
    empty = bpy.data.objects.new(name, None)
    empty.location = location
    link_to_collection(empty, col)
    if parent is not None:
        empty.parent = parent
    return empty


def create_box(name, size, location, mat, col, rotation=(0, 0, 0), bevel=0.012, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=location, rotation=rotation)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0:
        add_bevel(obj, width=bevel, segments=2)
    assign_mat(obj, mat)
    link_to_collection(obj, col)
    if parent is not None:
        obj.parent = parent
    return obj


def create_cylinder(name, radius, depth, vertices, location, mat, col, rotation=(0, 0, 0), bevel=0.008, parent=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=location, rotation=rotation)
    obj = bpy.context.active_object
    obj.name = name
    if bevel > 0:
        add_bevel(obj, width=bevel, segments=2)
    assign_mat(obj, mat)
    link_to_collection(obj, col)
    if parent is not None:
        obj.parent = parent
    return obj


def create_torus(name, major_r, minor_r, location, mat, col, rotation=(0, 0, 0), parent=None, major_seg=32, minor_seg=8):
    bpy.ops.mesh.primitive_torus_add(
        major_segments=major_seg,
        minor_segments=minor_seg,
        major_radius=major_r,
        minor_radius=minor_r,
        location=location,
        rotation=rotation,
    )
    obj = bpy.context.active_object
    obj.name = name
    assign_mat(obj, mat)
    link_to_collection(obj, col)
    if parent is not None:
        obj.parent = parent
    return obj


def create_ico(name, radius, subdivisions, location, mat, col, parent=None):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=subdivisions, radius=radius, location=location)
    obj = bpy.context.active_object
    obj.name = name
    assign_mat(obj, mat)
    link_to_collection(obj, col)
    if parent is not None:
        obj.parent = parent
    return obj


def set_linear_interpolation(obj):
    if obj.animation_data and obj.animation_data.action:
        for fc in obj.animation_data.action.fcurves:
            for kp in fc.keyframe_points:
                kp.interpolation = "LINEAR"


def keyframe_rotation_loop(obj, axis_turns=(0.0, 0.0, 1.0), start=1, end=TOTAL_FRAMES + 1):
    base_rot = tuple(obj.rotation_euler)
    obj.rotation_euler = base_rot
    obj.keyframe_insert(data_path="rotation_euler", frame=start)
    obj.rotation_euler = (
        base_rot[0] + axis_turns[0] * 2.0 * math.pi,
        base_rot[1] + axis_turns[1] * 2.0 * math.pi,
        base_rot[2] + axis_turns[2] * 2.0 * math.pi,
    )
    obj.keyframe_insert(data_path="rotation_euler", frame=end)
    set_linear_interpolation(obj)


def keyframe_bob_loop(obj, z_amp=0.12, phase=0.0, start=1, end=TOTAL_FRAMES + 1, steps=8):
    base_z = obj.location.z
    for i in range(steps + 1):
        t = i / steps
        frame = int(round(start + t * (end - start)))
        obj.location.z = base_z + math.sin(t * 2.0 * math.pi + phase) * z_amp
        obj.keyframe_insert(data_path="location", index=2, frame=frame)


def build_studio():
    clear_scene()
    scene = bpy.context.scene
    scene.frame_start = 1
    scene.frame_end = TOTAL_FRAMES
    scene.render.fps = FPS

    # Collections
    col_arch = get_or_create_collection("Studio_Architecture")
    col_core = get_or_create_collection("Agentic_Core")
    col_estime = get_or_create_collection("Station_ESTIME")
    col_drone = get_or_create_collection("Station_Drone")
    col_rag = get_or_create_collection("Station_RAG")
    col_kg = get_or_create_collection("Station_MindBloom")
    col_synthe = get_or_create_collection("Station_SYNTHE")
    col_flow = get_or_create_collection("Agentic_DataFlows")
    col_lights = get_or_create_collection("Studio_Lighting")

    # Materials (Architectural Obsidian + Anodized Slate + Precision Cyan/Amber/Emerald/Violet)
    m_obsidian = make_pbr_mat("Mat_ObsidianFloor", (0.035, 0.045, 0.068), metallic=0.35, roughness=0.42)
    m_slate_dark = make_pbr_mat("Mat_SlateDark", (0.075, 0.095, 0.135), metallic=0.55, roughness=0.32)
    m_anodized = make_pbr_mat("Mat_AnodizedMetal", (0.14, 0.17, 0.23), metallic=0.82, roughness=0.26)
    m_graphite = make_pbr_mat("Mat_Graphite", (0.055, 0.068, 0.095), metallic=0.25, roughness=0.55)
    m_brushed = make_pbr_mat("Mat_BrushedSteel", (0.36, 0.42, 0.50), metallic=0.90, roughness=0.22)
    m_screen = make_pbr_mat("Mat_MonitorScreen", (0.02, 0.08, 0.14), metallic=0.1, roughness=0.15, emission=(0.08, 0.52, 0.72), emission_strength=1.4)

    m_cyan = make_pbr_mat("Mat_EmitCyan", (0.13, 0.83, 0.93), metallic=0.1, roughness=0.2, emission=(0.13, 0.83, 0.93), emission_strength=3.2)
    m_amber = make_pbr_mat("Mat_EmitAmber", (0.96, 0.62, 0.04), metallic=0.1, roughness=0.2, emission=(0.96, 0.62, 0.04), emission_strength=3.0)
    m_emerald = make_pbr_mat("Mat_EmitEmerald", (0.06, 0.73, 0.51), metallic=0.1, roughness=0.2, emission=(0.06, 0.73, 0.51), emission_strength=3.0)
    m_violet = make_pbr_mat("Mat_EmitViolet", (0.55, 0.36, 0.96), metallic=0.1, roughness=0.2, emission=(0.55, 0.36, 0.96), emission_strength=3.0)
    m_coral = make_pbr_mat("Mat_EmitCoral", (0.96, 0.25, 0.37), metallic=0.1, roughness=0.2, emission=(0.96, 0.25, 0.37), emission_strength=2.8)
    m_glass = make_pbr_mat("Mat_DarkGlass", (0.08, 0.16, 0.24), metallic=0.15, roughness=0.08, emission=(0.05, 0.22, 0.32), emission_strength=0.6)

    # =========================================================================
    # 1. STUDIO ARCHITECTURE & COMMAND DESK
    # =========================================================================
    create_cylinder("Studio_Floor_Base", 9.6, 0.24, 8, (0, 0, -0.18), m_graphite, col_arch, bevel=0.02)
    create_cylinder("Studio_Floor_Deck", 8.8, 0.14, 8, (0, 0, -0.05), m_obsidian, col_arch, bevel=0.015)
    create_torus("Studio_Trim_Outer", 8.55, 0.025, (0, 0, 0.02), m_cyan, col_arch, major_seg=64, minor_seg=10)
    create_torus("Studio_Trim_Inner", 2.8, 0.022, (0, 0, 0.025), m_amber, col_arch, major_seg=64, minor_seg=10)

    # Subtle floor structural grid ribs
    for idx in range(4):
        angle = idx * (math.pi / 4.0)
        create_box(f"Floor_Rib_{idx}", (16.4, 0.05, 0.02), (0, 0, 0.015), m_anodized, col_arch, rotation=(0, 0, angle), bevel=0.005)

    # Backwall acoustic architectural fins behind desk
    for i in range(-3, 4):
        ang = i * 0.24
        r = 7.4
        fx = math.sin(ang) * r
        fy = math.cos(ang) * r
        create_box(f"Backwall_Fin_{i+3}", (0.85, 0.22, 3.6), (fx, fy, 1.8), m_slate_dark, col_arch, rotation=(0, 0, -ang), bevel=0.02)
        strip_mat = m_cyan if i % 2 == 0 else m_amber
        create_box(f"Backwall_Strip_{i+3}", (0.04, 0.04, 3.0), (fx * 0.98, fy * 0.98, 1.8), strip_mat, col_arch, rotation=(0, 0, -ang), bevel=0.005)

    # Central Command Desk
    create_box("Desk_Top_Center", (2.6, 0.95, 0.08), (0, -0.35, 0.78), m_slate_dark, col_arch, bevel=0.018)
    create_box("Desk_Wing_Left", (1.25, 0.78, 0.07), (-1.55, -0.05, 0.78), m_slate_dark, col_arch, rotation=(0, 0, -0.45), bevel=0.015)
    create_box("Desk_Wing_Right", (1.25, 0.78, 0.07), (1.55, -0.05, 0.78), m_slate_dark, col_arch, rotation=(0, 0, 0.45), bevel=0.015)
    create_box("Desk_Leg_Left", (0.14, 0.72, 0.76), (-1.7, -0.1, 0.38), m_anodized, col_arch, bevel=0.01)
    create_box("Desk_Leg_Right", (0.14, 0.72, 0.76), (1.7, -0.1, 0.38), m_anodized, col_arch, bevel=0.01)
    create_box("Desk_Pad", (1.1, 0.44, 0.015), (0, -0.52, 0.825), m_graphite, col_arch, bevel=0.005)
    create_box("Desk_Keyboard", (0.56, 0.19, 0.025), (0, -0.52, 0.84), m_anodized, col_arch, bevel=0.005)
    create_box("Desk_Keyglow", (0.50, 0.02, 0.01), (0, -0.44, 0.855), m_cyan, col_arch, bevel=0.002)

    # Triple Studio Monitors (arranged in an arc facing the desk chair)
    mon_specs = [
        ("Monitor_Center", (0.0, 0.08, 1.24), (0, 0, 0), 1.28, 0.62),
        ("Monitor_Left", (-1.18, -0.18, 1.22), (0, 0, -0.46), 0.96, 0.56),
        ("Monitor_Right", (1.18, -0.18, 1.22), (0, 0, 0.46), 0.96, 0.56),
    ]
    for m_name, m_pos, m_rot, mw, mh in mon_specs:
        create_box(f"{m_name}_Frame", (mw, 0.05, mh), m_pos, m_anodized, col_arch, rotation=m_rot, bevel=0.01)
        # Screen offset slightly toward -Y in local space
        off = Vector((0, -0.028, 0))
        off.rotate(Euler(m_rot))
        create_box(f"{m_name}_Screen", (mw - 0.06, 0.015, mh - 0.06), (m_pos[0] + off.x, m_pos[1] + off.y, m_pos[2] + off.z), m_screen, col_arch, rotation=m_rot, bevel=0.003)
        # Stand pillar
        create_box(f"{m_name}_Stand", (0.07, 0.07, 0.42), (m_pos[0], m_pos[1] + 0.05, 0.98), m_brushed, col_arch, rotation=m_rot, bevel=0.006)

    # Studio Chair (foreground at desk)
    create_cylinder("Chair_Base", 0.36, 0.06, 5, (0, -1.35, 0.06), m_brushed, col_arch, bevel=0.01)
    create_cylinder("Chair_Stem", 0.045, 0.38, 16, (0, -1.35, 0.25), m_brushed, col_arch, bevel=0.005)
    create_box("Chair_Seat", (0.56, 0.52, 0.09), (0, -1.35, 0.47), m_slate_dark, col_arch, rotation=(0, 0, 0.15), bevel=0.025)
    create_box("Chair_Back", (0.52, 0.09, 0.68), (0.05, -1.62, 0.84), m_slate_dark, col_arch, rotation=(-0.12, 0, 0.15), bevel=0.025)

    # =========================================================================
    # 2. CENTRAL AI / LLM AGENTIC CORE (Station_AgentCore)
    # =========================================================================
    core_root = create_empty("Station_AgentCore", (0.0, 1.35, 0.0), col_core)
    create_cylinder("Core_Plinth_Base", 1.15, 0.18, 8, (0, 0, 0.09), m_slate_dark, col_core, bevel=0.02, parent=core_root)
    create_cylinder("Core_Plinth_Top", 0.85, 0.16, 8, (0, 0, 0.25), m_anodized, col_core, bevel=0.015, parent=core_root)
    create_torus("Core_Plinth_Ring", 0.86, 0.02, (0, 0, 0.34), m_cyan, col_core, parent=core_root)

    # Floating Neural Core Crystal
    core_crystal = create_ico("AgentCore_Crystal", 0.34, 1, (0, 0, 1.25), m_cyan, col_core, parent=core_root)
    keyframe_rotation_loop(core_crystal, axis_turns=(0.0, 1.0, 1.0))
    keyframe_bob_loop(core_crystal, z_amp=0.10, phase=0.0)

    # 3 Gimbal Rings
    ring_outer = create_torus("AgentCore_Ring_Outer", 0.78, 0.026, (0, 0, 1.25), m_cyan, col_core, rotation=(0.45, 0.2, 0), parent=core_root)
    keyframe_rotation_loop(ring_outer, axis_turns=(1.0, 0.0, 1.0))

    ring_mid = create_torus("AgentCore_Ring_Mid", 0.62, 0.022, (0, 0, 1.25), m_amber, col_core, rotation=(-0.6, 0.5, 0.2), parent=core_root)
    keyframe_rotation_loop(ring_mid, axis_turns=(0.0, -1.0, 1.0))

    ring_inner = create_torus("AgentCore_Ring_Inner", 0.46, 0.018, (0, 0, 1.25), m_emerald, col_core, rotation=(0.9, -0.3, 0), parent=core_root)
    keyframe_rotation_loop(ring_inner, axis_turns=(2.0, 1.0, 0.0))

    # 4 Orbiting Agent Role Nodes (Planner, Retriever, Executor, Evaluator)
    orbit_pivot = create_empty("AgentOrbit_Pivot", (0, 0, 1.25), col_core, parent=core_root)
    keyframe_rotation_loop(orbit_pivot, axis_turns=(0.0, 0.0, 1.0))

    agent_specs = [
        ("Agent_Planner", (1.05, 0.0, 0.14), m_cyan),
        ("Agent_Retriever", (0.0, 1.05, -0.10), m_emerald),
        ("Agent_Executor", (-1.05, 0.0, 0.14), m_amber),
        ("Agent_Evaluator", (0.0, -1.05, -0.10), m_violet),
    ]
    for idx, (a_name, a_pos, a_mat) in enumerate(agent_specs):
        node = create_ico(a_name, 0.11, 1, a_pos, a_mat, col_core, parent=orbit_pivot)
        keyframe_bob_loop(node, z_amp=0.08, phase=idx * 1.57)

    # =========================================================================
    # 3. STATION 1: ESTIME FinBERT + n8n AUTOMATION RACK (-4.8, -1.8, 0)
    # =========================================================================
    estime_pos = (-4.8, -1.8, 0.0)
    estime_root = create_empty("Station_ESTIME", estime_pos, col_estime)
    create_cylinder("ESTIME_Base", 1.15, 0.16, 6, (0, 0, 0.08), m_slate_dark, col_estime, bevel=0.02, parent=estime_root)
    create_torus("ESTIME_Ring", 1.08, 0.02, (0, 0, 0.17), m_emerald, col_estime, parent=estime_root)
    create_box("ESTIME_Rack_Body", (0.95, 0.65, 1.55), (0, 0, 0.94), m_anodized, col_estime, rotation=(0, 0, 0.45), bevel=0.02, parent=estime_root)
    create_box("ESTIME_Rack_Glass", (0.82, 0.04, 1.35), (0.14, -0.30, 0.94), m_glass, col_estime, rotation=(0, 0, 0.45), bevel=0.005, parent=estime_root)

    # Animated Sentiment / Inference Telemetry Bars
    for b in range(5):
        bx = -0.26 + b * 0.13
        bar_mat = m_emerald if b % 2 == 0 else m_cyan
        bar = create_box(f"ESTIME_Bar_{b}", (0.08, 0.08, 0.48), (bx, -0.22, 1.98), bar_mat, col_estime, rotation=(0, 0, 0.45), bevel=0.006, parent=estime_root)
        keyframe_bob_loop(bar, z_amp=0.14, phase=b * 0.95)

    # Rotating n8n Workflow Flywheel
    flywheel = create_torus("ESTIME_Workflow_Wheel", 0.36, 0.032, (0, 0, 2.35), m_amber, col_estime, rotation=(math.pi / 2, 0, 0.45), parent=estime_root)
    keyframe_rotation_loop(flywheel, axis_turns=(0.0, 2.0, 0.0))

    # =========================================================================
    # 4. STATION 2: AUTONOMOUS DRONE NAVIGATION (-3.3, 3.8, 0)
    # =========================================================================
    drone_pos = (-3.3, 3.8, 0.0)
    drone_root = create_empty("Station_Drone", drone_pos, col_drone)
    create_cylinder("Drone_Pad", 1.25, 0.14, 16, (0, 0, 0.07), m_slate_dark, col_drone, bevel=0.02, parent=drone_root)
    create_torus("Drone_Pad_Ring", 1.12, 0.024, (0, 0, 0.15), m_cyan, col_drone, parent=drone_root)
    create_torus("Drone_Pad_Inner", 0.55, 0.018, (0, 0, 0.15), m_amber, col_drone, parent=drone_root)

    # Animated Quadcopter Assembly
    drone_craft = create_empty("Drone_Craft", (0, 0, 1.48), col_drone, parent=drone_root)
    keyframe_bob_loop(drone_craft, z_amp=0.18, phase=0.5)
    # Subtle drone banking sway
    drone_craft.rotation_euler = (0.0, 0.0, 0.0)
    drone_craft.keyframe_insert(data_path="rotation_euler", frame=1)
    drone_craft.rotation_euler = (0.12, -0.08, 0.25)
    drone_craft.keyframe_insert(data_path="rotation_euler", frame=80)
    drone_craft.rotation_euler = (-0.10, 0.12, -0.20)
    drone_craft.keyframe_insert(data_path="rotation_euler", frame=160)
    drone_craft.rotation_euler = (0.0, 0.0, 0.0)
    drone_craft.keyframe_insert(data_path="rotation_euler", frame=TOTAL_FRAMES + 1)

    create_box("Drone_Fuselage", (0.46, 0.58, 0.16), (0, 0, 0), m_anodized, col_drone, bevel=0.03, parent=drone_craft)
    create_ico("Drone_LiDAR_Dome", 0.14, 1, (0, 0.04, 0.12), m_cyan, col_drone, parent=drone_craft)
    create_box("Drone_Gimbal_Cam", (0.14, 0.16, 0.12), (0, -0.22, -0.10), m_amber, col_drone, bevel=0.015, parent=drone_craft)

    arm_offsets = [
        (0.45, 0.45, 0.785),
        (-0.45, 0.45, -0.785),
        (-0.45, -0.45, 0.785),
        (0.45, -0.45, -0.785),
    ]
    for r_idx, (ax, ay, arot) in enumerate(arm_offsets):
        create_box(f"Drone_Arm_{r_idx}", (0.72, 0.07, 0.05), (ax * 0.55, ay * 0.55, 0.02), m_brushed, col_drone, rotation=(0, 0, arot), bevel=0.008, parent=drone_craft)
        create_cylinder(f"Drone_Motor_{r_idx}", 0.08, 0.10, 16, (ax, ay, 0.06), m_slate_dark, col_drone, bevel=0.01, parent=drone_craft)
        rotor_pivot = create_empty(f"Drone_Rotor_{r_idx}", (ax, ay, 0.13), col_drone, parent=drone_craft)
        create_box(f"Drone_BladeA_{r_idx}", (0.48, 0.045, 0.012), (0, 0, 0), m_cyan, col_drone, bevel=0.002, parent=rotor_pivot)
        create_box(f"Drone_BladeB_{r_idx}", (0.045, 0.48, 0.012), (0, 0, 0), m_cyan, col_drone, bevel=0.002, parent=rotor_pivot)
        keyframe_rotation_loop(rotor_pivot, axis_turns=(0.0, 0.0, 10.0 if r_idx % 2 == 0 else -10.0))

    # =========================================================================
    # 5. STATION 3: RAG + SQL KNOWLEDGE STUDIO (0.0, 5.2, 0)
    # =========================================================================
    rag_pos = (0.0, 5.2, 0.0)
    rag_root = create_empty("Station_RAG", rag_pos, col_rag)
    create_cylinder("RAG_Plinth", 1.25, 0.18, 6, (0, 0, 0.09), m_slate_dark, col_rag, bevel=0.02, parent=rag_root)
    create_torus("RAG_Plinth_Ring", 1.15, 0.022, (0, 0, 0.19), m_amber, col_rag, parent=rag_root)

    # 3 Vector Monolith Towers
    tower_specs = [
        ("RAG_Tower_L", (-0.52, 0.15, 1.05), 1.65),
        ("RAG_Tower_C", (0.0, -0.22, 1.32), 2.15),
        ("RAG_Tower_R", (0.52, 0.15, 1.05), 1.65),
    ]
    for t_name, t_loc, t_h in tower_specs:
        create_box(t_name, (0.34, 0.34, t_h), t_loc, m_glass, col_rag, bevel=0.018, parent=rag_root)
        create_box(f"{t_name}_Core", (0.10, 0.10, t_h - 0.2), t_loc, m_amber, col_rag, bevel=0.005, parent=rag_root)

    # Scanning Retrieval Ring moving up and down around center tower
    rag_scan = create_torus("RAG_Scan_Ring", 0.72, 0.022, (0, 0, 1.15), m_cyan, col_rag, parent=rag_root)
    keyframe_bob_loop(rag_scan, z_amp=0.55, phase=0.0)
    keyframe_rotation_loop(rag_scan, axis_turns=(0.0, 0.0, 1.0))

    # Floating Document Vector Chunks
    for c_idx in range(5):
        ang = c_idx * (2.0 * math.pi / 5.0)
        cx = math.cos(ang) * 0.82
        cy = math.sin(ang) * 0.82
        chunk = create_box(f"RAG_Chunk_{c_idx}", (0.16, 0.16, 0.16), (cx, cy, 1.55 + (c_idx % 2) * 0.25), m_amber if c_idx % 2 == 0 else m_cyan, col_rag, rotation=(0.4, 0.5, ang), bevel=0.01, parent=rag_root)
        keyframe_bob_loop(chunk, z_amp=0.14, phase=c_idx * 1.1)
        keyframe_rotation_loop(chunk, axis_turns=(1.0, 1.0, 0.0))

    # =========================================================================
    # 6. STATION 4: MINDBLOOM KNOWLEDGE GRAPH & LABGUARD CV (3.3, 3.8, 0)
    # =========================================================================
    kg_pos = (3.3, 3.8, 0.0)
    kg_root = create_empty("Station_MindBloom", kg_pos, col_kg)
    create_cylinder("KG_Pedestal", 1.15, 0.18, 8, (0, 0, 0.09), m_slate_dark, col_kg, bevel=0.02, parent=kg_root)
    create_torus("KG_Pedestal_Ring", 1.08, 0.02, (0, 0, 0.19), m_violet, col_kg, parent=kg_root)

    # LabGuard Optical Vision Scanner Ring
    cam_pivot = create_empty("LabGuard_Scanner", (0, 0, 0.55), col_kg, parent=kg_root)
    create_cylinder("LabGuard_Lens_Body", 0.34, 0.22, 24, (0, 0, 0), m_anodized, col_kg, rotation=(math.pi / 2, 0, 0), bevel=0.015, parent=cam_pivot)
    create_torus("LabGuard_Lens_Ring", 0.28, 0.022, (0, -0.12, 0), m_coral, col_kg, rotation=(math.pi / 2, 0, 0), parent=cam_pivot)
    keyframe_rotation_loop(cam_pivot, axis_turns=(0.0, 0.0, 1.0))

    # Rotating 3D Knowledge Graph Cluster
    kg_cluster = create_empty("KG_Cluster_Pivot", (0, 0, 1.65), col_kg, parent=kg_root)
    keyframe_rotation_loop(kg_cluster, axis_turns=(0.0, 0.0, 1.0))
    keyframe_bob_loop(kg_cluster, z_amp=0.10, phase=1.2)

    kg_nodes = [
        (0.0, 0.0, 0.0),
        (0.55, 0.15, 0.28),
        (-0.52, 0.22, 0.22),
        (0.20, -0.55, 0.26),
        (-0.22, -0.48, -0.25),
        (0.45, -0.20, -0.32),
        (0.0, 0.52, -0.22),
    ]
    for n_idx, n_loc in enumerate(kg_nodes):
        n_mat = m_cyan if n_idx == 0 else (m_violet if n_idx % 2 == 1 else m_emerald)
        n_rad = 0.16 if n_idx == 0 else 0.10
        create_ico(f"KG_Node_{n_idx}", n_rad, 1, n_loc, n_mat, col_kg, parent=kg_cluster)
        if n_idx > 0:
            v = Vector(n_loc)
            length = v.length
            mid = v * 0.5
            quat = v.normalized().to_track_quat("Z", "Y")
            create_cylinder(f"KG_Edge_{n_idx}", 0.016, length, 8, tuple(mid), m_brushed, col_kg, rotation=tuple(quat.to_euler()), bevel=0.0, parent=kg_cluster)

    # =========================================================================
    # 7. STATION 5: SYNTHÉ AI/XR SPATIAL STUDIO (4.8, -1.8, 0)
    # =========================================================================
    syn_pos = (4.8, -1.8, 0.0)
    syn_root = create_empty("Station_SYNTHE", syn_pos, col_synthe)
    create_cylinder("SYNTHE_Pedestal", 1.15, 0.20, 8, (0, 0, 0.10), m_slate_dark, col_synthe, bevel=0.02, parent=syn_root)
    create_cylinder("SYNTHE_Column", 0.42, 0.72, 8, (0, 0, 0.54), m_anodized, col_synthe, bevel=0.015, parent=syn_root)
    create_torus("SYNTHE_Base_Ring", 1.08, 0.02, (0, 0, 0.21), m_cyan, col_synthe, parent=syn_root)

    # Floating Spatial Prism & Orbital Voxel Frames
    holo_prism = create_ico("SYNTHE_HoloPrism", 0.38, 1, (0, 0, 1.65), m_violet, col_synthe, parent=syn_root)
    keyframe_rotation_loop(holo_prism, axis_turns=(1.0, 1.0, 0.0))
    keyframe_bob_loop(holo_prism, z_amp=0.14, phase=2.0)

    xr_ring = create_torus("SYNTHE_Spatial_Ring", 0.68, 0.024, (0, 0, 1.65), m_cyan, col_synthe, rotation=(0.75, 0.25, 0), parent=syn_root)
    keyframe_rotation_loop(xr_ring, axis_turns=(0.0, 1.0, -1.0))

    for v_idx in range(4):
        ang = v_idx * (math.pi / 2.0)
        vox = create_box(f"SYNTHE_Voxel_{v_idx}", (0.14, 0.14, 0.14), (math.cos(ang) * 0.68, math.sin(ang) * 0.68, 0.0), m_emerald if v_idx % 2 == 0 else m_cyan, col_synthe, rotation=(0.3, 0.4, ang), bevel=0.008, parent=xr_ring)

    # =========================================================================
    # 8. AGENTIC DATA FLOW CONDUITS & ANIMATED PACKETS
    # =========================================================================
    station_endpoints = [
        ("ESTIME", estime_pos, m_emerald),
        ("Drone", drone_pos, m_cyan),
        ("RAG", rag_pos, m_amber),
        ("MindBloom", kg_pos, m_violet),
        ("SYNTHE", syn_pos, m_cyan),
    ]
    core_anchor = Vector((0.0, 1.35, 0.05))
    for s_idx, (s_label, s_xyz, p_mat) in enumerate(station_endpoints):
        start_v = Vector((s_xyz[0], s_xyz[1], 0.05))
        diff = core_anchor - start_v
        dist = diff.length
        mid = (start_v + core_anchor) * 0.5
        ang = math.atan2(diff.y, diff.x)
        create_box(f"Conduit_{s_label}", (dist, 0.08, 0.025), (mid.x, mid.y, 0.025), m_anodized, col_flow, rotation=(0, 0, ang), bevel=0.004)
        create_box(f"Conduit_Glow_{s_label}", (dist - 0.8, 0.025, 0.015), (mid.x, mid.y, 0.04), p_mat, col_flow, rotation=(0, 0, ang), bevel=0.002)

        # Animated data packet traveling along conduit
        pkt = create_ico(f"DataPacket_{s_label}", 0.075, 1, (start_v.x, start_v.y, 0.12), p_mat, col_flow)
        # Keyframe smooth ping-pong / loop from station to core
        p0 = start_v + diff.normalized() * 0.9
        p1 = core_anchor - diff.normalized() * 0.9
        pkt.location = (p0.x, p0.y, 0.12)
        pkt.keyframe_insert(data_path="location", frame=1)
        pkt.location = (p1.x, p1.y, 0.12)
        pkt.keyframe_insert(data_path="location", frame=120)
        pkt.location = (p0.x, p0.y, 0.12)
        pkt.keyframe_insert(data_path="location", frame=TOTAL_FRAMES + 1)
        set_linear_interpolation(pkt)

    # =========================================================================
    # 9. STUDIO LIGHTING & CAMERA
    # =========================================================================
    def add_light(name, ltype, loc, rot, energy, color):
        ldata = bpy.data.lights.new(name=name, type=ltype)
        ldata.energy = energy
        ldata.color = color
        lobj = bpy.data.objects.new(name=name, object_data=ldata)
        lobj.location = loc
        lobj.rotation_euler = rot
        link_to_collection(lobj, col_lights)
        return lobj

    add_light("Key_Studio_Light", "POINT", (-5.5, -6.5, 7.5), (0.78, 0.1, -0.62), 650, (0.95, 0.97, 1.0))
    add_light("Rim_Cyan_Light", "POINT", (6.5, 5.5, 5.5), (-0.85, 0.2, 2.35), 420, (0.20, 0.85, 1.0))
    add_light("Fill_Amber_Light", "POINT", (5.5, -5.0, 4.0), (0.95, -0.2, 0.72), 240, (1.0, 0.72, 0.25))

    cam_data = bpy.data.cameras.new("Studio_Main_Camera")
    cam_data.lens = 34
    cam_obj = bpy.data.objects.new("Studio_Main_Camera", cam_data)
    cam_obj.location = (0.0, -9.8, 5.6)
    cam_dir = Vector((0.0, 1.2, 0.9)) - cam_obj.location
    cam_obj.rotation_euler = cam_dir.to_track_quat("-Z", "Y").to_euler()
    link_to_collection(cam_obj, col_lights)
    scene.camera = cam_obj

    # Ensure directories exist
    os.makedirs(os.path.dirname(BLEND_OUT), exist_ok=True)
    os.makedirs(os.path.dirname(GLB_OUT), exist_ok=True)

    # Save native .blend file
    bpy.ops.wm.save_as_mainfile(filepath=BLEND_OUT)
    print(f"[BLENDER] Saved native blend file: {BLEND_OUT}")

    # Export animated GLB for Three.js WebGL Studio
    bpy.ops.export_scene.gltf(
        filepath=GLB_OUT,
        export_format="GLB",
        use_selection=False,
        export_apply=False,
        export_animations=True,
        export_animation_mode="SCENE",
        export_frame_range=True,
        export_bake_animation=False,
        export_lights=True,
        export_cameras=False,
        export_materials="EXPORT",
    )
    print(f"[BLENDER] Exported animated GLB: {GLB_OUT} ({os.path.getsize(GLB_OUT)} bytes)")

    # Generate base64 JS fallback so file:// protocol loads Blender GLB without CORS blocks
    with open(GLB_OUT, "rb") as f:
        b64_str = base64.b64encode(f.read()).decode("ascii")
    with open(B64_JS_OUT, "w", encoding="utf-8") as jf:
        jf.write("// Auto-generated by blender/build_studio.py from Blender 4.5 GLB export\n")
        jf.write(f'window.__BLENDER_STUDIO_GLB_B64__ = "{b64_str}";\n')
    print(f"[BLENDER] Generated file:// fallback wrapper: {B64_JS_OUT}")


if __name__ == "__main__":
    build_studio()
