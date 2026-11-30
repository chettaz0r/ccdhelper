import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useAnimatedClose } from '../lib/useAnimatedClose';
import type { CatalogItem } from '../types/catalog';
import { CloseIcon } from './Icons';

type CatalogEntry = {
  id: string;
  label: string;
  icon: string;
  dealership: string;
  onlyLimited?: boolean;
};

const CATALOG_ENTRIES: CatalogEntry[] = [
  { id: 'all', label: 'Все автомобили', icon: '/media/car_salon/all_c.png', dealership: 'Все' },
  { id: 'bmw', label: 'Автосалон BMW', icon: '/media/car_salon/bmw_c.png', dealership: 'BMW' },
  { id: 'mercedes', label: 'Автосалон Mercedes', icon: '/media/car_salon/mercedes_c.png', dealership: 'Mercedes-Benz' },
  { id: 'toyota', label: 'Автосалон Toyota', icon: '/media/car_salon/toyota_c.png', dealership: 'Toyota' },
  { id: 'usa', label: 'Американские автомобили', icon: '/media/car_salon/usa_c.png', dealership: 'Американские автомобили' },
  { id: 'russia', label: 'Отечественные автомобили', icon: '/media/car_salon/russia_c.png', dealership: 'Отечественные автомобили' },
  { id: 'japan', label: 'Японские автомобили', icon: '/media/car_salon/japan_c.png', dealership: 'Японские автомобили' },
  { id: 'europe', label: 'Европейские автомобили', icon: '/media/car_salon/europe_c.png', dealership: 'Европейские авто' },
  { id: 'elite', label: 'Автосалон элитных авто', icon: '/media/car_salon/elite_c.png', dealership: 'Элитные авто' },
  { id: 'commerce', label: 'Коммерческий транспорт', icon: '/media/car_salon/commerce_c.png', dealership: 'Коммерческий транспорт' },
  { id: 'limited', label: 'Ограниченная серия', icon: '/media/car_salon/limited_c.png', dealership: 'Все', onlyLimited: true },
];

type CatalogModalProps = {
  items: CatalogItem[];
  activeDealership: string;
  onlyLimited: boolean;
  onSelect: (dealership: string, limited: boolean) => void;
  onClose: () => void;
};

export function CatalogModal({
  items,
  activeDealership,
  onlyLimited,
  onSelect,
  onClose,
}: CatalogModalProps) {
  const { isClosing, requestClose } = useAnimatedClose(onClose, 190);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') requestClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [requestClose]);

  const cars = items.filter((i) => i.category === 'car');

  const countFor = (entry: CatalogEntry): number => {
    if (entry.onlyLimited) return cars.filter((c) => c.isLimited).length;
    if (entry.dealership === 'Все') return cars.length;
    return cars.filter((c) => c.dealership === entry.dealership).length;
  };

  const isSelected = (entry: CatalogEntry): boolean => {
    if (entry.onlyLimited) return onlyLimited;
    return !onlyLimited && activeDealership === entry.dealership;
  };

  return createPortal(
    <div
      className={isClosing ? 'sheet-backdrop sheet-backdrop--closing' : 'sheet-backdrop'}
      role="dialog"
      aria-modal="true"
      aria-labelledby="catalog-modal-title"
      onClick={requestClose}
    >
      <div
        className={isClosing ? 'sheet-panel sheet-panel--closing' : 'sheet-panel'}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-header">
          <h2 id="catalog-modal-title" className="sheet-title">
            Каталог автосалонов
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={requestClose}
            aria-label="Закрыть каталог"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="salon-grid">
          {CATALOG_ENTRIES.map((entry) => (
            <button
              key={entry.id}
              type="button"
              className={
                entry.id === 'all'
                  ? 'salon-card salon-card--full'
                  : 'salon-card'
              }
              aria-pressed={isSelected(entry)}
              onClick={() => {
                onSelect(entry.dealership, Boolean(entry.onlyLimited));
                requestClose();
              }}
            >
              <img className="salon-card__icon" src={entry.icon} alt="" />
              <span className="salon-card__label">{entry.label}</span>
              <span className="salon-card__count">{countFor(entry)}</span>
            </button>
          ))}
        </div>
      </div>
    </div>,
    document.body
  );
}
