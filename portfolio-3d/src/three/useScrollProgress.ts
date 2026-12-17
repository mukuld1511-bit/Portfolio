import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { REDUCED_MOTION_QUERY } from './constants';

gsap.registerPlugin(ScrollTrigger);

export interface ScrollProgressState {
  progress: number;
  activeChapter: number;
  reducedMotion: boolean;
  progressRef: MutableRefObject<number>;
}

type Subscriber = (progress: number) => void;

const sharedProgressRef: MutableRefObject<number> = { current: 0 };
const subscribers = new Set<Subscriber>();
let refCount = 0;
let teardownShared: (() => void) | null = null;
let activeReducedMotion = false;

const computeChapter = (p: number): number =>
  Math.min(4, Math.max(0, Math.floor(p * 5)));

function getPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function mountSharedScroll(reducedMotion: boolean): () => void {
  const notifyAll = (raw: number) => {
    const clamped = Math.min(1, Math.max(0, raw));
    sharedProgressRef.current = clamped;
    subscribers.forEach((cb) => cb(clamped));
  };

  const trigger = ScrollTrigger.create({
    trigger: document.documentElement,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => notifyAll(self.progress),
  });

  if (reducedMotion) {
    notifyAll(trigger.progress);
    return () => {
      trigger.kill();
    };
  }

  const lenis = new Lenis({ duration: 1.0, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);

  const onTick = (time: number) => {
    lenis.raf(time * 1000);
  };
  gsap.ticker.add(onTick);
  gsap.ticker.lagSmoothing(0);
  notifyAll(trigger.progress);

  return () => {
    gsap.ticker.remove(onTick);
    lenis.destroy();
    trigger.kill();
  };
}

export function useScrollProgress(): ScrollProgressState {
  const [reducedMotion, setReducedMotion] = useState<boolean>(getPrefersReducedMotion);
  const [progress, setProgress] = useState<number>(sharedProgressRef.current);
  const [activeChapter, setActiveChapter] = useState<number>(() =>
    computeChapter(sharedProgressRef.current),
  );
  const lastCommittedRef = useRef<number>(-1);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia(REDUCED_MOTION_QUERY);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleProgress: Subscriber = (clamped) => {
      const nextChapter = computeChapter(clamped);
      setActiveChapter((prev) => (prev === nextChapter ? prev : nextChapter));
      if (
        Math.abs(clamped - lastCommittedRef.current) >= 0.004 ||
        clamped === 0 ||
        clamped === 1
      ) {
        lastCommittedRef.current = clamped;
        setProgress(clamped);
      }
    };

    subscribers.add(handleProgress);
    if (refCount === 0 || activeReducedMotion !== reducedMotion) {
      teardownShared?.();
      activeReducedMotion = reducedMotion;
      teardownShared = mountSharedScroll(reducedMotion);
    } else {
      handleProgress(sharedProgressRef.current);
    }
    refCount += 1;

    return () => {
      subscribers.delete(handleProgress);
      refCount -= 1;
      if (refCount <= 0) {
        refCount = 0;
        teardownShared?.();
        teardownShared = null;
      }
    };
  }, [reducedMotion]);

  return {
    progress,
    activeChapter,
    reducedMotion,
    progressRef: sharedProgressRef,
  };
}
