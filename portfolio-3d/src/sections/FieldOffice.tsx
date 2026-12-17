import { KeyboardEvent, lazy, Suspense, useEffect, useRef, useState } from 'react';
import { FIELD_ROOMS } from '../data/fieldOffice';
import { ModelErrorBoundary } from '../three/ModelErrorBoundary';
import { supportsWebGL } from '../three/dispose';
import { FieldOfficeDetail } from './FieldOfficeDetail';
import { FieldOfficeSvg } from './FieldOfficeSvg';

const LazyFieldOfficeCanvas = lazy(() =>
  import('../three/FieldOffice/FieldOfficeCanvas').then((m) => ({
    default: m.FieldOfficeCanvas,
  })),
);

export interface FieldOfficeProps {
  selectedRoomId?: string | null;
  onSelectRoom?: (id: string | null) => void;
}

export function FieldOffice({ selectedRoomId: extRoomId, onSelectRoom: extOnSelect }: FieldOfficeProps) {
  const [internalRoomId, setInternalRoomId] = useState<string | null>(FIELD_ROOMS[0].id);
  const [hoveredRoomId, setHoveredRoomId] = useState<string | null>(null);
  const [inView, setInView] = useState(false);
  const [use3D, setUse3D] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const selectedRoomId = extRoomId !== undefined ? extRoomId : internalRoomId;
  const setSelectedRoom = extOnSelect ?? setInternalRoomId;
  const activeRoom = FIELD_ROOMS.find((r) => r.id === selectedRoomId) ?? null;

  useEffect(() => {
    const mqDesktop = window.matchMedia('(min-width: 768px)');
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setUse3D(mqDesktop.matches && supportsWebGL());
      setReducedMotion(mqMotion.matches);
    };
    sync();
    mqDesktop.addEventListener('change', sync);
    mqMotion.addEventListener('change', sync);
    return () => {
      mqDesktop.removeEventListener('change', sync);
      mqMotion.removeEventListener('change', sync);
    };
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: '200px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const handleTabKeyDown = (idx: number, e: KeyboardEvent<HTMLButtonElement>) => {
    let next: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (idx + 1) % FIELD_ROOMS.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      next = (idx - 1 + FIELD_ROOMS.length) % FIELD_ROOMS.length;
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setSelectedRoom(null);
      return;
    }
    if (next !== null) {
      e.preventDefault();
      btnRefs.current[next]?.focus();
      setSelectedRoom(FIELD_ROOMS[next].id);
    }
  };

  const svgFallback = (
    <FieldOfficeSvg rooms={FIELD_ROOMS} selectedRoomId={selectedRoomId} onSelectRoom={setSelectedRoom} />
  );

  return (
    <section id="field-office" className="fo-section" aria-labelledby="field-office-title">
      <div className="sf-shell">
        <div className="section-head">
          <p className="mono muted">06 / 06 — FIELD OFFICE</p>
          <h2 id="field-office-title">Applied XR &amp; Spatial Lab</h2>
          <p className="chapter-body">
            Separate physical/spatial R&amp;D bays: industrial safety VR, CV spatial anchors, and digital twins.
          </p>
        </div>

        <div className="fo-layout">
          <div className="morph-raised fo-stage" ref={stageRef}>
            <div className="fo-canvas-box">
              {use3D && inView ? (
                <ModelErrorBoundary fallback={svgFallback}>
                  <Suspense fallback={svgFallback}>
                    <LazyFieldOfficeCanvas
                      selectedRoomId={selectedRoomId}
                      hoveredRoomId={hoveredRoomId}
                      onSelectRoom={setSelectedRoom}
                      onHoverRoom={setHoveredRoomId}
                      reducedMotion={reducedMotion}
                    />
                  </Suspense>
                </ModelErrorBoundary>
              ) : (
                svgFallback
              )}
            </div>

            <div className="fo-room-tabs" role="group" aria-label="Select Field Office room">
              {FIELD_ROOMS.map((room, idx) => {
                const isSelected = selectedRoomId === room.id;
                return (
                  <button
                    key={room.id}
                    ref={(el) => {
                      btnRefs.current[idx] = el;
                    }}
                    type="button"
                    className={`fo-room-btn mono ${isSelected ? 'morph-pressed' : 'morph-raised-sm'}`}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedRoom(room.id)}
                    onKeyDown={(e) => handleTabKeyDown(idx, e)}
                  >
                    <span>{room.code}</span>
                    <span className={`led ${isSelected ? 'led--green' : 'led--blue'}`} aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>

          <FieldOfficeDetail room={activeRoom} />
        </div>
      </div>
    </section>
  );
}
