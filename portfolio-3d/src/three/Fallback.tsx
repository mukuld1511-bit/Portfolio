import { useState } from 'react';

const CHAPTER_FALLBACKS = [
  '/fallback/ch01.png',
  '/fallback/ch02.png',
  '/fallback/ch03.png',
  '/fallback/ch04.png',
  '/fallback/ch05.png',
] as const;

export interface FallbackProps {
  src?: string;
  alt?: string;
  chapterIndex?: number;
  className?: string;
  eager?: boolean;
}

export function Fallback({
  src,
  alt = 'Server floor voxel workstation preview',
  chapterIndex,
  className = '',
  eager = false,
}: FallbackProps) {
  const initialSrc =
    src ??
    (typeof chapterIndex === 'number' &&
    chapterIndex >= 0 &&
    chapterIndex < CHAPTER_FALLBACKS.length
      ? CHAPTER_FALLBACKS[chapterIndex]
      : '/fallback/server_floor.png');

  const [imgSrc, setImgSrc] = useState<string>(initialSrc);
  const [failed, setFailed] = useState<boolean>(false);

  const handleError = () => {
    if (imgSrc !== '/fallback/ch01.png') {
      setImgSrc('/fallback/ch01.png');
      return;
    }
    setFailed(true);
  };

  if (failed) {
    return (
      <div
        className={className}
        aria-label={alt}
        style={{
          width: '100%',
          aspectRatio: '16 / 9',
          backgroundColor: '#0E1116',
          border: '1px solid #232A34',
          borderRadius: '12px',
        }}
      />
    );
  }

  return (
    <div
      className={className}
      style={{
        width: '100%',
        overflow: 'hidden',
        backgroundColor: '#0E1116',
        border: '1px solid #232A34',
        borderRadius: '12px',
      }}
    >
      <img
        src={imgSrc}
        alt={alt}
        width={800}
        height={450}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onError={handleError}
        style={{
          display: 'block',
          width: '100%',
          height: 'auto',
          aspectRatio: '16 / 9',
          objectFit: 'cover',
        }}
      />
    </div>
  );
}
