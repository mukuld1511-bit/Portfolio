import { Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { DRACO_PATH } from '../three/constants';
import { ChapterErrorBoundary } from '../three/Chapters/ChapterLoader';
import { playerRuntime } from './gameState';
import { WORLD_BOUND, WORLD_ZONES } from './worldData';

export interface PlayerControllerProps {
  disabled?: boolean;
  onActiveZoneChange: (zoneId: string | null) => void;
}

const WALK_SPEED = 6.2;
const SPRINT_SPEED = 10.5;

function MukulAvatarMesh() {
  const gltf = useGLTF('/models/player_mukul.glb', DRACO_PATH);
  const rootRef = useRef<THREE.Group>(null);
  const limbsRef = useRef<{
    pelvis?: THREE.Object3D;
    hipL?: THREE.Object3D;
    hipR?: THREE.Object3D;
    shL?: THREE.Object3D;
    shR?: THREE.Object3D;
    head?: THREE.Object3D;
  }>({});

  const scene = useMemo(() => {
    const cloned = gltf.scene.clone(true);
    cloned.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
    return cloned;
  }, [gltf.scene]);

  useEffect(() => {
    const limbs: typeof limbsRef.current = {};
    scene.traverse((o) => {
      if (o.name === 'Mukul_Pelvis') limbs.pelvis = o;
      else if (o.name === 'Mukul_Hip_L') limbs.hipL = o;
      else if (o.name === 'Mukul_Hip_R') limbs.hipR = o;
      else if (o.name === 'Mukul_Sh_L') limbs.shL = o;
      else if (o.name === 'Mukul_Sh_R') limbs.shR = o;
      else if (o.name === 'Mukul_Head') limbs.head = o;
    });
    limbsRef.current = limbs;
  }, [scene]);

  useFrame((state) => {
    const grp = rootRef.current;
    if (!grp) return;
    grp.position.set(playerRuntime.x, 0, playerRuntime.z);
    grp.rotation.y = playerRuntime.yaw;

    const spd = playerRuntime.speed;
    const t = state.clock.elapsedTime;
    const { pelvis, hipL, hipR, shL, shR, head } = limbsRef.current;

    if (spd > 0.25) {
      const freq = playerRuntime.sprinting ? 11.5 : 7.8;
      const amp = playerRuntime.sprinting ? 0.65 : 0.45;
      const swing = Math.sin(t * freq) * amp;
      if (hipL) hipL.rotation.x = swing;
      if (hipR) hipR.rotation.x = -swing;
      if (shL) shL.rotation.x = -swing * 0.75;
      if (shR) shR.rotation.x = swing * 0.75;
      if (pelvis) pelvis.position.y = 0.8 + Math.abs(Math.sin(t * freq)) * 0.05;
      if (head) head.rotation.y = Math.sin(t * freq * 0.5) * 0.04;
    } else {
      const damp = 0.15;
      if (hipL) hipL.rotation.x = THREE.MathUtils.lerp(hipL.rotation.x, 0, damp);
      if (hipR) hipR.rotation.x = THREE.MathUtils.lerp(hipR.rotation.x, 0, damp);
      if (shL) shL.rotation.x = THREE.MathUtils.lerp(shL.rotation.x, 0, damp);
      if (shR) shR.rotation.x = THREE.MathUtils.lerp(shR.rotation.x, 0, damp);
      if (pelvis) pelvis.position.y = 0.8 + Math.sin(t * 2.1) * 0.014;
      if (head) head.rotation.y = Math.sin(t * 0.9) * 0.08;
    }
  });

  return (
    <group ref={rootRef} scale={1.15}>
      <primitive object={scene} />
    </group>
  );
}

function AvatarFallback() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(() => {
    if (!ref.current) return;
    ref.current.position.set(playerRuntime.x, 0.9, playerRuntime.z);
    ref.current.rotation.y = playerRuntime.yaw;
  });
  return (
    <mesh ref={ref} castShadow>
      <capsuleGeometry args={[0.35, 0.9, 6, 12]} />
      <meshStandardMaterial color="#2EE6FF" roughness={0.4} metalness={0.2} />
    </mesh>
  );
}

