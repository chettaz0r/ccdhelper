import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { GEARON_PARTS, type GearonPartId } from '../lib/gearonCraft';
import { useAnimatedClose } from '../lib/useAnimatedClose';
import type { CatalogItem } from '../types/catalog';
import { GearonCraftSection } from './GearonCraftSection';
import { CloseIcon } from './Icons';

type GearonCraftModalProps = {
  vehicles: CatalogItem[];
  onClose: () => void;
};

const ALL_PART_IDS: GearonPartId[] = GEARON_PARTS.map((p) => p.id);

export function GearonCraftModal({ vehicles, onClose }: GearonCraftModalProps) {
  const gearonVehicles = useMemo(
    () =>
      vehicles
        .filter((v) => v.gearon && v.gearon.craftPerPart !== null)
        .sort((a, b) => a.name.localeCompare(b.name, 'ru')),
    [vehicles]
  );

  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(
    () => gearonVehicles[0]?.id ?? ''
  );
  const [selectedParts, setSelectedParts] = useState<GearonPartId[]>(ALL_PART_IDS);
  const { isClosing, requestClose } = useAnimatedClose(onClose, 190);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') requestClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [requestClose]);

  const currentVehicle = useMemo(
    () => gearonVehicles.find((v) => v.id === selectedVehicleId) ?? null,
    [gearonVehicles, selectedVehicleId]
  );

  const craftPerPart = currentVehicle?.gearon?.craftPerPart ?? null;

  const togglePart = (id: GearonPartId) => {
    setSelectedParts((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return createPortal(
    <div
      className={isClosing ? 'sheet-backdrop sheet-backdrop--closing' : 'sheet-backdrop'}
      role="dialog"
      aria-modal="true"
      aria-labelledby="gearon-modal-title"
      onClick={requestClose}
    >
      <div
        className={
          isClosing
            ? 'sheet-panel sheet-panel--wide sheet-panel--closing'
            : 'sheet-panel sheet-panel--wide'
        }
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-header">
          <h2 id="gearon-modal-title" className="sheet-title">
            Крафт деталей GearOn
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={requestClose}
            aria-label="Закрыть крафт GearOn"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="about-sections">
          <section className="detail-section">
            <label htmlFor="gearon-car-select" className="field-label">
              Выберите автомобиль (для расчёта количества)
            </label>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <select
                id="gearon-car-select"
                className="plate-select"
                style={{ flex: 1, minWidth: 200 }}
                value={selectedVehicleId}
                onChange={(e) => setSelectedVehicleId(e.target.value)}
              >
                <option value="">Без привязки к авто (только схема)</option>
                {gearonVehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} — по {v.gearon?.craftPerPart} шт.
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="chip-btn"
                onClick={() =>
                  setSelectedParts(
                    selectedParts.length === ALL_PART_IDS.length ? [] : ALL_PART_IDS
                  )
                }
              >
                {selectedParts.length === ALL_PART_IDS.length ? 'Снять все' : 'Выбрать все 7'}
              </button>
            </div>
            <p className="detail-card__note" style={{ marginTop: 6 }}>
              Нажмите на нужные детали, чтобы посчитать суммарные материалы.
            </p>
          </section>

          <section className="detail-section">
            <GearonCraftSection
              craftPerPart={craftPerPart}
              selectedParts={selectedParts}
              onTogglePart={togglePart}
            />
          </section>
        </div>
      </div>
    </div>,
    document.body
  );
}
