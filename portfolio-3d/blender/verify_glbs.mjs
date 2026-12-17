import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { NodeIO } from '@gltf-transform/core';
import { KHRDracoMeshCompression } from '@gltf-transform/extensions';
import draco3d from 'draco3dgltf';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHAPTER_GLBS = [
  'neural_core.glb',
  'camera_lens.glb',
  'diffusion_cloud.glb',
  'robot_arm.glb',
  'project_orbit.glb',
];
const FIELD_GLBS = [
  'building_shell.glb',
  'room_101_safety.glb',
  'room_102_spatial.glb',
  'room_103_twin.glb',
  'room_104_training.glb',
  'hall_wall.glb',
  'plaque.glb',
  'trophy.glb',
];
const PNGS = ['hero.png', 'ch01.png', 'ch02.png', 'ch03.png', 'ch04.png', 'ch05.png'];

function readPngSize(buf) {
  if (buf.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') return null;
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
}

async function inspectGlb(io, filePath) {
  const bytes = fs.statSync(filePath).size;
  const raw = fs.readFileSync(filePath);
  const jsonLen = raw.readUInt32LE(12);
  const gltfJson = JSON.parse(raw.subarray(20, 20 + jsonLen).toString('utf8'));
  const hasDraco = (gltfJson.extensionsRequired || []).includes('KHR_draco_mesh_compression');

  const doc = await io.read(filePath);
  let tris = 0;
  let verts = 0;
  const ledMats = [];
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      const idx = prim.getIndices();
      const pos = prim.getAttribute('POSITION');
      const vCount = pos ? pos.getCount() : 0;
      verts += vCount;
      tris += idx ? Math.floor(idx.getCount() / 3) : Math.floor(vCount / 3);
      const mat = prim.getMaterial();
      if (mat && mat.getName().startsWith('LED_') && !ledMats.includes(mat.getName())) {
        ledMats.push(mat.getName());
      }
    }
  }
  const ledNodes = doc.getRoot().listNodes().filter((n) => n.getName().startsWith('LED_')).length;
  const anims = doc.getRoot().listAnimations().length;
  return { bytes, tris, verts, hasDraco, ledMats, ledNodes, anims };
}

async function main() {
  const io = new NodeIO()
    .registerExtensions([KHRDracoMeshCompression])
    .registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule() });

  let failed = false;
  console.log('=== CHAPTER GLBS (limit: <50k tris, <3MB, animated) ===');
  for (const f of CHAPTER_GLBS) {
    const p = path.join(ROOT, 'public', 'models', f);
    const r = await inspectGlb(io, p);
    const ok = r.hasDraco && r.tris < 50000 && r.bytes < 3 * 1024 * 1024 && r.ledMats.length > 0 && r.anims >= 1;
    if (!ok) failed = true;
    console.log(`${ok ? 'OK' : 'FAIL'} ${f} | ${r.bytes} B | ${r.tris} tris | anims=${r.anims} | draco=${r.hasDraco} | LEDs=${r.ledMats.join(',')}`);
  }

  console.log('\n=== FIELD OFFICE GLBS (limit: <5MB each, <15MB total, shell <80k tris) ===');
  let fieldTotal = 0;
  for (const f of FIELD_GLBS) {
    const p = path.join(ROOT, 'public', 'models', 'fieldoffice', f);
    const r = await inspectGlb(io, p);
    fieldTotal += r.bytes;
    const triLimit = f === 'building_shell.glb' ? 80000 : 50000;
    const roomOk = !f.startsWith('room_') || (r.ledNodes >= 1 && r.ledMats.length >= 2 && r.anims >= 1);
    const ok = r.hasDraco && r.tris < triLimit && r.bytes < 5 * 1024 * 1024 && roomOk;
    if (!ok) failed = true;
    console.log(`${ok ? 'OK' : 'FAIL'} ${f} | ${r.bytes} B | ${r.tris} tris | anims=${r.anims} | draco=${r.hasDraco} | LEDs=${r.ledMats.join(',') || 'none'}`);
  }
  const totalOk = fieldTotal < 15 * 1024 * 1024;
  if (!totalOk) failed = true;
  console.log(`Field Office total: ${fieldTotal} B (${(fieldTotal / 1024).toFixed(1)} KB) -> ${totalOk ? 'OK' : 'FAIL'}`);

  console.log('\n=== FALLBACK PNGS (800x450, <60KB) ===');
  for (const f of PNGS) {
    const p = path.join(ROOT, 'public', 'fallback', f);
    const bytes = fs.statSync(p).size;
    const dim = readPngSize(fs.readFileSync(p));
    const ok = dim && dim.w === 800 && dim.h === 450 && bytes < 60 * 1024;
    if (!ok) failed = true;
    console.log(`${ok ? 'OK' : 'FAIL'} ${f} | ${bytes} B | ${dim ? `${dim.w}x${dim.h}` : 'invalid'}`);
  }

  if (failed) process.exit(1);
}

main();
