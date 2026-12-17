import { useEffect, useState, type MutableRefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { CHAPTER_COUNT } from './constants';

gsap.registerPlugin(ScrollTrigger);

export interface ScrollProgressState {
  progress: number;
  activeChapter: number;
  progressRef: MutableRefObject<number>;
  reducedMotion: boolean;
}

const PROGRESS_EVENT = 'latent:scroll-progress';
const sharedProgressRef: MutableRefObject<number> = { current: 0 };
let mountCount = 0;
let teardown: (() => void) | null = null;
let mountedReducedMotion = false;

function getReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function toChapterIndex(progress: number): number {
  return Math.min(CHAPTER_COUNT - 1, Math.max(0, Math.floor(progress * CHAPTER_COUNT)));
}

function emitProgress(raw: number) {
  const clamped = Math.min(1, Math.max(0, raw));
  sharedProgressRef.current = clamped;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent<number>(PROGRESS_EVENT, { detail: clamped }));
  }
}

function setupScrollSync(reducedMotion: boolean): () => void {
  const st = ScrollTrigger.create({
    trigger: document.body,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => emitProgress(self.progress),
  });

  if (reducedMotion) {
    emitProgress(st.progress);
    return () => st.kill();
  }

  const lenis = new Lenis({ duration: 1.0, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);

  const onTick = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(onTick);
  gsap.ticker.lagSmoothing(0);
  emitProgress(st.progress);

  return () => {
    gsap.ticker.remove(onTick);
    lenis.destroy();
    st.kill();
  };
}

export function useScrollProgress(): ScrollProgressState {
  const [reducedMotion, setReducedMotion] = useState<boolean>(getReducedMotion);
  const [progress, setProgress] = useState<number>(() => sharedProgressRef.current);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const onProgress = (e: Event) => {
      const next = (e as CustomEvent<number>).detail;
      setProgress((prev) => (Math.abs(prev - next) >= 0.002 || next === 0 || next === 1 ? next : prev));
    };

    window.addEventListener(PROGRESS_EVENT, onProgress);

    if (mountCount === 0 || mountedReducedMotion !== reducedMotion) {
      teardown?.();
      mountedReducedMotion = reducedMotion;
      teardown = setupScrollSync(reducedMotion);
    }
    mountCount += 1;

    return () => {
      window.removeEventListener(PROGRESS_EVENT, onProgress);
      mountCount -= 1;
      if (mountCount <= 0) {
        mountCount = 0;
        teardown?.();
        teardown = null;
      }
    };
  }, [reducedMotion]);

  return {
    progress,
    activeChapter: toChapterIndex(progress),
    progressRef: sharedProgressRef,
    reducedMotion,
  };
}
