'use client';

import { useCallback, useEffect, useState } from 'react';

type GalleryImage = { id: string; url: string; alt: string };

export default function ProjectGallery({ images, title }: { images: GalleryImage[]; title: string }) {
  const [active, setActive] = useState<number | null>(null);
  const close = useCallback(() => setActive(null), []);
  const move = useCallback((delta: number) => setActive(index => index === null ? null : (index + delta + images.length) % images.length), [images.length]);

  useEffect(() => {
    if (active === null) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') close();
      if (event.key === 'ArrowLeft') move(-1);
      if (event.key === 'ArrowRight') move(1);
    }
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [active, close, move]);

  return (
    <>
      <div className="detail-gallery-list">
        {images.map((image, index) => (
          <figure className="detail-figure" key={image.id}>
            <button type="button" className="detail-image-frame detail-image-open" onClick={() => setActive(index)} onContextMenu={(event) => event.preventDefault()} aria-label={`${title} 시공 사진 ${index + 1} 크게 보기`}>
              <img src={image.url} alt={`${title} 시공 사진 ${index + 1}`} draggable={false} onContextMenu={(event) => event.preventDefault()} loading={index === 0 ? 'eager' : 'lazy'} />
              <span className="aigen-photo-watermark" aria-hidden="true">AIGEN COMMS</span>
              <span className="detail-image-zoom">크게 보기 ↗</span>
            </button>
            <figcaption><span>{String(index + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}</span></figcaption>
          </figure>
        ))}
      </div>
      {active !== null && (
        <div className="detail-lightbox" role="dialog" aria-modal="true" aria-label="시공 사진 확대 보기" onClick={close} onContextMenu={(event) => event.preventDefault()}>
          <div className="detail-lightbox-toolbar" onClick={event => event.stopPropagation()}>
            <span>{String(active + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}</span>
            <button type="button" onClick={close} aria-label="사진 닫기">닫기 ✕</button>
          </div>
          <div className="detail-lightbox-content" onClick={event => event.stopPropagation()}>
            {images.length > 1 && <button type="button" className="detail-lightbox-prev" onClick={() => move(-1)} aria-label="이전 사진">‹</button>}
            <div className="aigen-lightbox-watermarked"><img src={images[active].url} alt={`${title} 시공 사진 ${active + 1}`} draggable={false} onContextMenu={(event) => event.preventDefault()} /><span className="aigen-photo-watermark" aria-hidden="true">AIGEN COMMS</span></div>
            {images.length > 1 && <button type="button" className="detail-lightbox-next" onClick={() => move(1)} aria-label="다음 사진">›</button>}
          </div>

        </div>
      )}
    </>
  );
}
