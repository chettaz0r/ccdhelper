import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { CCD_MTA_UPDATES, type CcdMtaUpdateEntry } from '../data/ccdMtaUpdates';
import { matchesCatalogSearch } from '../lib/searchAliases';
import { useAnimatedClose } from '../lib/useAnimatedClose';
import { ChevronRightIcon, CloseIcon, SearchIcon } from './Icons';

type UpdateHistoryModalProps = {
  onClose: () => void;
};

type MajorFilter = 'all' | '4.x' | '3.x' | '2.x';

export function UpdateHistoryModal({ onClose }: UpdateHistoryModalProps) {
  const [query, setQuery] = useState('');
  const [majorFilter, setMajorFilter] = useState<MajorFilter>('all');
  const [oldestFirst, setOldestFirst] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    '4.8': true,
  });
  const { isClosing, requestClose } = useAnimatedClose(onClose, 190);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') requestClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [requestClose]);

  const filteredUpdates = useMemo(() => {
    const q = query.trim();
    const list = CCD_MTA_UPDATES.filter((entry) => {
      if (majorFilter !== 'all' && entry.major !== majorFilter) return false;
      if (!q) return true;
      const haystack = [
        entry.version,
        entry.title,
        entry.tagline ?? '',
        entry.note ?? '',
        ...entry.sections.flatMap((s) => [s.title, ...s.items]),
      ].join(' ');
      return matchesCatalogSearch(haystack, q);
    });
    return oldestFirst ? [...list].reverse() : list;
  }, [query, majorFilter, oldestFirst]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const isSearching = query.trim().length > 0;

  return createPortal(
    <div
      className={isClosing ? 'sheet-backdrop sheet-backdrop--closing' : 'sheet-backdrop'}
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-modal-title"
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
          <h2 id="history-modal-title" className="sheet-title">
            История обновлений CCD MTA
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={requestClose}
            aria-label="Закрыть историю обновлений"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="about-sections">
          <div className="search-row">
            <div className="search-field">
              <span className="search-field__icon">
                <SearchIcon size={16} />
              </span>
              <input
                type="search"
                className="search-input"
                placeholder="Поиск: версия, авто, механика..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Поиск по истории обновлений"
              />
              {query ? (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => setQuery('')}
                  aria-label="Очистить поиск"
                >
                  <CloseIcon size={14} />
                </button>
              ) : null}
            </div>
            <button
              type="button"
              className="chip-btn"
              onClick={() => setOldestFirst((v) => !v)}
              style={{ height: 44 }}
            >
              {oldestFirst ? 'Сначала старые' : 'Сначала новые'}
            </button>
          </div>

          <div className="filter-pills" role="group" aria-label="Фильтр по ветке версий">
            {(
              [
                { id: 'all', label: `Все (${CCD_MTA_UPDATES.length})` },
                { id: '4.x', label: 'Версии 4.x' },
                { id: '3.x', label: 'Версии 3.x' },
                { id: '2.x', label: 'Версии 2.x' },
              ] as { id: MajorFilter; label: string }[]
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                className="chip-btn"
                aria-pressed={majorFilter === f.id}
                onClick={() => setMajorFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filteredUpdates.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state__title">Ничего не найдено</p>
              <p className="empty-state__desc">
                Попробуйте другой запрос или сбросьте фильтр ветки версий.
              </p>
            </div>
          ) : (
            <div className="history-list">
              {filteredUpdates.map((entry: CcdMtaUpdateEntry) => {
                const isOpen = isSearching || Boolean(expandedIds[entry.id]);
                return (
                  <article key={entry.id} className="history-card">
                    <button
                      type="button"
                      className="history-card__head"
                      aria-expanded={isOpen}
                      onClick={() => toggleExpand(entry.id)}
                    >
                      <div className="history-card__head-text">
                        <span className="history-card__ver">{entry.version}</span>
                        <span className="history-card__title">{entry.title}</span>
                      </div>
                      <span
                        className={
                          isOpen
                            ? 'history-card__chev history-card__chev--open'
                            : 'history-card__chev'
                        }
                      >
                        <ChevronRightIcon size={16} />
                      </span>
                    </button>

                    {isOpen ? (
                      <div className="history-card__body">
                        {entry.tagline ? (
                          <p className="history-card__tagline">{entry.tagline}</p>
                        ) : null}

                        {entry.note ? (
                          <p className="history-card__note">{entry.note}</p>
                        ) : null}

                        {entry.sections.map((sec) => (
                          <div key={sec.title} className="history-section">
                            <h3 className="history-section__title">{sec.title}</h3>
                            <ul className="spec-list">
                              {sec.items.map((line, i) => (
                                <li key={i}>{line}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
