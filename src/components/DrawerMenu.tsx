import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { THEME_OPTIONS, type ThemeMode } from '../lib/theme';
import { useAnimatedClose } from '../lib/useAnimatedClose';
import {
  ChevronRightIcon,
  CloseIcon,
  GridIcon,
  HistoryIcon,
  InfoIcon,
  PlateIcon,
  SlidersIcon,
  TrophyIcon,
  WrenchIcon,
} from './Icons';
import type { ServerMode } from './ServerModal';

type DrawerMenuProps = {
  server: ServerMode;
  totalItems: number;
  themeMode: ThemeMode;
  onChangeThemeMode: (mode: ThemeMode) => void;
  onOpenDrag: () => void;
  onOpenCatalog: () => void;
  onOpenFilters: () => void;
  onOpenPlates: () => void;
  onOpenGearonCraft: () => void;
  onOpenHistory: () => void;
  onOpenAbout: () => void;
  onClose: () => void;
};

export function DrawerMenu({
  server,
  totalItems,
  themeMode,
  onChangeThemeMode,
  onOpenDrag,
  onOpenCatalog,
  onOpenFilters,
  onOpenPlates,
  onOpenGearonCraft,
  onOpenHistory,
  onOpenAbout,
  onClose,
}: DrawerMenuProps) {
  const { isClosing, requestClose } = useAnimatedClose(onClose, 200);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') requestClose();
    };
    const onNativeBack = (e: Event) => {
      e.preventDefault();
      requestClose();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('ccdplanet:drawer-back', onNativeBack);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('ccdplanet:drawer-back', onNativeBack);
    };
  }, [requestClose]);

  const pickAction = (action: () => void) => {
    onClose();
    action();
  };

  return createPortal(
    <div
      className={isClosing ? 'drawer-backdrop drawer-backdrop--closing' : 'drawer-backdrop'}
      role="dialog"
      aria-modal="true"
      aria-label="Меню приложения"
      onClick={requestClose}
    >
      <aside
        className={isClosing ? 'drawer-panel drawer-panel--closing' : 'drawer-panel'}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-header">
          <div className="drawer-brand">
            <img
              src={server === 'gtav' ? '/ccd-gtav-logo.webp' : '/ccd-logo.webp'}
              alt=""
              width={28}
              height={28}
              className="drawer-brand__logo"
            />
            <div>
              <div className="drawer-brand__title">
                {server === 'gtav' ? 'GTA V CCD' : 'CCDPLANET MTA'}
              </div>
              <div className="drawer-brand__sub">
                {server === 'gtav' ? 'Раздел ЗБТ · v1.3.14' : `База: ${totalItems} поз. · v1.3.14`}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={requestClose}
            aria-label="Закрыть меню"
          >
            <CloseIcon size={16} />
          </button>
        </div>

        <nav className="drawer-nav" aria-label="Разделы меню">
          {server === 'mta' ? (
            <>
              <button
                type="button"
                className="drawer-item"
                onClick={() => pickAction(onOpenDrag)}
              >
                <span className="drawer-item__icon drawer-item__icon--accent">
                  <TrophyIcon size={18} />
                </span>
                <span className="drawer-item__text">
                  <span className="drawer-item__title">Таблица Драг СФ</span>
                  <span className="drawer-item__desc">ТОП-50 авто и ТОП-200 пилотов</span>
                </span>
                <ChevronRightIcon size={14} />
              </button>

              <button
                type="button"
                className="drawer-item"
                onClick={() => pickAction(onOpenCatalog)}
              >
                <span className="drawer-item__icon">
                  <GridIcon size={18} />
                </span>
                <span className="drawer-item__text">
                  <span className="drawer-item__title">Каталог автосалонов</span>
                  <span className="drawer-item__desc">11 салонов и лимитированные авто</span>
                </span>
                <ChevronRightIcon size={14} />
              </button>

              <button
                type="button"
                className="drawer-item"
                onClick={() => pickAction(onOpenFilters)}
              >
                <span className="drawer-item__icon">
                  <SlidersIcon size={18} />
                </span>
                <span className="drawer-item__text">
                  <span className="drawer-item__title">Фильтры и CCDTaxi</span>
                  <span className="drawer-item__desc">Бюджет, скорость, класс такси</span>
                </span>
                <ChevronRightIcon size={14} />
              </button>

              <button
                type="button"
                className="drawer-item"
                onClick={() => pickAction(onOpenPlates)}
              >
                <span className="drawer-item__icon">
                  <PlateIcon size={18} />
                </span>
                <span className="drawer-item__text">
                  <span className="drawer-item__title">Мои номера</span>
                  <span className="drawer-item__desc">Коллекция и номера на авто</span>
                </span>
                <ChevronRightIcon size={14} />
              </button>

              <button
                type="button"
                className="drawer-item"
                onClick={() => pickAction(onOpenGearonCraft)}
              >
                <span className="drawer-item__icon">
                  <WrenchIcon size={18} />
                </span>
                <span className="drawer-item__text">
                  <span className="drawer-item__title">Крафт GearOn</span>
                  <span className="drawer-item__desc">Материалы для деталей авто</span>
                </span>
                <ChevronRightIcon size={14} />
              </button>

              <button
                type="button"
                className="drawer-item"
                onClick={() => pickAction(onOpenHistory)}
              >
                <span className="drawer-item__icon">
                  <HistoryIcon size={18} />
                </span>
                <span className="drawer-item__text">
                  <span className="drawer-item__title">История обновлений</span>
                  <span className="drawer-item__desc">Changelog CCD MTA 2.7 – 4.8</span>
                </span>
                <ChevronRightIcon size={14} />
              </button>
            </>
          ) : null}

          <button
            type="button"
            className="drawer-item"
            onClick={() => pickAction(onOpenAbout)}
          >
            <span className="drawer-item__icon">
              <InfoIcon size={18} />
            </span>
            <span className="drawer-item__text">
              <span className="drawer-item__title">О приложении и правила</span>
              <span className="drawer-item__desc">Обновление базы, соглашение, cookie</span>
            </span>
            <ChevronRightIcon size={14} />
          </button>

          <div className="drawer-theme-box">
            <div className="drawer-theme-box__label">Тема оформления</div>
            <div className="drawer-theme-grid" role="group" aria-label="Тема оформления">
              {THEME_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className="chip-btn drawer-theme-btn"
                  aria-pressed={themeMode === opt.id}
                  onClick={() => onChangeThemeMode(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            {themeMode === 'schedule' ? (
              <div className="drawer-theme-box__hint">
                22:00–07:00 тёмная, 07:01–21:59 светлая
              </div>
            ) : null}
          </div>
        </nav>

        <div className="drawer-footer">
          <div>Разработчик: chettaz0r1337</div>
          <div>Неофициальный справочник</div>
        </div>
      </aside>
    </div>,
    document.body
  );
}
