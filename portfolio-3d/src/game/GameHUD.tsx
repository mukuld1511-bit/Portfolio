import { useEffect, useRef } from 'react';
import { navigatePlayerTo, playerRuntime, respawnPlayer } from './gameState';
import { WORLD_BOUND, WORLD_ZONES, WorldZone } from './worldData';

export interface GameHUDProps {
  activeZone: WorldZone | null;
  discoveredIds: Set<string>;
  onInspectZone: (zoneId: string) => void;
}

const RADAR_SIZE = 128;

export function GameHUD({ activeZone, discoveredIds, onInspectZone }: GameHUDProps) {
  const playerDotRef = useRef<SVGCircleElement>(null);
  const playerDirRef = useRef<SVGLineElement>(null);
  const padRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const syncRadar = () => {
      const cx = ((playerRuntime.x + WORLD_BOUND) / (WORLD_BOUND * 2)) * RADAR_SIZE;
      const cy = ((playerRuntime.z + WORLD_BOUND) / (WORLD_BOUND * 2)) * RADAR_SIZE;
      if (playerDotRef.current) {
        playerDotRef.current.setAttribute('cx', cx.toFixed(1));
        playerDotRef.current.setAttribute('cy', cy.toFixed(1));
      }
      if (playerDirRef.current) {
        const dx = Math.sin(playerRuntime.yaw) * 10;
        const dz = Math.cos(playerRuntime.yaw) * 10;
        playerDirRef.current.setAttribute('x1', cx.toFixed(1));
        playerDirRef.current.setAttribute('y1', cy.toFixed(1));
        playerDirRef.current.setAttribute('x2', (cx + dx).toFixed(1));
        playerDirRef.current.setAttribute('y2', (cy + dz).toFixed(1));
      }
      raf = requestAnimationFrame(syncRadar);
    };
    raf = requestAnimationFrame(syncRadar);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleJoystickMove = (clientX: number, clientY: number) => {
    const pad = padRef.current;
    if (!pad) return;
    const r = pad.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const maxR = r.width * 0.38;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    playerRuntime.joystick = [dx / maxR, dy / maxR];
    if (knobRef.current) {
      knobRef.current.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    }
  };

  const resetJoystick = () => {
    playerRuntime.joystick = [0, 0];
    if (knobRef.current) knobRef.current.style.transform = 'translate(0px, 0px)';
  };

  return (
    <div className="game-hud" aria-label="Game interface">
      {/* Top-Left Open-World Radar */}
      <div className="hud-radar-card">
        <div className="hud-radar-head">
          <span className="hud-mono">WORLD RADAR</span>
          <span className="hud-mono" style={{ color: '#3FB950' }}>
            {discoveredIds.size}/{WORLD_ZONES.length}
          </span>
        </div>
        <svg
          className="hud-radar-svg"
          width={RADAR_SIZE}
          height={RADAR_SIZE}
          viewBox={`0 0 ${RADAR_SIZE} ${RADAR_SIZE}`}
          aria-label="Open-world radar map"
        >
          <rect width={RADAR_SIZE} height={RADAR_SIZE} rx="10" fill="#090D14" stroke="#232A34" />
          <line x1={RADAR_SIZE / 2} y1="0" x2={RADAR_SIZE / 2} y2={RADAR_SIZE} stroke="#1B2230" />
          <line x1="0" y1={RADAR_SIZE / 2} x2={RADAR_SIZE} y2={RADAR_SIZE / 2} stroke="#1B2230" />
          {WORLD_ZONES.map((z) => {
            const zx = ((z.position[0] + WORLD_BOUND) / (WORLD_BOUND * 2)) * RADAR_SIZE;
            const zy = ((z.position[2] + WORLD_BOUND) / (WORLD_BOUND * 2)) * RADAR_SIZE;
            const visited = discoveredIds.has(z.id);
            const active = activeZone?.id === z.id;
            return (
              <g
                key={z.id}
                style={{ cursor: 'pointer' }}
                onClick={() => navigatePlayerTo(z.standPoint[0], z.standPoint[1])}
              >
                <circle
                  cx={zx}
                  cy={zy}
                  r={active ? 6.5 : 4.5}
                  fill={visited ? '#3FB950' : z.accent}
                  stroke={active ? '#FFFFFF' : 'none'}
                  strokeWidth="1.5"
                />
                <title>{`Walk to ${z.name}`}</title>
              </g>
            );
          })}
          <line ref={playerDirRef} stroke="#2EE6FF" strokeWidth="2" strokeLinecap="round" />
          <circle ref={playerDotRef} r="4.5" fill="#FFFFFF" stroke="#2EE6FF" strokeWidth="2" />
        </svg>
        <p className="hud-radar-tip hud-mono muted">CLICK BLIP TO AUTO-WALK</p>
      </div>

      {/* Top-Right Game Actions (No tabs) */}
      <div className="hud-top-right">
        <button type="button" className="hud-btn" onClick={respawnPlayer}>
          RESPAWN
        </button>
        <a href="mailto:mukuld1511@gmail.com" className="hud-btn">
          EMAIL
        </a>
      </div>

      {/* Bottom-Center Discovery Prompt or Controls */}
      <div className="hud-bottom-prompt">
        {activeZone ? (
          <div className="hud-discovery-bar">
            <div className="hud-discovery-text">
              <span className="hud-mono" style={{ color: activeZone.accent }}>
                {activeZone.code} // {activeZone.short}
              </span>
              <strong>{activeZone.name}</strong>
              <p>{activeZone.tagline}</p>
            </div>
            <button
              type="button"
              className="hud-btn primary"
              onClick={() => onInspectZone(activeZone.id)}
            >
              [E] INSPECT
            </button>
          </div>
        ) : (
          <div className="hud-controls-pill hud-mono">
            WASD / ARROWS MOVE · SHIFT SPRINT · CLICK GROUND TO WALK · DRAG TO ORBIT
          </div>
        )}
      </div>

      {/* Touch Virtual Joystick for Mobile */}
      <div
        ref={padRef}
        className="touch-joystick"
        aria-label="Touch movement joystick"
        onPointerDown={(e) => {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          handleJoystickMove(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (e.buttons > 0 || e.pointerType === 'touch') {
            handleJoystickMove(e.clientX, e.clientY);
          }
        }}
        onPointerUp={resetJoystick}
        onPointerCancel={resetJoystick}
      >
        <div ref={knobRef} className="touch-joystick__knob" />
      </div>
    </div>
  );
}
