import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useAnimatedClose } from '../lib/useAnimatedClose';
import { CloseIcon, MinusIcon, PlusIcon } from './Icons';

type ImageLightboxProps = {
  src: string;
  alt: string;
  onClose: () => void;
};

const MIN_SCALE = 1;
const MAX_SCALE = 4;

function getTouchDistance(t1: React.Touch, t2: React.Touch): number {
  const dx = t1.clientX - t2.clientX;
  const dy = t1.clientY - t2.clientY;
  return Math.hypot(dx, dy);
}

export function ImageLightbox({ src, alt, onClose }: ImageLightboxProps) {
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const { isClosing, requestClose } = useAnimatedClose(onClose, 160);

  const pinchStartDist = useRef<number | null>(null);
  const pinchStartScale = useRef(1);
  const panStart = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const lastTap = useRef(0);
  const movedRef = useRef(false);

  const clampScale = (next: number) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, next));

  const resetZoom = () => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  };

  const stepZoom = (delta: number) => {
    setScale((prev) => {
      const next = clampScale(Number((prev + delta).toFixed(2)));
      if (next <= 1) setOffset({ x: 0, y: 0 });
      return next;
    });
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    movedRef.current = false;
    if (e.touches.length === 2) {
      pinchStartDist.current = getTouchDistance(e.touches[0], e.touches[1]);
      pinchStartScale.current = scale;
      panStart.current = null;
    } else if (e.touches.length === 1 && scale > 1) {
      panStart.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
        ox: offset.x,
        oy: offset.y,
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchStartDist.current !== null) {
      movedRef.current = true;
      const dist = getTouchDistance(e.touches[0], e.touches[1]);
      const next = clampScale(pinchStartScale.current * (dist / pinchStartDist.current));
      setScale(next);
      if (next <= 1) setOffset({ x: 0, y: 0 });
    } else if (e.touches.length === 1 && panStart.current && scale > 1) {
      movedRef.current = true;
      const dx = e.touches[0].clientX - panStart.current.x;
      const dy = e.touches[0].clientY - panStart.current.y;
      setOffset({ x: panStart.current.ox + dx, y: panStart.current.oy + dy });
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (e.touches.length < 2) {
      pinchStartDist.current = null;
    }
    if (e.touches.length === 0) {
      panStart.current = null;
      if (!movedRef.current) {
        const now = Date.now();
        if (now - lastTap.current < 260) {
          if (scale > 1) {
            resetZoom();
          } else {
            setScale(2.5);
          }
          lastTap.current = 0;
        } else {
          lastTap.current = now;
        }
      }
    }
  };

  return createPortal(
    <div
      className={isClosing ? 'lightbox lightbox--closing' : 'lightbox'}
      role="dialog"
      aria-modal="true"
      aria-label="Просмотр изображения"
      onClick={() => {
        if (scale <= 1) requestClose();
      }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div className="lightbox__bar" onClick={(e) => e.stopPropagation()}>
        <div className="lightbox__zoom-group">
          <button
            type="button"
            className="icon-btn"
            aria-label="Уменьшить"
            onClick={() => stepZoom(-0.5)}
            disabled={scale <= 1}
          >
            <MinusIcon />
          </button>
          <button
            type="button"
            className="icon-btn lightbox__scale-btn"
            onClick={resetZoom}
            aria-label="Сбросить масштаб"
          >
            {Math.round(scale * 100)}%
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label="Увеличить"
            onClick={() => stepZoom(0.5)}
            disabled={scale >= MAX_SCALE}
          >
            <PlusIcon />
          </button>
        </div>

        <button
          type="button"
          className="icon-btn"
          onClick={requestClose}
          aria-label="Закрыть просмотр"
        >
          <CloseIcon size={20} />
        </button>
      </div>

      <div className="lightbox__stage" onClick={(e) => e.stopPropagation()}>
        <img
          className="lightbox__img"
          src={src}
          alt={alt}
          style={{
            transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
          }}
        />
      </div>
    </div>,
    document.body
  );
}
