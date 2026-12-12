import { useEffect, useRef, useState } from 'react';
import { formatRubles, getCategoryLabel } from '../lib/format';
import type { CatalogItem } from '../types/catalog';
import type { PlateEntry } from '../types/garage';
import {
  ArrowLeftIcon,
  BookmarkIcon,
  ChevronRightIcon,
  GarageIcon,
  ScaleIcon,
} from './Icons';
import { ImageLightbox } from './ImageLightbox';
import { LicensePlate } from './LicensePlate';
import { GearonCraftSection } from './GearonCraftSection';

type ItemDetailProps = {
  item: CatalogItem;
  allItems: CatalogItem[];
  isFavorite: boolean;
  isCompared: boolean;
  isInGarage: boolean;
  garageNote: string;
  assignedPlate: PlateEntry | null;
  onToggleFavorite: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onToggleGarage: (id: string) => void;
  onUpdateGarageNote: (id: string, note: string) => void;
  onEditPlate: (itemId: string, existingPlate: PlateEntry | null) => void;
  onClose: () => void;
  onNavigateItem: (item: CatalogItem) => void;
};

export function ItemDetail({
  item,
  allItems,
  isFavorite,
  isCompared,
  isInGarage,
  garageNote,
  assignedPlate,
  onToggleFavorite,
  onToggleCompare,
  onToggleGarage,
  onUpdateGarageNote,
  onEditPlate,
  onClose,
  onNavigateItem,
}: ItemDetailProps) {
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const [isClosing, setIsClosing] = useState(false);
  const [showStickyTitle, setShowStickyTitle] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const backBtnRef = useRef<HTMLButtonElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const edgeSwipeStart = useRef<{ x: number; y: number } | null>(null);

  const handleClose = () => {
    if (isClosing) return;
    setIsClosing(true);
    window.setTimeout(() => {
      onClose();
    }, 150);
  };

  useEffect(() => {
    setActiveImgIdx(0);
    setLightboxSrc(null);
    setIsClosing(false);
    setShowStickyTitle(false);
    if (overlayRef.current) {
      overlayRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
    if (trackRef.current) {
      trackRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
    backBtnRef.current?.focus();
  }, [item.id]);

  useEffect(() => {
    const rootEl = overlayRef.current;
    const targetEl = titleRef.current;
    if (!rootEl || !targetEl || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowStickyTitle(!entry.isIntersecting && entry.boundingClientRect.top < 80);
      },
      {
        root: rootEl,
        rootMargin: '-56px 0px 0px 0px',
        threshold: 0,
      }
    );
    observer.observe(targetEl);
    return () => observer.disconnect();
  }, [item.id]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        if (lightboxSrc) {
          setLightboxSrc(null);
        } else {
          handleClose();
        }
      }
    }
    function handleNativeBack(e: Event) {
      e.preventDefault();
      if (lightboxSrc) {
        setLightboxSrc(null);
      } else {
        handleClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('ccdplanet:back-request', handleNativeBack);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('ccdplanet:back-request', handleNativeBack);
    };
  }, [lightboxSrc]);

  const galleryImages = item.images.length > 0
    ? item.images
    : item.thumbnail
      ? [item.thumbnail]
      : [];

  const scrollToSlide = (idx: number) => {
    setActiveImgIdx(idx);
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({ left: idx * el.clientWidth, behavior: 'smooth' });
  };

  const handleTrackScroll = () => {
    const el = trackRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== activeImgIdx && idx >= 0 && idx < galleryImages.length) {
      setActiveImgIdx(idx);
    }
  };

  const linkedAmmo = item.ammoRef
    ? allItems.find((candidate) =>
        candidate.category === 'ammo' &&
        candidate.sourceUrl.endsWith(item.ammoRef!.url.replace('https://kekplanet.ru', ''))
      )
    : undefined;

  const compatibleWeapons = item.category === 'ammo'
    ? allItems.filter(
        (candidate) =>
          candidate.category === 'weapon' &&
          candidate.ammoRef &&
          item.sourceUrl.endsWith(candidate.ammoRef.url.replace('https://kekplanet.ru', ''))
      )
    : [];

  return (
    <div
      ref={overlayRef}
      className={isClosing ? 'detail-overlay detail-overlay--closing' : 'detail-overlay'}
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-heading"
      onTouchStart={(e) => {
        const t = e.touches[0];
        if (t && t.clientX < 36) {
          edgeSwipeStart.current = { x: t.clientX, y: t.clientY };
        } else {
          edgeSwipeStart.current = null;
        }
      }}
      onTouchEnd={(e) => {
        if (!edgeSwipeStart.current) return;
        const t = e.changedTouches[0];
        if (t) {
          const dx = t.clientX - edgeSwipeStart.current.x;
          const dy = Math.abs(t.clientY - edgeSwipeStart.current.y);
          if (dx > 70 && dy < 50) {
            handleClose();
          }
        }
        edgeSwipeStart.current = null;
      }}
    >
      <div className="detail-container">
        <div className="detail-topbar">
          <button
            ref={backBtnRef}
            type="button"
            className="icon-btn"
            onClick={handleClose}
          >
            <ArrowLeftIcon size={18} />
            <span>Назад</span>
          </button>

          <span
            className={
              showStickyTitle
                ? 'detail-topbar__title detail-topbar__title--visible'
                : 'detail-topbar__title'
            }
            aria-hidden={!showStickyTitle}
          >
            {item.name}
          </span>

          <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
            {item.category !== 'weapon' && item.category !== 'ammo' ? (
              <>
                <button
                  type="button"
                  className={isInGarage ? 'icon-btn icon-btn--active detail-action-btn' : 'icon-btn detail-action-btn'}
                  onClick={() => onToggleGarage(item.id)}
                  aria-label={isInGarage ? 'Убрать из гаража' : 'Добавить в гараж'}
                  aria-pressed={isInGarage}
                >
                  <GarageIcon size={18} />
                  <span>{isInGarage ? 'В гараже' : 'В гараж'}</span>
                </button>
                <button
                  type="button"
                  className={isCompared ? 'icon-btn icon-btn--active detail-action-btn' : 'icon-btn detail-action-btn'}
                  onClick={() => onToggleCompare(item.id)}
                  aria-label={isCompared ? 'Убрать из сравнения' : 'Добавить к сравнению'}
                  aria-pressed={isCompared}
                >
                  <ScaleIcon size={18} />
                  <span>{isCompared ? 'В сравн.' : 'Сравнить'}</span>
                </button>
              </>
            ) : null}

            <button
              type="button"
              className={isFavorite ? 'icon-btn icon-btn--active detail-action-btn' : 'icon-btn detail-action-btn'}
              onClick={() => onToggleFavorite(item.id)}
              aria-label={isFavorite ? 'Убрать из избранного' : 'Добавить в избранное'}
              aria-pressed={isFavorite}
            >
              <BookmarkIcon size={18} filled={isFavorite} />
              <span>{isFavorite ? 'В избранном' : 'Сохранить'}</span>
            </button>
          </div>
        </div>

        <div className="detail-layout">
        {galleryImages.length > 0 ? (
          <div className="gallery">
            <div className="gallery__stage">
              <div
                ref={trackRef}
                className="gallery__track"
                onScroll={handleTrackScroll}
              >
                {galleryImages.map((src, idx) => (
                  <div key={src} className="gallery__slide">
                    <img
                      className="gallery__main-img"
                      src={src}
                      alt={`${item.name} — фото ${idx + 1}`}
                      loading={idx === 0 ? 'eager' : 'lazy'}
                      onClick={() => setLightboxSrc(src)}
                    />
                  </div>
                ))}
              </div>
              {galleryImages.length > 1 ? (
                <span className="gallery__counter" aria-hidden="true">
                  {activeImgIdx + 1} / {galleryImages.length}
                </span>
              ) : null}
              {assignedPlate ? (
                <button
                  type="button"
                  className="gallery__plate-overlay"
                  onClick={() => onEditPlate(item.id, assignedPlate)}
                  aria-label="Изменить номер на машине"
                >
                  <LicensePlate
                    type={assignedPlate.type}
                    text={assignedPlate.text}
                    region={assignedPlate.region}
                    className="license-plate--detail-overlay"
                  />
                </button>
              ) : null}
            </div>
            {galleryImages.length > 1 ? (
              <div className="gallery__thumbs" role="group" aria-label="Фотографии">
                {galleryImages.map((src, idx) => (
                  <button
                    key={src}
                    type="button"
                    className="gallery__thumb-btn"
                    aria-pressed={idx === activeImgIdx}
                    aria-label={`Фото ${idx + 1}`}
                    onClick={() => scrollToSlide(idx)}
                  >
                    <img src={src} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="detail-body">
          <header className="detail-header">
            <h1 ref={titleRef} id="detail-heading" className="detail-title">
              {item.name}
            </h1>
            <div className="detail-subtitle">
              <span>{getCategoryLabel(item.category)}</span>
              {item.year ? <span>· {item.year}</span> : null}
              {item.dealership ? <span>· {item.dealership}</span> : null}
              {item.isLimited ? (
                <span className="badge badge--limited">Лимитированный</span>
              ) : null}
              {item.rating ? (
                <span className="badge badge--accent">
                  Рейтинг {item.rating.score.toFixed(1)} ({item.rating.votes})
                </span>
              ) : null}
            </div>
          </header>

          {item.limitedNote ? (
            <section className="detail-section">
              <h2 className="detail-section__title">Статус серии</h2>
              <p style={{ margin: 0, fontSize: 14 }}>{item.limitedNote}</p>
            </section>
          ) : null}

          {item.category !== 'weapon' && item.category !== 'ammo' ? (
            <section className="detail-section">
              <h2 className="detail-section__title">Мой гараж и номер</h2>
              {assignedPlate ? (
                <div className="detail-plate-wrap">
                  <LicensePlate
                    type={assignedPlate.type}
                    text={assignedPlate.text}
                    region={assignedPlate.region}
                    className="license-plate--medium"
                  />
                </div>
              ) : null}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <button
                  type="button"
                  className="icon-btn"
                  style={{ width: '100%', height: 44 }}
                  onClick={() => onEditPlate(item.id, assignedPlate)}
                >
                  {assignedPlate ? 'Изменить номер на машине' : 'Поставить номер на машину'}
                </button>

                {isInGarage ? (
                  <div>
                    <label htmlFor="garage-note-input" className="field-label">
                      Заметка в гараже (чип, винил, цена покупки)
                    </label>
                    <input
                      id="garage-note-input"
                      type="text"
                      className="plate-input"
                      maxLength={80}
                      placeholder="Например: ФК, драг-чип, куплена за 12 млн"
                      value={garageNote}
                      onChange={(e) => onUpdateGarageNote(item.id, e.target.value)}
                    />
                  </div>
                ) : null}
              </div>
            </section>
          ) : null}

          <section className="detail-section">
            <h2 className="detail-section__title">Экономика и статус</h2>
            <div className="kv-grid">
              <div className="kv-box">
                <div className="kv-box__label">
                  {item.category === 'weapon' || item.category === 'ammo'
                    ? 'Стоимость'
                    : item.isLimited
                      ? 'Заявленная стоимость'
                      : 'Цена в автосалоне'}
                </div>
                <div className="kv-box__value">
                  {item.priceRaw ?? formatRubles(item.priceRub)}
                  {item.priceRaw && !item.priceRaw.endsWith('₽') && item.priceRub
                    ? ` (${formatRubles(item.priceRub)})`
                    : ''}
                </div>
              </div>

              {item.category !== 'weapon' && item.category !== 'ammo' && item.recyclingRub !== null ? (
                <div className="kv-box">
                  <div className="kv-box__label">Возврат за утилизацию</div>
                  <div className="kv-box__value kv-box__value--good">
                    {formatRubles(item.recyclingRub)}
                  </div>
                </div>
              ) : null}

              {item.taxiClass ? (
                <div className="kv-box">
                  <div className="kv-box__label">CCDTaxi</div>
                  <div className="kv-box__value" style={{ fontFamily: 'var(--font-sans)', fontSize: 13 }}>
                    {item.taxiClass}
                  </div>
                </div>
              ) : null}

              {item.parkingNote ? (
                <div className="kv-box">
                  <div className="kv-box__label">Парковочное место</div>
                  <div className="kv-box__value" style={{ fontFamily: 'var(--font-sans)', fontSize: 13 }}>
                    {item.parkingNote}
                  </div>
                </div>
              ) : null}

              {item.shop ? (
                <div className="kv-box">
                  <div className="kv-box__label">Где купить</div>
                  <div className="kv-box__value" style={{ fontFamily: 'var(--font-sans)', fontSize: 13 }}>
                    {item.shop}
                  </div>
                </div>
              ) : null}
            </div>
          </section>

          {item.speedTable.length > 0 || item.speedNote ? (
            <section className="detail-section">
              <h2 className="detail-section__title">Максимальная скорость и топливо</h2>
              {item.speedTable.length > 0 ? (
                <table className="speed-table">
                  <thead>
                    <tr>
                      <th>Топливо / Конфигурация</th>
                      <th>Скорость</th>
                    </tr>
                  </thead>
                  <tbody>
                    {item.speedTable.map((row) => (
                      <tr key={row.label}>
                        <td>{row.label}</td>
                        <td>{row.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : null}
              {item.speedNote ? (
                <p style={{ margin: 0, fontSize: 14, whiteSpace: 'pre-line' }}>
                  {item.speedNote}
                </p>
              ) : null}
            </section>
          ) : null}

          {item.fuelConsumption.length > 0 ? (
            <section className="detail-section">
              <h2 className="detail-section__title">Расход топлива</h2>
              <ul className="spec-list">
                {item.fuelConsumption.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </section>
          ) : null}

          {item.weaponStats ? (
            <section className="detail-section">
              <h2 className="detail-section__title">Характеристики</h2>
              <p style={{ margin: 0, fontSize: 14, whiteSpace: 'pre-line' }}>
                {item.weaponStats}
              </p>
            </section>
          ) : null}

          {item.ammoRef ? (
            <section className="detail-section">
              <h2 className="detail-section__title">Совместимые патроны</h2>
              <button
                type="button"
                className="linked-card"
                onClick={() => {
                  if (linkedAmmo) onNavigateItem(linkedAmmo);
                }}
                disabled={!linkedAmmo}
              >
                {item.ammoRef.image ? (
                  <img className="linked-card__img" src={item.ammoRef.image} alt="" />
                ) : null}
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{item.ammoRef.name}</div>
                  {linkedAmmo?.priceRaw ? (
                    <div style={{ fontSize: 12, color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}>
                      {linkedAmmo.priceRaw} · {linkedAmmo.weaponStats ?? ''}
                    </div>
                  ) : null}
                </div>
                {linkedAmmo ? <ChevronRightIcon size={18} /> : null}
              </button>
            </section>
          ) : null}

          {compatibleWeapons.length > 0 ? (
            <section className="detail-section">
              <h2 className="detail-section__title">Подходит для оружия</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {compatibleWeapons.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    className="linked-card"
                    onClick={() => onNavigateItem(w)}
                  >
                    {w.thumbnail || w.images[0] ? (
                      <img className="linked-card__img" src={w.thumbnail ?? w.images[0]} alt="" />
                    ) : null}
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{w.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}>
                        {w.priceRaw ?? formatRubles(w.priceRub)}
                      </div>
                    </div>
                    <ChevronRightIcon size={18} />
                  </button>
                ))}
              </div>
            </section>
          ) : null}

          {item.tuning.length > 0 ? (
            <section className="detail-section">
              <h2 className="detail-section__title">Тюнинг</h2>
              <ul className="spec-list">
                {item.tuning.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </section>
          ) : null}

          {item.kits.length > 0 || item.kitPhotos.length > 0 ? (
            <section className="detail-section">
              <h2 className="detail-section__title">Комплекты и обвесы</h2>
              {item.kits.length > 0 ? (
                <ul className="spec-list">
                  {item.kits.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              ) : null}
              {item.kitPhotos.length > 0 ? (
                <div className="media-grid">
                  {item.kitPhotos.map((src, idx) => (
                    <button
                      key={src}
                      type="button"
                      className="media-tile"
                      onClick={() => setLightboxSrc(src)}
                      aria-label={`Увеличить фото комплекта ${idx + 1}`}
                    >
                      <img src={src} alt={`Комплект ${idx + 1}`} loading="lazy" />
                    </button>
                  ))}
                </div>
              ) : null}
            </section>
          ) : null}

          {item.vinyls.length > 0 ? (
            <section className="detail-section">
              <h2 className="detail-section__title">
                Оригинальные винилы ({item.vinyls.length})
              </h2>
              <div className="media-grid">
                {item.vinyls.map((vinyl, idx) => (
                  <button
                    key={`${vinyl.image}-${idx}`}
                    type="button"
                    className="media-tile"
                    onClick={() => setLightboxSrc(vinyl.image)}
                  >
                    <img src={vinyl.image} alt={vinyl.name} loading="lazy" />
                    <div className="media-tile__caption">
                      <span className="media-tile__name">{vinyl.name}</span>
                      {vinyl.source ? (
                        <span className="media-tile__source">{vinyl.source}</span>
                      ) : null}
                    </div>
                  </button>
                ))}
              </div>
            </section>
          ) : null}

          {item.gearon ? (
            <section className="detail-section">
              <h2 className="detail-section__title">GearOn</h2>
              <div className="kv-grid">
                {item.gearon.cases ? (
                  <>
                    <div className="kv-box">
                      <div className="kv-box__label">Кейс (игровая валюта)</div>
                      <div className="kv-box__value">
                        {Number.isFinite(Number(item.gearon.cases.money))
                          ? formatRubles(Number(item.gearon.cases.money) * 1000)
                          : `${item.gearon.cases.money} 000 ₽`}
                      </div>
                    </div>
                    <div className="kv-box">
                      <div className="kv-box__label">Кейс (кристаллы)</div>
                      <div className="kv-box__value">{item.gearon.cases.diamonds} крист.</div>
                    </div>
                    <div className="kv-box">
                      <div className="kv-box__label">Кейс (донат)</div>
                      <div className="kv-box__value">{item.gearon.cases.donate} донат</div>
                    </div>
                  </>
                ) : null}
                {item.gearon.craftPerPart !== null ? (
                  <div className="kv-box">
                    <div className="kv-box__label">Крафт детали</div>
                    <div className="kv-box__value">по {item.gearon.craftPerPart} шт.</div>
                  </div>
                ) : null}
              </div>
              {item.gearon.craftPerPart !== null ? (
                <div style={{ marginTop: 12 }}>
                  <GearonCraftSection craftPerPart={item.gearon.craftPerPart} />
                </div>
              ) : null}
            </section>
          ) : null}

          {item.description.length > 0 ? (
            <section className="detail-section">
              <h2 className="detail-section__title">Дополнительно</h2>
              <ul className="spec-list">
                {item.description.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
        </div>
      </div>

      {lightboxSrc ? (
        <ImageLightbox
          src={lightboxSrc}
          alt={item.name}
          onClose={() => setLightboxSrc(null)}
        />
      ) : null}
    </div>
  );
}
