import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import rawDrag from '../data/drag.json';
import { useAnimatedClose } from '../lib/useAnimatedClose';
import type { CatalogItem } from '../types/catalog';
import { CloseIcon, SearchIcon } from './Icons';

type DragPilotRow = {
  rank: number;
  nickname: string;
  car: string;
  time: string;
  server: string;
};

type DragCarRow = {
  rank: number;
  car: string;
  time: string; // nickname on drag_avtomobili
  extra: string | null; // actual drag time
};

const DRAG_DATA = rawDrag as { pilots: DragPilotRow[]; cars: DragCarRow[] };

type DragModalProps = {
  catalogItems: CatalogItem[];
  onSelectCar: (item: CatalogItem) => void;
  onClose: () => void;
};

export function DragModal({ catalogItems, onSelectCar, onClose }: DragModalProps) {
  const [subTab, setSubTab] = useState<'cars' | 'pilots'>('cars');
  const [query, setQuery] = useState('');
  const [serverFilter, setServerFilter] = useState('Все');
  const { isClosing, requestClose } = useAnimatedClose(onClose, 190);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') requestClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [requestClose]);

  const filteredCars = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DRAG_DATA.cars.filter((row) => {
      if (!q) return true;
      return row.car.toLowerCase().includes(q) || row.time.toLowerCase().includes(q);
    });
  }, [query]);

  const filteredPilots = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DRAG_DATA.pilots.filter((row) => {
      if (serverFilter !== 'Все' && row.server !== serverFilter) return false;
      if (!q) return true;
      return row.nickname.toLowerCase().includes(q) || row.car.toLowerCase().includes(q);
    });
  }, [query, serverFilter]);

  const findCarInCatalog = (carName: string): CatalogItem | undefined => {
    const low = carName.trim().toLowerCase();
    return catalogItems.find((i) => i.category === 'car' && i.name.toLowerCase() === low);
  };

  return createPortal(
    <div
      className={isClosing ? 'sheet-backdrop sheet-backdrop--closing' : 'sheet-backdrop'}
      role="dialog"
      aria-modal="true"
      aria-labelledby="drag-modal-title"
      onClick={requestClose}
    >
      <div
        className={isClosing ? 'sheet-panel sheet-panel--closing' : 'sheet-panel'}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-header">
          <h2 id="drag-modal-title" className="sheet-title">
            Таблица Драг СФ
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={requestClose}
            aria-label="Закрыть таблицу Драг СФ"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="controls-bar" style={{ marginTop: 0, marginBottom: 12 }}>
          <div className="filter-pills">
            <button
              type="button"
              className="chip-btn"
              aria-pressed={subTab === 'cars'}
              onClick={() => setSubTab('cars')}
            >
              ТОП авто ({DRAG_DATA.cars.length})
            </button>
            <button
              type="button"
              className="chip-btn"
              aria-pressed={subTab === 'pilots'}
              onClick={() => setSubTab('pilots')}
            >
              ТОП игроков ({DRAG_DATA.pilots.length})
            </button>
          </div>

          <div className="search-field">
            <span className="search-field__icon">
              <SearchIcon size={18} />
            </span>
            <input
              type="search"
              className="search-input"
              placeholder={subTab === 'cars' ? 'Поиск авто или пилота...' : 'Поиск ника или авто...'}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          {subTab === 'pilots' ? (
            <div className="chips-scroll">
              {['Все', '№1', '№2', '№3', '№4', '№5', '№6'].map((srv) => (
                <button
                  key={srv}
                  type="button"
                  className="chip-btn"
                  aria-pressed={serverFilter === srv}
                  onClick={() => setServerFilter(srv)}
                >
                  {srv === 'Все' ? 'Все серверы' : `Сервер ${srv}`}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="drag-table-wrap">
          <table className="speed-table">
            <thead>
              <tr>
                <th>#</th>
                <th>{subTab === 'cars' ? 'Автомобиль / Рекорд' : 'Пилот / Авто'}</th>
                <th style={{ textAlign: 'right' }}>Время</th>
              </tr>
            </thead>
            <tbody>
              {subTab === 'cars'
                ? filteredCars.map((row) => {
                    const matched = findCarInCatalog(row.car);
                    return (
                      <tr key={`${row.rank}-${row.car}`}>
                        <td style={{ color: 'var(--ink-muted)' }}>{row.rank}</td>
                        <td style={{ fontFamily: 'var(--font-sans)' }}>
                          {matched ? (
                            <button
                              type="button"
                              className="drag-car-btn"
                              onClick={() => {
                                onClose();
                                onSelectCar(matched);
                              }}
                            >
                              {row.car}
                            </button>
                          ) : (
                            <span style={{ fontWeight: 500 }}>{row.car}</span>
                          )}
                          <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                            {row.time}
                          </div>
                        </td>
                        <td style={{ textAlign: 'right', color: 'var(--good)', fontWeight: 600 }}>
                          {row.extra ?? '—'} с
                        </td>
                      </tr>
                    );
                  })
                : filteredPilots.map((row) => {
                    const matched = findCarInCatalog(row.car);
                    return (
                      <tr key={`${row.rank}-${row.nickname}`}>
                        <td style={{ color: 'var(--ink-muted)' }}>{row.rank}</td>
                        <td style={{ fontFamily: 'var(--font-sans)' }}>
                          <div style={{ fontWeight: 500 }}>
                            {row.nickname}{' '}
                            <span style={{ fontSize: 11, color: 'var(--ink-subtle)' }}>
                              {row.server}
                            </span>
                          </div>
                          {matched ? (
                            <button
                              type="button"
                              className="drag-car-btn drag-car-btn--sub"
                              onClick={() => {
                                onClose();
                                onSelectCar(matched);
                              }}
                            >
                              {row.car}
                            </button>
                          ) : (
                            <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{row.car}</div>
                          )}
                        </td>
                        <td style={{ textAlign: 'right', color: 'var(--good)', fontWeight: 600 }}>
                          {row.time} с
                        </td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>
      </div>
    </div>,
    document.body
  );
}
