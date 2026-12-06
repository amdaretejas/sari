import { useEffect, useRef, useState } from 'react';
import { full, zoom, thumb, videoSrc, poster } from '../lib/cloudinary.js';

/**
 * The shop counter. Buyers judge a saree by its pallu, border and weave, so every
 * photo is labelled with what part of the saree it shows, and any photo can be
 * opened full screen and magnified.
 */
const SLOT_LABELS = {
  drape: 'Full saree', worn: 'Worn', pallu: 'Pallu', border: 'Border',
  fabric: 'Fabric close-up', blouse: 'Blouse piece',
};
// Falls back to position when a seller did not tag the slot.
const BY_POSITION = ['Full saree', 'Worn', 'Pallu', 'Border', 'Fabric close-up', 'Blouse piece'];

export default function Gallery({ images = [], video, title }) {
  const slides = [
    ...images.map((im, i) => ({ type: 'image', url: im.url, label: SLOT_LABELS[im.slot] || BY_POSITION[i] || `Photo ${i + 1}` })),
    ...(video?.url ? [{ type: 'video', url: video.url, label: 'Video' }] : []),
  ];
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const strip = useRef(null);

  useEffect(() => { setIndex(0); }, [title]);

  if (!slides.length) return <div className="aspect-[3/4] bg-sunk rounded-[16px]" />;
  const active = slides[Math.min(index, slides.length - 1)];

  return (
    <div>
      <div className="relative bg-sunk md:rounded-[16px] overflow-hidden">
        {active.type === 'video' ? (
          <video
            key={active.url}
            src={videoSrc(active.url)} poster={poster(active.url)}
            controls playsInline preload="none"
            className="w-full aspect-[3/4] object-cover bg-ink"
          />
        ) : (
          <button
            type="button"
            onClick={() => setLightbox(true)}
            className="block w-full cursor-zoom-in"
            aria-label={`${active.label}. Tap to see it bigger`}
          >
            <img
              src={full(active.url)} alt={`${title} — ${active.label}`}
              width="1200" height="1600" decoding="async"
              className="w-full aspect-[3/4] object-cover photo"
            />
          </button>
        )}

        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-[6px] bg-surface-raised/95 text-[13px] font-medium">
          {active.label}
        </span>

        {active.type === 'image' && (
          <span aria-hidden className="absolute bottom-3 right-3 px-2.5 py-1 rounded-[6px] bg-surface-raised/95 text-[13px]">
            Tap to zoom
          </span>
        )}

        <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-surface-raised/95 text-[13px] tabular-nums md:hidden">
          {index + 1} / {slides.length}
        </span>
      </div>

      {slides.length > 1 && (
        <div ref={strip} className="flex gap-2 overflow-x-auto no-scrollbar mt-3 px-4 md:px-0 -mx-4 md:mx-0">
          {slides.map((s, i) => (
            <button
              key={s.url + i}
              type="button"
              onClick={() => setIndex(i)}
              aria-current={i === index}
              aria-label={s.label}
              className={`shrink-0 w-[60px] rounded-[6px] overflow-hidden border-2 transition-colors
                ${i === index ? 'border-accent' : 'border-transparent'}`}
            >
              <img src={thumb(s.type === 'video' ? poster(s.url) : s.url)} alt=""
                width="60" height="80" loading="lazy"
                className="w-[60px] h-[80px] object-cover bg-sunk photo" />
              <span className="block text-[11px] leading-tight py-1 text-muted truncate">{s.label}</span>
            </button>
          ))}
        </div>
      )}

      {lightbox && <Lightbox url={active.url} label={active.label} title={title} onClose={() => setLightbox(false)} />}
    </div>
  );
}

/** Full screen magnifier. Tap toggles 1x and 2.5x; drag pans when magnified. */
function Lightbox({ url, label, title, onClose }) {
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const drag = useRef(null);

  useEffect(() => {
    const onKey = e => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  const toggle = () => { setScale(s => (s === 1 ? 2.5 : 1)); setPan({ x: 0, y: 0 }); };

  const onPointerDown = e => {
    if (scale === 1) return;
    drag.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = e => {
    if (!drag.current) return;
    setPan({ x: e.clientX - drag.current.x, y: e.clientY - drag.current.y });
  };
  const onPointerUp = () => { drag.current = null; };

  return (
    <div role="dialog" aria-modal="true" aria-label={`${title}, ${label}`}
      className="fixed inset-0 z-50 bg-[var(--color-overlay)] backdrop-blur-sm flex flex-col">
      <div className="flex items-center justify-between p-3 text-white">
        <span className="text-[15px] px-2">{label}</span>
        <button onClick={onClose} aria-label="Close"
          className="w-11 h-11 grid place-items-center rounded-full bg-white/15 text-2xl leading-none">×</button>
      </div>

      <div className="flex-1 overflow-hidden grid place-items-center touch-none"
        onPointerDown={onPointerDown} onPointerMove={onPointerMove}
        onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
        <img
          src={zoom(url)} alt={`${title} — ${label}`}
          onClick={toggle}
          draggable={false}
          style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})` }}
          className={`max-h-full max-w-full object-contain transition-transform duration-200 ease-[var(--ease-out)] photo
            ${scale === 1 ? 'cursor-zoom-in' : 'cursor-grab'}`}
        />
      </div>

      <p className="text-center text-white/80 text-sm p-4">
        {scale === 1 ? 'Tap the photo to magnify' : 'Drag to move · tap to zoom out'}
      </p>
    </div>
  );
}
