import { useCallback, useEffect, useMemo, useState } from 'react';
import { GameCanvas } from './game/GameCanvas';
import { GameHUD } from './game/GameHUD';
import { ZoneModal } from './game/ZoneModal';
import { WORLD_ZONES } from './game/worldData';

export function App() {
  const [activeZoneId, setActiveZoneId] = useState<string | null>('about');
  const [discoveredIds, setDiscoveredIds] = useState<Set<string>>(() => new Set(['about']));
  const [inspectedZoneId, setInspectedZoneId] = useState<string | null>(null);

  const handleActiveZoneChange = useCallback((zoneId: string | null) => {
    setActiveZoneId(zoneId);
    if (zoneId) {
      setDiscoveredIds((prev) => {
        if (prev.has(zoneId)) return prev;
        const next = new Set(prev);
        next.add(zoneId);
        return next;
      });
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyE' || e.code === 'Enter') {
        if (inspectedZoneId) {
          setInspectedZoneId(null);
        } else if (activeZoneId) {
          setInspectedZoneId(activeZoneId);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeZoneId, inspectedZoneId]);

  const activeZone = useMemo(
    () => WORLD_ZONES.find((z) => z.id === activeZoneId) ?? null,
    [activeZoneId],
  );
  const inspectedZone = useMemo(
    () => WORLD_ZONES.find((z) => z.id === inspectedZoneId) ?? null,
    [inspectedZoneId],
  );

  return (
    <>
      <GameCanvas
        activeZoneId={activeZoneId}
        discoveredIds={discoveredIds}
        modalOpen={inspectedZone !== null}
        onActiveZoneChange={handleActiveZoneChange}
        onInspectZone={setInspectedZoneId}
      />
      <GameHUD
        activeZone={activeZone}
        discoveredIds={discoveredIds}
        onInspectZone={setInspectedZoneId}
      />
      <ZoneModal zone={inspectedZone} onClose={() => setInspectedZoneId(null)} />
    </>
  );
}

export default App;
