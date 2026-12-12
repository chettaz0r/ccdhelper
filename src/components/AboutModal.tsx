import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { APP_VERSION, type AppUpdateInfo } from '../lib/appUpdate';
import { getAutoSyncEnabled, setAutoSyncEnabled } from '../lib/liveSync';
import { useAnimatedClose } from '../lib/useAnimatedClose';
import { CloseIcon } from './Icons';

type AboutModalProps = {
  totalItems: number;
  lastSyncAt: number | null;
  isSyncing: boolean;
  syncStatus: string | null;
  onSyncNow: () => void;
  appUpdate: AppUpdateInfo | null;
  isCheckingUpdate: boolean;
  isInstallingUpdate: boolean;
  updateProgress: number | null;
  updateCheckMessage: string | null;
  onCheckAppUpdate: () => void;
  onInstallAppUpdate: () => void;
  onClose: () => void;
};

export function AboutModal({
  totalItems,
  lastSyncAt,
  isSyncing,
  syncStatus,
  onSyncNow,
  appUpdate,
  isCheckingUpdate,
  isInstallingUpdate,
  updateProgress,
  updateCheckMessage,
  onCheckAppUpdate,
  onInstallAppUpdate,
  onClose,
}: AboutModalProps) {
  const [autoSync, setAutoSync] = useState(getAutoSyncEnabled);
  const { isClosing, requestClose } = useAnimatedClose(onClose, 190);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') requestClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [requestClose]);

  const toggleAutoSync = () => {
    const next = !autoSync;
    setAutoSync(next);
    setAutoSyncEnabled(next);
  };

  const formattedLastSync = lastSyncAt
    ? new Date(lastSyncAt).toLocaleString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Встроенная база';

  return createPortal(
    <div
      className={isClosing ? 'sheet-backdrop sheet-backdrop--closing' : 'sheet-backdrop'}
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-modal-title"
      onClick={requestClose}
    >
      <div
        className={isClosing ? 'sheet-panel sheet-panel--closing' : 'sheet-panel'}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-header">
          <h2 id="about-modal-title" className="sheet-title">
            О приложении и правила
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={requestClose}
            aria-label="Закрыть"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="about-sections">
          <section className="detail-section">
            <h3 className="detail-section__title">Обновление базы с телефона</h3>
            <div className="kv-grid" style={{ marginBottom: 10 }}>
              <div className="kv-box">
                <div className="kv-box__label">Позиций в базе</div>
                <div className="kv-box__value">{totalItems}</div>
              </div>
              <div className="kv-box">
                <div className="kv-box__label">Последнее обновление</div>
                <div className="kv-box__value" style={{ fontSize: 12 }}>
                  {formattedLastSync}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button
                type="button"
                className="chip-btn"
                aria-pressed={autoSync}
                onClick={toggleAutoSync}
                style={{ justifyContent: 'space-between', height: 42 }}
              >
                <span>Автообновление раз в неделю</span>
                <span>{autoSync ? 'Вкл' : 'Выкл'}</span>
              </button>

              <button
                type="button"
                className="btn-primary"
                onClick={onSyncNow}
                disabled={isSyncing}
                style={{ width: '100%' }}
              >
                {isSyncing ? 'Обновление...' : 'Проверить обновления сейчас'}
              </button>

              {syncStatus ? (
                <p className="about-text" aria-live="polite" style={{ fontSize: 13 }}>
                  {syncStatus}
                </p>
              ) : null}
            </div>
          </section>

          <section className="detail-section">
            <h3 className="detail-section__title">О приложении</h3>
            <div className="kv-grid" style={{ marginBottom: 10 }}>
              <div className="kv-box">
                <div className="kv-box__label">Приложение</div>
                <div className="kv-box__value" style={{ fontFamily: 'var(--font-sans)' }}>
                  Помощник CCDPLANET
                </div>
              </div>
              <div className="kv-box">
                <div className="kv-box__label">Версия</div>
                <div className="kv-box__value">{APP_VERSION}</div>
              </div>
              <div className="kv-box">
                <div className="kv-box__label">Разработчик</div>
                <div className="kv-box__value">chettaz0r1337</div>
              </div>
              <div className="kv-box">
                <div className="kv-box__label">Источник данных</div>
                <div className="kv-box__value">kekplanet.ru</div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button
                type="button"
                className="icon-btn"
                style={{ width: '100%', height: 44 }}
                onClick={onCheckAppUpdate}
                disabled={isCheckingUpdate}
              >
                {isCheckingUpdate ? 'Проверка GitHub...' : 'Проверить обновление APK (GitHub)'}
              </button>

              {appUpdate?.hasUpdate ? (
                <button
                  type="button"
                  className="btn-primary"
                  style={{ width: '100%' }}
                  onClick={onInstallAppUpdate}
                  disabled={isInstallingUpdate}
                >
                  {isInstallingUpdate
                    ? updateProgress !== null
                      ? `Загрузка v${appUpdate.latestVersion}: ${updateProgress}%`
                      : `Загрузка v${appUpdate.latestVersion}...`
                    : `Установить v${appUpdate.latestVersion}`}
                </button>
              ) : null}

              {updateCheckMessage ? (
                <p className="about-text" aria-live="polite" style={{ fontSize: 13 }}>
                  {updateCheckMessage}
                </p>
              ) : null}
            </div>
          </section>

          <section className="detail-section">
            <h3 className="detail-section__title">Отказ от ответственности</h3>
            <p className="about-text">
              Проект <strong>CCDPlanet</strong> не является создателем, владельцем или
              официальным правообладателем данного приложения. «Помощник CCDPLANET» —
              неофициальный фанатский справочник, разработанный независимым автором
              (<strong>chettaz0r1337</strong>) для удобства игроков. Все игровые названия,
              изображения и характеристики принадлежат их законным правообладателям.
            </p>
          </section>

          <section className="detail-section">
            <h3 className="detail-section__title">Пользовательское соглашение</h3>
            <p className="about-text">
              Используя приложение «Помощник CCDPLANET» (режимы <strong>CCDPLANET MTA</strong>{' '}
              и <strong>GTA V CCD</strong>), вы соглашаетесь с тем, что вся представленная
              информация (цены, возврат за утилизацию, характеристики скорости, тюнинг,
              обвесы, винилы, таблица Драг СФ, оружие, патроны и ссылки на ЗБТ) носит
              исключительно справочный характер и может отличаться от актуальных значений
              после обновлений. Приложение предоставляется «как есть» без каких-либо гарантий.
            </p>
          </section>

          <section className="detail-section">
            <h3 className="detail-section__title">Cookie и конфиденциальность</h3>
            <p className="about-text">
              Приложение работает автономно на вашем устройстве, не использует рекламные
              или аналитические файлы cookie, не собирает персональные данные и не
              передаёт информацию третьим лицам. Локальное хранилище
              (<code>localStorage</code>) используется исключительно для сохранения
              выбранного сервера, списка «Избранное» и кэша обновлений базы.
            </p>
          </section>
        </div>
      </div>
    </div>,
    document.body
  );
}