export function PlayerController({ disabled = false, onActiveZoneChange }: PlayerControllerProps) {
  const keysRef = useRef<Set<string>>(new Set());
  const lastZoneRef = useRef<string | null>('about');

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open]')) return;
      keysRef.current.add(e.code);
    };
    const up = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };
    const blur = () => keysRef.current.clear();

    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  }, []);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.12);
    const keys = keysRef.current;

    let forward = 0;
    let strafe = 0;
    if (!disabled) {
      if (keys.has('KeyW') || keys.has('ArrowUp')) forward += 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) forward -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) strafe += 1;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) strafe -= 1;
      strafe += playerRuntime.joystick[0];
      forward -= playerRuntime.joystick[1];
    }

    let vx = 0;
    let vz = 0;
    const hasManualInput = Math.abs(forward) > 0.05 || Math.abs(strafe) > 0.05;

    if (hasManualInput) {
      playerRuntime.target = null;
      const cy = playerRuntime.cameraYaw;
      const sin = Math.sin(cy);
      const cos = Math.cos(cy);
      vx = -sin * forward + cos * strafe;
      vz = -cos * forward - sin * strafe;
      const len = Math.hypot(vx, vz) || 1;
      vx /= len;
      vz /= len;
    } else if (playerRuntime.target && !disabled) {
      const dx = playerRuntime.target[0] - playerRuntime.x;
      const dz = playerRuntime.target[1] - playerRuntime.z;
      const dist = Math.hypot(dx, dz);
      const step = SPRINT_SPEED * dt;
      if (dist <= Math.max(0.4, step)) {
        playerRuntime.x = playerRuntime.target[0];
        playerRuntime.z = playerRuntime.target[1];
        playerRuntime.target = null;
      } else {
        vx = dx / dist;
        vz = dz / dist;
      }
    }

    const sprinting = keys.has('ShiftLeft') || keys.has('ShiftRight') || Boolean(playerRuntime.target);
    playerRuntime.sprinting = sprinting;
    const targetSpeed = vx !== 0 || vz !== 0 ? (sprinting ? SPRINT_SPEED : WALK_SPEED) : 0;
    playerRuntime.speed = THREE.MathUtils.lerp(playerRuntime.speed, targetSpeed, 0.18);

    if (playerRuntime.speed > 0.05 && (vx !== 0 || vz !== 0)) {
      let nx = THREE.MathUtils.clamp(playerRuntime.x + vx * playerRuntime.speed * dt, -WORLD_BOUND, WORLD_BOUND);
      let nz = THREE.MathUtils.clamp(playerRuntime.z + vz * playerRuntime.speed * dt, -WORLD_BOUND, WORLD_BOUND);

      // Smooth slide around station plinths
      for (const z of WORLD_ZONES) {
        const dx = nx - z.position[0];
        const dz = nz - z.position[2];
        const d = Math.hypot(dx, dz);
        if (d < z.collideRadius && d > 0.001) {
          nx = z.position[0] + (dx / d) * z.collideRadius;
          nz = z.position[2] + (dz / d) * z.collideRadius;
        }
      }

      playerRuntime.x = nx;
      playerRuntime.z = nz;

      const targetYaw = Math.atan2(vx, vz);
      let diff = targetYaw - playerRuntime.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      playerRuntime.yaw += diff * 0.18;
    }

    // Proximity zone detection
    let closestZone: string | null = null;
    let closestDist = Infinity;
    for (const z of WORLD_ZONES) {
      const d = Math.hypot(playerRuntime.x - z.position[0], playerRuntime.z - z.position[2]);
      if (d <= z.triggerRadius && d < closestDist) {
        closestDist = d;
        closestZone = z.id;
      }
    }
    if (closestZone !== lastZoneRef.current) {
      lastZoneRef.current = closestZone;
      onActiveZoneChange(closestZone);
    }
  });

  return (
    <ChapterErrorBoundary fallback={<AvatarFallback />}>
      <Suspense fallback={<AvatarFallback />}>
        <MukulAvatarMesh />
      </Suspense>
    </ChapterErrorBoundary>
  );
}
