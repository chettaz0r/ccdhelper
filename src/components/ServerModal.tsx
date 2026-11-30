import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useAnimatedClose } from '../lib/useAnimatedClose';
import { CloseIcon } from './Icons';

export type ServerMode = 'mta' | 'gtav';

type ServerModalProps = {
  activeServer: ServerMode;
  onSelect: (server: ServerMode) => void;
  onClose: () => void;
};

export function ServerModal({ activeServer, onSelect, onClose }: ServerModalProps) {
  const { isClosing, requestClose } = useAnimatedClose(onClose, 190);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') requestClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [requestClose]);

  const choose = (mode: ServerMode) => {
    onSelect(mode);
    requestClose();
  };

  return createPortal(
    <div
      className={isClosing ? 'sheet-backdrop sheet-backdrop--closing' : 'sheet-backdrop'}
      role="dialog"
      aria-modal="true"
      aria-labelledby="server-modal-title"
      onClick={requestClose}
    >
      <div
        className={isClosing ? 'sheet-panel sheet-panel--closing' : 'sheet-panel'}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-header">
          <h2 id="server-modal-title" className="sheet-title">
            Выбор сервера
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={requestClose}
            aria-label="Закрыть выбор сервера"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="server-list">
          <button
            type="button"
            className="server-card"
            aria-pressed={activeServer === 'mta'}
            onClick={() => choose('mta')}
          >
            <img src="/ccd-logo.webp" alt="" className="server-card__logo" />
            <div className="server-card__info">
              <div className="server-card__title">CCDPLANET MTA</div>
              <div className="server-card__desc">
                Полный справочник: авто, тюнинг, винилы, оружие и Драг СФ
              </div>
            </div>
          </button>

          <button
            type="button"
            className="server-card"
            aria-pressed={activeServer === 'gtav'}
            onClick={() => choose('gtav')}
          >
            <img src="/ccd-gtav-logo.webp" alt="" className="server-card__logo" />
            <div className="server-card__info">
              <div className="server-card__title">GTA V CCD</div>
              <div className="server-card__desc">
                Старт ЗБТ CCDV · v.ccdplanet.com
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
