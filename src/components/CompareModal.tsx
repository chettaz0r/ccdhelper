import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { extractMaxSpeed, formatRubles } from '../lib/format';
import { useAnimatedClose } from '../lib/useAnimatedClose';
import type { CatalogItem } from '../types/catalog';
import { CloseIcon } from './Icons';

type CompareModalProps = {
  items: CatalogItem[];
  onRemove: (id: string) => void;
  onSelect: (item: CatalogItem) => void;
  onClear: () => void;
  onClose: () => void;
};

export function CompareModal({
  items,
  onRemove,
  onSelect,
  onClear,
  onClose,
}: CompareModalProps) {
  const { isClosing, requestClose } = useAnimatedClose(onClose, 190);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') requestClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [requestClose]);

  const prices = items.map((i) => i.priceRub).filter((p): p is number => p !== null);
  const minPrice = prices.length > 1 ? Math.min(...prices) : null;

  const speeds = items.map((i) => extractMaxSpeed(i)).filter((s) => s > 0);
  const maxSpeed = speeds.length > 1 ? Math.max(...speeds) : null;

  return createPortal(
    <div
      className={isClosing ? 'sheet-backdrop sheet-backdrop--closing' : 'sheet-backdrop'}
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      onClick={requestClose}
    >
      <div
        className={isClosing ? 'sheet-panel sheet-panel--wide sheet-panel--closing' : 'sheet-panel sheet-panel--wide'}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-header">
          <h2 id="compare-modal-title" className="sheet-title">
            Сравнение ({items.length})
          </h2>
          <div style={{ display: 'flex', gap: 6 }}>
            <button type="button" className="icon-btn" onClick={onClear}>
              Очистить
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={requestClose}
              aria-label="Закрыть сравнение"
            >
              <CloseIcon size={18} />
            </button>
          </div>
        </div>

        <div className="compare-scroll">
          <table className="compare-table">
            <thead>
              <tr>
                <th>Параметр</th>
                {items.map((item) => (
                  <th key={item.id}>
                    <div className="compare-head-cell">
                      <button
                        type="button"
                        className="compare-car-link"
                        onClick={() => {
                          onClose();
                          onSelect(item);
                        }}
                      >
                        {item.thumbnail || item.images[0] ? (
                          <img
                            src={item.thumbnail ?? item.images[0]}
                            alt=""
                            className="compare-car-thumb"
                          />
                        ) : null}
                        <span>{item.name}</span>
                      </button>
                      <button
                        type="button"
                        className="compare-remove-btn"
                        aria-label={`Убрать ${item.name}`}
                        onClick={() => onRemove(item.id)}
                      >
                        <CloseIcon size={14} />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Салон</td>
                {items.map((i) => (
                  <td key={i.id}>{i.dealership ?? i.shop ?? '—'}</td>
                ))}
              </tr>
              <tr>
                <td>Цена</td>
                {items.map((i) => {
                  const isBest = minPrice !== null && i.priceRub === minPrice;
                  return (
                    <td key={i.id} className={isBest ? 'compare-best' : undefined}>
                      {i.priceRaw ?? formatRubles(i.priceRub)}
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td>Утилизация</td>
                {items.map((i) => (
                  <td key={i.id}>{formatRubles(i.recyclingRub)}</td>
                ))}
              </tr>
              <tr>
                <td>Макс. скорость</td>
                {items.map((i) => {
                  const spd = extractMaxSpeed(i);
                  const isBest = maxSpeed !== null && spd === maxSpeed;
                  return (
                    <td key={i.id} className={isBest ? 'compare-best' : undefined}>
                      {spd > 0 ? `${spd} км/ч` : '—'}
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td>Сток / ФК</td>
                {items.map((i) => (
                  <td key={i.id}>
                    {i.speedTable.length > 0
                      ? i.speedTable.map((s) => `${s.label}: ${s.value}`).join('\n')
                      : i.speedNote ?? '—'}
                  </td>
                ))}
              </tr>
              <tr>
                <td>Расход</td>
                {items.map((i) => (
                  <td key={i.id}>
                    {i.fuelConsumption.length > 0 ? i.fuelConsumption.join('\n') : '—'}
                  </td>
                ))}
              </tr>
              <tr>
                <td>CCDTaxi</td>
                {items.map((i) => (
                  <td key={i.id}>{i.taxiClass ?? '—'}</td>
                ))}
              </tr>
              <tr>
                <td>Комплекты / Винилы</td>
                {items.map((i) => (
                  <td key={i.id}>
                    {i.kits.length} компл. / {i.vinyls.length} вин.
                  </td>
                ))}
              </tr>
              <tr>
                <td>GearOn крафт</td>
                {items.map((i) => (
                  <td key={i.id}>
                    {i.gearon?.craftPerPart ? `по ${i.gearon.craftPerPart} шт.` : '—'}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>,
    document.body
  );
}
