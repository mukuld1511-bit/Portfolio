import { lazy, Suspense, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CHAPTERS } from './data/chapters';
import { FIELD_ROOMS } from './data/fieldOffice';
import { Chapter } from './sections/Chapter';
import { FieldOffice } from './sections/FieldOffice';
import { Footer } from './sections/Footer';
import { HallOfFame } from './sections/HallOfFame';
import { Hero } from './sections/Hero';
import { Projects } from './sections/Projects';
import { TopBar } from './sections/TopBar';
import { DESKTOP_MEDIA_QUERY } from './three/constants';
import { supportsWebGL } from './three/dispose';
import { useScrollProgress } from './three/useScrollProgress';

gsap.registerPlugin(ScrollTrigger);

const LazySceneRoot = lazy(() =>
  import('./three/SceneRoot').then((m) => ({ default: m.SceneRoot })),
);

const SECTION_IDS = ['ch-01', 'ch-02', 'ch-03', 'ch-04', 'projects', 'field-office'];

export function App() {
  const { activeChapter, progressRef, reducedMotion } = useScrollProgress();
  const [activeNavSection, setActiveNavSection] = useState(0);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(FIELD_ROOMS[0].id);
  const [desktopWebGL, setDesktopWebGL] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia(DESKTOP_MEDIA_QUERY).matches && supportsWebGL();
  });

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_MEDIA_QUERY);
    const sync = () => setDesktopWebGL(mq.matches && supportsWebGL());
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      SECTION_IDS.forEach((id, idx) => {
        const el = document.getElementById(id);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top center',
          end: 'bottom center',
          onEnter: () => setActiveNavSection(idx),
          onEnterBack: () => setActiveNavSection(idx),
        });
      });
    });
    return () => ctx.revert();
  }, []);

  const handleSelectRoomCode = (roomCode: string) => {
    const match = FIELD_ROOMS.find((r) => r.code.toLowerCase() === roomCode.toLowerCase());
    if (match) {
      setSelectedRoomId(match.id);
      document.getElementById('field-office')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <>
      {desktopWebGL && (
        <Suspense fallback={null}>
          <LazySceneRoot
            activeChapter={activeChapter}
            progressRef={progressRef}
            reducedMotion={reducedMotion}
          />
        </Suspense>
      )}

      <TopBar activeSection={activeNavSection} />

      <main id="main-content" style={{ position: 'relative', zIndex: 2 }}>
        <Hero />
        {CHAPTERS.map((ch, idx) => (
          <Chapter key={ch.id} chapter={ch} isActive={activeChapter === idx} />
        ))}
        <Projects />
        <FieldOffice selectedRoomId={selectedRoomId} onSelectRoom={setSelectedRoomId} />
        <HallOfFame onSelectRoomCode={handleSelectRoomCode} />
      </main>

      <Footer />
    </>
  );
}

export default App;
