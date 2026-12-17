export interface PlayerRuntime {
  x: number;
  z: number;
  yaw: number;
  cameraYaw: number;
  speed: number;
  sprinting: boolean;
  target: [number, number] | null;
  joystick: [number, number];
  respawnCount: number;
}

export const playerRuntime: PlayerRuntime = {
  x: 0,
  z: 3.4,
  yaw: Math.PI,
  cameraYaw: 0,
  speed: 0,
  sprinting: false,
  target: null,
  joystick: [0, 0],
  respawnCount: 0,
};

export function navigatePlayerTo(x: number, z: number) {
  playerRuntime.target = [x, z];
}

export function respawnPlayer() {
  playerRuntime.x = 0;
  playerRuntime.z = 3.4;
  playerRuntime.yaw = Math.PI;
  playerRuntime.speed = 0;
  playerRuntime.target = null;
  playerRuntime.respawnCount += 1;
}
