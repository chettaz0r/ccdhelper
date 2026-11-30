import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useAnimatedClose } from '../lib/useAnimatedClose';
import { CloseIcon } from './Icons';

export type CarFilterState = {
  maxPriceRub: number | null;
  minSpeed: number | null;
  taxiClass: string;
  onlyWithKits: boolean;
  onlyWithVinyls: boolean;
};

export const DEFAULT_CAR_FILTERS: CarFilterState = {
  maxPriceRub: null,
  minSpeed: null,
  taxiClass: 'Все',
  onlyWithKits: false,
  onlyWithVinyls: false,
};

const BUDGET_PRESETS = [
  { label: 'Любой', value: null },
  { label: 'До 1 млн', value: 1_000_000 },
  { label: 'До 5 млн', value: 5_000_000 },
  { label: 'До 15 млн', value: 15_000_000 },
  { label: 'До 50 млн', value: 50_000_000 },
];

const SPEED_PRESETS = [
  { label: 'Любая', value: null },
  { label: 'От 300', value: 300 },
  { label: 'От 400', value: 400 },
  { label: 'От 450', value: 450 },
  { label: 'От 500', value: 500 },
];

const TAXI_OPTIONS = [
  { label: 'Любой', value: 'Все' },
  { label: 'Эконом', value: 'Эконом' },
  { label: 'Комфорт (400+)', value: 'Комфорт' },
  { label: 'Бизнес (1100+)', value: 'Бизнес' },
  { label: 'Люкс (1700+)', value: 'Люкс' },
];

type FiltersModalProps = {
  filters: CarFilterState;
  matchCount: number;
  onChange: (next: CarFilterState) => void;
  onReset: () => void;
  onClose: () => void;
};

export function FiltersModal({
  filters,
  matchCount,
  onChange,
  onReset,
  onClose,
}: FiltersModalProps) {
  const { isClosing, requestClose } = useAnimatedClose(onClose, 190);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') requestClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [requestClose]);

  return createPortal(
    <div
      className={isClosing ? 'sheet-backdrop sheet-backdrop--closing' : 'sheet-backdrop'}
      role="dialog"
      aria-modal="true"
      aria-labelledby="filters-modal-title"
      onClick={requestClose}
    >
      <div
        className={isClosing ? 'sheet-panel sheet-panel--closing' : 'sheet-panel'}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-header">
          <h2 id="filters-modal-title" className="sheet-title">
            Расширенные фильтры
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={requestClose}
            aria-label="Закрыть фильтры"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="about-sections">
          <section className="detail-section">
            <h3 className="detail-section__title">Бюджет (₽)</h3>
            <div className="filter-pills">
              {BUDGET_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  className="chip-btn"
                  aria-pressed={filters.maxPriceRub === preset.value}
                  onClick={() => onChange({ ...filters, maxPriceRub: preset.value })}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </section>

          <section className="detail-section">
            <h3 className="detail-section__title">Макс. скорость (км/ч)</h3>
            <div className="filter-pills">
              {SPEED_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  className="chip-btn"
                  aria-pressed={filters.minSpeed === preset.value}
                  onClick={() => onChange({ ...filters, minSpeed: preset.value })}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </section>

          <section className="detail-section">
            <h3 className="detail-section__title">Подбор под CCDTaxi</h3>
            <div className="filter-pills">
              {TAXI_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className="chip-btn"
                  aria-pressed={filters.taxiClass === opt.value}
                  onClick={() => onChange({ ...filters, taxiClass: opt.value })}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </section>

          <section className="detail-section">
            <h3 className="detail-section__title">Тюнинг и кастомизация</h3>
            <div className="filter-pills">
              <button
                type="button"
                className="chip-btn"
                aria-pressed={filters.onlyWithKits}
                onClick={() => onChange({ ...filters, onlyWithKits: !filters.onlyWithKits })}
              >
                Есть комплекты
              </button>
              <button
                type="button"
                className="chip-btn"
                aria-pressed={filters.onlyWithVinyls}
                onClick={() => onChange({ ...filters, onlyWithVinyls: !filters.onlyWithVinyls })}
              >
                Есть винилы
              </button>
            </div>
          </section>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="icon-btn"
              style={{ flex: 1, height: 44 }}
              onClick={onReset}
            >
              Сбросить
            </button>
            <button
              type="button"
              className="btn-primary"
              style={{ flex: 2 }}
              onClick={requestClose}
            >
              Показать ({matchCount})
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
