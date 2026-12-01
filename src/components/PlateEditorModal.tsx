import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  isValidRussianPlate,
  KZ_REGIONS,
  RUSSIAN_REGIONS,
  sanitizeRussianPlateInput,
} from '../lib/plateRules';
import { useAnimatedClose } from '../lib/useAnimatedClose';
import type { CatalogItem } from '../types/catalog';
import { PLATE_META, type PlateEntry, type PlateType } from '../types/garage';
import { CloseIcon } from './Icons';
import { LicensePlate } from './LicensePlate';

type PlateEditorModalProps = {
  initialPlate?: PlateEntry | null;
  defaultAssignedItemId?: string | null;
  vehicles: CatalogItem[];
  onSave: (plate: PlateEntry) => void;
  onDelete?: (id: string) => void;
  onClose: () => void;
};

const PLATE_TYPES: PlateType[] = [
  'RUSSIA',
  'RUSSIANFLAG',
  'RUSSIANOFLAG',
  'BY',
  'KZ',
  'NAME',
  'NAMEBLACK',
];

export function PlateEditorModal({
  initialPlate,
  defaultAssignedItemId = null,
  vehicles,
  onSave,
  onDelete,
  onClose,
}: PlateEditorModalProps) {
  const [type, setType] = useState<PlateType>(initialPlate?.type ?? 'RUSSIA');
  const [text, setText] = useState(initialPlate?.text ?? '');
  const [region, setRegion] = useState(initialPlate?.region ?? '777');
  const [assignedItemId, setAssignedItemId] = useState<string>(
    initialPlate?.assignedItemId ?? defaultAssignedItemId ?? ''
  );
  const [note, setNote] = useState(initialPlate?.note ?? '');
  const [error, setError] = useState('');

  const { isClosing, requestClose } = useAnimatedClose(onClose, 190);
  const meta = PLATE_META[type];
  const isRussianType =
    type === 'RUSSIA' || type === 'RUSSIANOFLAG' || type === 'RUSSIANFLAG';
  const regionOptions = type === 'KZ' ? KZ_REGIONS : RUSSIAN_REGIONS;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') requestClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [requestClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const rawText = (text.trim() || meta.placeholder).toUpperCase();
    const cleanedText = isRussianType ? sanitizeRussianPlateInput(rawText) : rawText;

    if (isRussianType && !isValidRussianPlate(cleanedText)) {
      setError('Введите номер в формате Б000ББ (например, А777АА)');
      return;
    }

    const cleanedRegion = meta.hasRegion
      ? (region.trim() || meta.regionPlaceholder).toUpperCase()
      : '';

    onSave({
      id: initialPlate?.id ?? `plate-${Date.now()}`,
      type,
      text: cleanedText,
      region: cleanedRegion,
      assignedItemId: assignedItemId || null,
      note: note.trim(),
    });
    requestClose();
  };

  return createPortal(
    <div
      className={isClosing ? 'sheet-backdrop sheet-backdrop--closing' : 'sheet-backdrop'}
      role="dialog"
      aria-modal="true"
      aria-labelledby="plate-modal-title"
      onClick={requestClose}
    >
      <div
        className={isClosing ? 'sheet-panel sheet-panel--closing' : 'sheet-panel'}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-header">
          <h2 id="plate-modal-title" className="sheet-title">
            {initialPlate ? 'Редактировать номер' : 'Новый номер'}
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={requestClose}
            aria-label="Закрыть редактор номера"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="about-sections">
          <div className="plate-preview-box">
            <LicensePlate
              type={type}
              text={text}
              region={region}
              className="license-plate--large"
            />
          </div>

          <section className="detail-section">
            <h3 className="detail-section__title">Тип номера</h3>
            <div className="filter-pills">
              {PLATE_TYPES.map((pt) => (
                <button
                  key={pt}
                  type="button"
                  className="chip-btn"
                  aria-pressed={type === pt}
                  onClick={() => {
                    setType(pt);
                    setError('');
                    const nextIsRussian =
                      pt === 'RUSSIA' || pt === 'RUSSIANOFLAG' || pt === 'RUSSIANFLAG';
                    if (nextIsRussian && text) {
                      setText(sanitizeRussianPlateInput(text));
                    }
                    if (pt === 'KZ') {
                      if (!KZ_REGIONS.some((r) => r.code === region)) {
                        setRegion('01');
                      }
                    } else if (pt === 'RUSSIA' || pt === 'RUSSIANOFLAG') {
                      if (!RUSSIAN_REGIONS.some((r) => r.code === region)) {
                        setRegion('777');
                      }
                    }
                  }}
                >
                  {PLATE_META[pt].label}
                </button>
              ))}
            </div>
          </section>

          <section className="detail-section">
            <h3 className="detail-section__title">Символы и привязка</h3>
            <div className="plate-form-grid">
              <div>
                <label htmlFor="plate-text-input" className="field-label">
                  Номер
                </label>
                <input
                  id="plate-text-input"
                  type="text"
                  className="plate-input"
                  maxLength={isRussianType ? 6 : 14}
                  placeholder={meta.placeholder}
                  value={text}
                  onChange={(e) => {
                    setError('');
                    const nextVal = isRussianType
                      ? sanitizeRussianPlateInput(e.target.value)
                      : e.target.value.toUpperCase();
                    setText(nextVal);
                  }}
                />
              </div>

              {meta.hasRegion ? (
                <div>
                  <label htmlFor="plate-region-input" className="field-label">
                    Регион
                  </label>
                  <select
                    id="plate-region-input"
                    className="plate-select"
                    value={regionOptions.some((r) => r.code === region) ? region : meta.regionPlaceholder}
                    onChange={(e) => setRegion(e.target.value)}
                  >
                    {regionOptions.map((r) => (
                      <option key={r.code} value={r.code}>
                        {r.code} — {r.name}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}
            </div>
            {isRussianType ? (
              <p className="detail-card__note" style={{ marginTop: 6 }}>
                Формат: Б000ББ · допустимые буквы: У, К, Е, Н, Х, В, А, Р, О, С, М, Т
              </p>
            ) : null}
            {error ? (
              <p style={{ color: '#ff6b6b', fontSize: '0.82rem', marginTop: 6 }}>{error}</p>
            ) : null}

            <div style={{ marginTop: 10 }}>
              <label htmlFor="plate-car-select" className="field-label">
                Поставить на транспорт
              </label>
              <select
                id="plate-car-select"
                className="plate-select"
                value={assignedItemId}
                onChange={(e) => setAssignedItemId(e.target.value)}
              >
                <option value="">Без машины (в коллекции)</option>
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ marginTop: 10 }}>
              <label htmlFor="plate-note-input" className="field-label">
                Заметка (необязательно)
              </label>
              <input
                id="plate-note-input"
                type="text"
                className="plate-input"
                maxLength={60}
                placeholder="Например: куплен за 10 млн"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
          </section>

          <div style={{ display: 'flex', gap: 8 }}>
            {initialPlate && onDelete ? (
              <button
                type="button"
                className="icon-btn"
                style={{ borderColor: 'var(--bad)', color: '#ff6b6b', padding: '0 14px' }}
                onClick={() => {
                  onDelete(initialPlate.id);
                  requestClose();
                }}
              >
                Удалить
              </button>
            ) : null}
            <button type="submit" className="btn-primary" style={{ flex: 1 }}>
              Сохранить номер
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
