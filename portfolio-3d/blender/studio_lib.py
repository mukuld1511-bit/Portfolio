import os
import math
import bpy
import bmesh
from mathutils import Euler, Matrix, Vector

HEX = {
    "bg": ("#F4F6F9", 0.9, 0.0, 0.0),
    "floor": ("#E9EEF5", 0.85, 0.05, 0.0),
    "panel": ("#FFFFFF", 0.55, 0.05, 0.0),
    "silver": ("#CBD5E1", 0.25, 0.85, 0.0),
    "slate": ("#334155", 0.45, 0.25, 0.0),
    "dark": ("#0F172A", 0.35, 0.2, 0.0),
    "steel": ("#94A3B8", 0.2, 1.0, 0.0),
    "gold": ("#D97706", 0.22, 1.0, 0.0),
    "amber": ("#F59E0B", 0.38, 0.35, 0.0),
    "blue": ("#2563EB", 0.4, 0.15, 0.0),
    "cyan": ("#0EA5E9", 0.4, 0.15, 0.0),
    "skin": ("#D99B78", 0.65, 0.0, 0.0),
    "hair": ("#1E293B", 0.75, 0.05, 0.0),
    "jacket": ("#1E293B", 0.68, 0.05, 0.0),
    "shirt": ("#F8FAFC", 0.78, 0.0, 0.0),
    "pants": ("#475569", 0.72, 0.05, 0.0),
    "glass": ("#0F172A", 0.08, 0.15, 0.0),
    "LED_Green": ("#10B981", 0.3, 0.1, 1.5),
    "LED_Amber": ("#F59E0B", 0.3, 0.1, 1.5),
    "LED_Blue": ("#3B82F6", 0.3, 0.1, 1.5),
}


def hex_lin(h):
    c = [int(h[i:i + 2], 16) / 255.0 for i in (1, 3, 5)]
    return tuple(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c) + (1.0,)


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.frame_start, s.frame_end, s.render.fps = 1, 120, 30
    mats = {}
    for name, (hx, rough, metal, emit) in HEX.items():
        m = bpy.data.materials.new(name=name)
        m.use_nodes = True
        bsdf = m.node_tree.nodes["Principled BSDF"]
        col = hex_lin(hx)
        bsdf.inputs["Base Color"].default_value = col
        bsdf.inputs["Roughness"].default_value = rough
        bsdf.inputs["Metallic"].default_value = metal
        bsdf.inputs["Emission Color"].default_value = col
        bsdf.inputs["Emission Strength"].default_value = emit
        mats[name] = m
    return mats


def _link(name, bm, mat, loc=(0, 0, 0), rot=(0, 0, 0), smooth=False, parent=None):
    for f in bm.faces:
        f.smooth = smooth
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    obj.rotation_euler = rot
    obj.data.materials.append(mat)
    bpy.context.collection.objects.link(obj)
    if parent is not None:
        obj.parent = parent
    return obj


def make_pivot(name, loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None)
    o.location = loc
    o.rotation_euler = rot
    bpy.context.collection.objects.link(o)
    if parent is not None:
        o.parent = parent
    return o


def make_box(name, size, loc, mat, bevel=0.015, segs=2, rot=(0, 0, 0), smooth=False, parent=None):
    bm = bmesh.new()
    sx, sy, sz = size
    bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Diagonal((sx, sy, sz, 1.0)))
    if bevel > 0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(bevel, min(size) * 0.35), segments=segs, affect="EDGES")
    return _link(name, bm, mat, loc, rot, smooth, parent)


def make_cyl(name, r1, r2, depth, loc, mat, segs=20, rot=(0, 0, 0), smooth=True, parent=None):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segs, radius1=r1, radius2=r2, depth=depth)
    return _link(name, bm, mat, loc, rot, smooth, parent)


def make_sphere(name, r, loc, mat, scale=(1, 1, 1), sub=2, smooth=True, parent=None):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r, matrix=Matrix.Diagonal((*scale, 1.0)))
    return _link(name, bm, mat, loc, (0, 0, 0), smooth, parent)


def anim_rot(obj, keys):
    for f, val in keys:
        obj.rotation_euler = val
        obj.keyframe_insert("rotation_euler", frame=f)


def anim_loc(obj, keys):
    for f, val in keys:
        obj.location = val
        obj.keyframe_insert("location", frame=f)


def _collect_tree(roots):
    out = []
    stack = list(roots)
    while stack:
        o = stack.pop()
        if o not in out:
            out.append(o)
            stack.extend(o.children)
    return out


def export_glb(roots, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    objs = _collect_tree(roots)
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.export_scene.gltf(
        filepath=path, export_format="GLB", use_selection=True, export_apply=False,
        export_yup=True, export_normals=True, export_materials="EXPORT",
        export_animations=True, export_animation_mode="ACTIONS", export_merge_animation="ACTION", export_frame_range=True,
        export_nla_strips_merged_animation_name="IdleLoop",
        export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6,
    )


def _add_area(nm, col, ener, loc, tgt, sz):
    ld = bpy.data.lights.new(nm, type="AREA")
    ld.color, ld.energy, ld.size = hex_lin(col)[:3], ener, sz
    lo = bpy.data.objects.new(nm, ld)
    lo.location = loc
    lo.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(lo)


def render_png(cam_pos, target, out_path, mats, frame=24):
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    s = bpy.context.scene
    s.frame_set(frame)
    s.render.engine = "BLENDER_EEVEE_NEXT"
    s.render.resolution_x, s.render.resolution_y = 800, 450
    s.render.image_settings.file_format = "PNG"
    s.render.image_settings.color_mode = "RGB"
    s.render.image_settings.color_depth = "8"
    s.render.image_settings.compression = 100
    s.eevee.taa_render_samples = 32
    s.eevee.use_gtao = True
    s.eevee.use_raytracing = True
    s.view_settings.view_transform = "AgX"
    w = bpy.data.worlds.new("W")
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = hex_lin("#F4F6F9")
    w.node_tree.nodes["Background"].inputs[1].default_value = 1.25
    s.world = w
    make_cyl("_StudioPad", 1.95, 1.98, 0.04, (0, -0.1, -0.02), mats["panel"], segs=48, smooth=True)
    _add_area("Key", "#FFFFFF", 380.0, (3.2, -3.8, 4.8), target, 3.2)
    _add_area("Fill", "#E0F2FE", 180.0, (-3.8, -3.0, 2.6), target, 3.4)
    _add_area("Rim", "#FFFFFF", 220.0, (-0.5, 4.2, 3.6), target, 3.0)
    cd = bpy.data.cameras.new("Cam")
    cd.lens = 40
    co = bpy.data.objects.new("Cam", cd)
    co.location = cam_pos
    co.rotation_euler = (Vector(target) - Vector(cam_pos)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(co)
    s.camera = co
    s.render.filepath = out_path
    bpy.ops.render.render(write_still=True)
