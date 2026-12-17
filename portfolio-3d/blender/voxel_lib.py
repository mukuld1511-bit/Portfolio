import os
import bpy
import bmesh
from mathutils import Matrix, Vector

HEX = {
    "floor": ("#0E1116", 0.8, 0.1, 0.0),
    "panel": ("#161B22", 0.8, 0.1, 0.0),
    "grid": ("#232A34", 0.8, 0.1, 0.0),
    "slate": ("#30363D", 0.8, 0.1, 0.0),
    "mid": ("#484F58", 0.8, 0.1, 0.0),
    "light": ("#8B949E", 0.8, 0.1, 0.0),
    "white": ("#E6EDF3", 0.8, 0.1, 0.0),
    "amber": ("#D29922", 0.55, 0.25, 0.0),
    "cyan": ("#58A6FF", 0.55, 0.15, 0.0),
    "steel": ("#9BA6B2", 0.2, 1.0, 0.0),
    "gold": ("#D29922", 0.2, 1.0, 0.0),
    "glass": ("#0A0D12", 0.12, 0.1, 0.0),
    "LED_Green": ("#3FB950", 0.35, 0.1, 1.5),
    "LED_Amber": ("#D29922", 0.35, 0.1, 1.5),
    "LED_Blue": ("#58A6FF", 0.35, 0.1, 1.5),
}


def hex_lin(h):
    c = [int(h[i:i + 2], 16) / 255.0 for i in (1, 3, 5)]
    return tuple(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c) + (1.0,)


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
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


def box(g, x0, y0, z0, x1, y1, z1, mat):
    for x in range(min(x0, x1), max(x0, x1) + 1):
        for y in range(min(y0, y1), max(y0, y1) + 1):
            for z in range(min(z0, z1), max(z0, z1) + 1):
                if mat is None:
                    g.pop((x, y, z), None)
                else:
                    g[(x, y, z)] = mat


def frame(g, x0, y0, z0, x1, y1, z1, mat):
    for x in (x0, x1):
        for y in (y0, y1):
            box(g, x, y, z0, x, y, z1, mat)
        for z in (z0, z1):
            box(g, x, y0, z, x, y1, z, mat)
    for y in (y0, y1):
        for z in (z0, z1):
            box(g, x0, y, z, x1, y, z, mat)


def line(g, p0, p1, mat):
    steps = max(abs(p1[i] - p0[i]) for i in range(3))
    if steps == 0:
        g[p0] = mat
        return
    for s in range(steps + 1):
        t = s / steps
        g[tuple(round(p0[i] + (p1[i] - p0[i]) * t) for i in range(3))] = mat


def build_grid(prefix, g, vox, mats, origin=(0.0, 0.0, 0.0), cull=True):
    buckets = {}
    nbrs = ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1))
    for pos, mk in g.items():
        if cull and not mk.startswith("LED_"):
            x, y, z = pos
            if all((x + dx, y + dy, z + dz) in g and not g[(x + dx, y + dy, z + dz)].startswith("LED_") for dx, dy, dz in nbrs):
                continue
        buckets.setdefault(mk, []).append(pos)
    objs = []
    ox, oy, oz = origin
    for mk, cells in buckets.items():
        bm = bmesh.new()
        for x, y, z in cells:
            loc = (ox + x * vox, oy + y * vox, oz + (z + 0.5) * vox)
            bmesh.ops.create_cube(bm, size=vox, matrix=Matrix.Translation(loc))
        for f in bm.faces:
            f.smooth = False
        oname = f"LED_{prefix}_{mk[4:]}" if mk.startswith("LED_") else f"{prefix}_{mk}"
        mesh = bpy.data.meshes.new(oname)
        bm.to_mesh(mesh)
        bm.free()
        obj = bpy.data.objects.new(oname, mesh)
        obj.data.materials.append(mats[mk])
        bpy.context.collection.objects.link(obj)
        objs.append(obj)
    return objs


def export_glb(objs, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.export_scene.gltf(
        filepath=path, export_format="GLB", use_selection=True, export_apply=True,
        export_yup=True, export_normals=True, export_materials="EXPORT",
        export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6,
    )


def _add_area(nm, col, ener, loc, tgt, sz):
    ld = bpy.data.lights.new(nm, type="AREA")
    ld.color, ld.energy, ld.size = hex_lin(col)[:3], ener, sz
    lo = bpy.data.objects.new(nm, ld)
    lo.location = loc
    lo.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(lo)


def render_png(cam_pos, target, out_path, mats, pts=()):
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    s = bpy.context.scene
    s.render.engine = "BLENDER_EEVEE_NEXT"
    s.render.resolution_x, s.render.resolution_y = 800, 450
    s.render.image_settings.file_format = "PNG"
    s.render.image_settings.color_mode = "RGB"
    s.render.image_settings.color_depth = "8"
    s.render.image_settings.compression = 100
    s.eevee.taa_render_samples = 32
    s.eevee.use_gtao = True
    s.eevee.use_raytracing = True
    s.view_settings.view_transform = "Standard"
    w = bpy.data.worlds.new("W")
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = hex_lin("#0E1116")
    s.world = w
    pg = {}
    for x in range(-12, 13):
        for y in range(-12, 13):
            if abs(x) == 12 or abs(y) == 12:
                pg[(x, y, 0)] = "grid"
            else:
                pg[(x, y, 0)] = "panel" if (x + y) % 2 == 0 else "floor"
    build_grid("_pad", pg, 0.1, mats, origin=(0.0, 0.0, -0.102), cull=True)
    _add_area("Key", "#E6EDF3", 280.0, (3.2, -3.6, 4.6), target, 2.8)
    _add_area("Fill", "#58A6FF", 110.0, (-3.6, -2.8, 2.4), target, 3.0)
    _add_area("Rim", "#E6EDF3", 170.0, (-1.2, 4.0, 3.4), target, 2.6)
    for idx, (col, ener, loc) in enumerate(pts):
        pl = bpy.data.lights.new(f"Pt_{idx}", type="POINT")
        pl.color, pl.energy, pl.shadow_soft_size = hex_lin(col)[:3], ener, 0.18
        po = bpy.data.objects.new(f"Pt_{idx}", pl)
        po.location = loc
        bpy.context.collection.objects.link(po)
    cd = bpy.data.cameras.new("Cam")
    cd.lens = 40
    co = bpy.data.objects.new("Cam", cd)
    co.location = cam_pos
    co.rotation_euler = (Vector(target) - Vector(cam_pos)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(co)
    s.camera = co
    s.render.filepath = out_path
    bpy.ops.render.render(write_still=True)
