import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { useEffect, useMemo, useRef, useState } from 'react';
import rawCatalog from './data/catalog.json';
import { AboutModal } from './components/AboutModal';
import { CatalogModal } from './components/CatalogModal';
import { CompareModal } from './components/CompareModal';
import { DragModal } from './components/DragModal';
import { DrawerMenu } from './components/DrawerMenu';
import { GearonCraftModal } from './components/GearonCraftModal';
import { UpdateHistoryModal } from './components/UpdateHistoryModal';
import { ImageLightbox } from './components/ImageLightbox';
import { LicensePlate } from './components/LicensePlate';
import { PlateEditorModal } from './components/PlateEditorModal';
import { ServerModal, type ServerMode } from './components/ServerModal';
import {
  DEFAULT_CAR_FILTERS,
  FiltersModal,
  type CarFilterState,
} from './components/FiltersModal';
import { ItemCard } from './components/ItemCard';
import { ItemDetail } from './components/ItemDetail';
import {
  CarIcon,
  CloseIcon,
  CompassIcon,
  CrosshairIcon,
  GarageIcon,
  MenuIcon,
  ScaleIcon,
  SearchIcon,
} from './components/Icons';
import {
  APP_VERSION,
  checkGitHubAppUpdate,
  downloadAndInstallApk,
  type AppUpdateInfo,
} from './lib/appUpdate';
import {
  applyResolvedTheme,
  loadThemeMode,
  resolveTheme,
  saveThemeMode,
  type ThemeMode,
} from './lib/theme';
import { extractMaxSpeed, formatRubles, sortCatalogItems } from './lib/format';
import { matchesCatalogSearch } from './lib/searchAliases';
import { loadGarage, loadPlates, saveGarage, savePlates } from './lib/garageStorage';
import { switchAppLauncherIcon } from './lib/launcherIcon';
import {
  getLastSyncAt,
  loadSyncedItems,
  shouldRunWeeklySync,
  syncCatalogFromSite,
} from './lib/liveSync';
import type { CatalogItem, MainTab, SortOption } from './types/catalog';
import type { GarageEntry, PlateEntry } from './types/garage';

const BASE_CATALOG: CatalogItem[] = rawCatalog as CatalogItem[];
const FAVORITES_KEY = 'ccdplanet_favorites_v1';
const SERVER_KEY = 'ccdplanet_server_v1';
const EASTER_EGG_URL =
  'https://sun1-26.userapi.com/s/v1/if1/JSN5mRZ8qVkgAttzF6Hp-DhW3QY6JdP3qIq6_BhJI92da21epC2KiOzpBZYiB0-peXZZgxZp.jpg?quality=96&crop=4,4,800,800&as=32x32,48x48,72x72,108x108,160x160,240x240,360x360,480x480,540x540,640x640,720x720&ava=1&cs=200x200';
const EASTER_EGG_TAPS = 5;
const EASTER_EGG_RESET_MS = 2000;
const GTAV_FORM_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLSd2Ezvg0jexS8WMbFy5W897D7fZGPm7PzFq6JxGA1Mr-f-Rnw/viewform';

const DEALERSHIP_FILTERS = [
  'Все',
  'Элитные авто',
  'BMW',
  'Mercedes-Benz',
  'Японские автомобили',
  'Европейские авто',
  'Toyota',
  'Американские автомобили',
  'Отечественные автомобили',
  'Коммерческий транспорт',
  'Не продается в автосалонах',
] as const;

const TRANSPORT_SUBFILTERS: { id: 'all' | 'moto' | 'heli' | 'boat'; label: string }[] = [
  { id: 'all', label: 'Вся техника' },
  { id: 'moto', label: 'Мотоциклы' },
  { id: 'heli', label: 'Вертолёты' },
  { id: 'boat', label: 'Лодки' },
];

const ARSENAL_SUBFILTERS: { id: 'all' | 'weapon' | 'ammo'; label: string }[] = [
  { id: 'all', label: 'Всё' },
  { id: 'weapon', label: 'Оружие' },
  { id: 'ammo', label: 'Патроны' },
];

function loadFavorites(): string[] {
  try {
    const saved = localStorage.getItem(FAVORITES_KEY);
    if (!saved) return [];
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function loadSavedServer(): ServerMode {
  try {
    return localStorage.getItem(SERVER_KEY) === 'gtav' ? 'gtav' : 'mta';
  } catch {
    return 'mta';
  }
}

export function App() {
  const [catalogItems, setCatalogItems] = useState<CatalogItem[]>(() => {
    const synced = loadSyncedItems();
    if (synced.length === 0) return BASE_CATALOG;
    const seen = new Set(BASE_CATALOG.map((i) => i.id));
    return [...BASE_CATALOG, ...synced.filter((i) => !seen.has(i.id))];
  });
  const [tab, setTab] = useState<MainTab>('cars');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortOption>('name-asc');
  const [dealership, setDealership] = useState<string>('Все');
  const [onlyLimited, setOnlyLimited] = useState(false);
  const [transportFilter, setTransportFilter] = useState<'all' | 'moto' | 'heli' | 'boat'>('all');
  const [arsenalFilter, setArsenalFilter] = useState<'all' | 'weapon' | 'ammo'>('all');
  const [favorites, setFavorites] = useState<string[]>(loadFavorites);
  const [garage, setGarage] = useState<GarageEntry[]>(loadGarage);
  const [plates, setPlates] = useState<PlateEntry[]>(loadPlates);
  const [garageSubTab, setGarageSubTab] = useState<'garage' | 'plates' | 'favorites'>('garage');
  const [plateEditorState, setPlateEditorState] = useState<{
    plate: PlateEntry | null;
    defaultItemId: string | null;
  } | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [carFilters, setCarFilters] = useState<CarFilterState>(DEFAULT_CAR_FILTERS);
  const [selectedItem, setSelectedItem] = useState<CatalogItem | null>(null);
  const [showCatalog, setShowCatalog] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showCompare, setShowCompare] = useState(false);
  const [showDrag, setShowDrag] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [showGearonCraft, setShowGearonCraft] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showDrawer, setShowDrawer] = useState(false);
  const [server, setServer] = useState<ServerMode>(loadSavedServer);
  const [showServerModal, setShowServerModal] = useState(false);
  const [showGtavLightbox, setShowGtavLightbox] = useState(false);

  const hasOpenOverlay = Boolean(
    selectedItem ||
      showCatalog ||
      showFilters ||
      showCompare ||
      showDrag ||
      showAbout ||
      showGearonCraft ||
      showHistory ||
      showDrawer ||
      showServerModal ||
      showGtavLightbox ||
      plateEditorState
  );

  useEffect(() => {
    if (!hasOpenOverlay) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [hasOpenOverlay]);

  const handleSelectServer = (next: ServerMode) => {
    setServer(next);
    try {
      localStorage.setItem(SERVER_KEY, next);
    } catch {
      // Ignore storage errors
    }
    void switchAppLauncherIcon(next);
  };
  const [lastSyncAt, setLastSyncAt] = useState<number | null>(getLastSyncAt);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [appUpdate, setAppUpdate] = useState<AppUpdateInfo | null>(null);
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);
  const [isInstallingUpdate, setIsInstallingUpdate] = useState(false);
  const [updateProgress, setUpdateProgress] = useState<number | null>(null);
  const [updateInstallStatus, setUpdateInstallStatus] = useState<string | null>(null);
  const [updateCheckMessage, setUpdateCheckMessage] = useState<string | null>(null);
  const [dismissedUpdateBanner, setDismissedUpdateBanner] = useState(false);
  const [themeMode, setThemeMode] = useState<ThemeMode>(loadThemeMode);
  const titleTapCount = useRef(0);
  const titleTapTimer = useRef<number | null>(null);

  const handleChangeThemeMode = (next: ThemeMode) => {
    setThemeMode(next);
    saveThemeMode(next);
    applyResolvedTheme(resolveTheme(next));
  };

  useEffect(() => {
    applyResolvedTheme(resolveTheme(themeMode));

    if (themeMode === 'system' && typeof window.matchMedia === 'function') {
      const mql = window.matchMedia('(prefers-color-scheme: light)');
      const onChange = () => applyResolvedTheme(resolveTheme('system'));
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    }

    if (themeMode === 'schedule') {
      const timer = window.setInterval(() => {
        applyResolvedTheme(resolveTheme('schedule'));
      }, 30000);
      return () => window.clearInterval(timer);
    }
  }, [themeMode]);

  const handleInstallAppUpdate = async (target: AppUpdateInfo | null = appUpdate) => {
    if (!target?.hasUpdate || isInstallingUpdate) return;

    if (!Capacitor.isNativePlatform()) {
      window.open(target.downloadUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    setIsInstallingUpdate(true);
    setUpdateProgress(0);
    setUpdateInstallStatus(`Загрузка v${target.latestVersion}...`);
    try {
      const res = await downloadAndInstallApk(target.downloadUrl, (percent) => {
        setUpdateProgress(percent);
      });
      if (res.needsPermission) {
        setUpdateInstallStatus(
          'Разрешите установку из этого источника в настройках и нажмите «Установить».'
        );
      } else {
        setUpdateInstallStatus('Запуск установщика...');
      }
    } catch {
      setUpdateInstallStatus('Не удалось скачать обновление. Попробуйте ещё раз.');
    } finally {
      setIsInstallingUpdate(false);
      setUpdateProgress(null);
    }
  };

  const handleCheckAppUpdate = async (silent = false) => {
    if (isCheckingUpdate) return;
    setIsCheckingUpdate(true);
    if (!silent) setUpdateCheckMessage('Проверка релизов на GitHub...');
    try {
      const info = await checkGitHubAppUpdate();
      setAppUpdate(info);
      if (info.hasUpdate) {
        setUpdateCheckMessage(`Доступна новая версия v${info.latestVersion}.`);
        if (
          silent &&
          Capacitor.isNativePlatform() &&
          info.downloadUrl.toLowerCase().endsWith('.apk')
        ) {
          void handleInstallAppUpdate(info);
        }
      } else if (!silent) {
        setUpdateCheckMessage(`У вас установлена последняя версия (${APP_VERSION}).`);
      }
    } catch {
      if (!silent) {
        setUpdateCheckMessage('Не удалось проверить (репозиторий приватный, нет релизов или сети).');
      }
    } finally {
      setIsCheckingUpdate(false);
    }
  };

  const runSync = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    setSyncStatus('Проверка разделов сайта kekplanet.ru...');
    try {
      const res = await syncCatalogFromSite(catalogItems, (p) => setSyncStatus(p.stage));
      setLastSyncAt(res.syncedAt);
      if (res.addedCount > 0) {
        setCatalogItems((prev) => {
          const seen = new Set(prev.map((i) => i.id));
          return [...prev, ...res.newItems.filter((i) => !seen.has(i.id))];
        });
        setSyncStatus(`Добавлено новых позиций: ${res.addedCount}`);
      } else {
        setSyncStatus('У вас уже самая актуальная база.');
      }
    } catch {
      setSyncStatus('Не удалось проверить обновления. Проверьте подключение к интернету.');
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    if (shouldRunWeeklySync()) {
      void runSync();
    }
    if (typeof navigator === 'undefined' || navigator.onLine) {
      void handleCheckAppUpdate(true);
    }
  }, []);

  const handleTitleTap = () => {
    titleTapCount.current += 1;
    if (titleTapTimer.current !== null) {
      window.clearTimeout(titleTapTimer.current);
    }
    if (titleTapCount.current >= EASTER_EGG_TAPS) {
      titleTapCount.current = 0;
      window.open(EASTER_EGG_URL, '_blank', 'noopener,noreferrer');
      return;
    }
    titleTapTimer.current = window.setTimeout(() => {
      titleTapCount.current = 0;
    }, EASTER_EGG_RESET_MS);
  };

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }, [favorites]);

  useEffect(() => {
    saveGarage(garage);
  }, [garage]);

  useEffect(() => {
    savePlates(plates);
  }, [plates]);

  useEffect(() => {
    const handlePopState = () => {
      setSelectedItem(null);
      setShowCatalog(false);
      setShowAbout(false);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const overlayStateRef = useRef({
    selectedItem,
    showCatalog,
    showFilters,
    showCompare,
    showDrag,
    showAbout,
    showGearonCraft,
    showHistory,
    showDrawer,
    showServerModal,
    showGtavLightbox,
    plateEditorState,
  });
  overlayStateRef.current = {
    selectedItem,
    showCatalog,
    showFilters,
    showCompare,
    showDrag,
    showAbout,
    showGearonCraft,
    showHistory,
    showDrawer,
    showServerModal,
    showGtavLightbox,
    plateEditorState,
  };

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const listenerPromise = CapApp.addListener('backButton', () => {
      const s = overlayStateRef.current;

      if (s.showGtavLightbox) {
        setShowGtavLightbox(false);
        return;
      }
      if (s.plateEditorState) {
        setPlateEditorState(null);
        return;
      }
      if (s.showServerModal) {
        setShowServerModal(false);
        return;
      }
      if (s.showDrawer) {
        window.dispatchEvent(new CustomEvent('ccdplanet:drawer-back', { cancelable: true }));
        return;
      }
      if (s.showHistory) {
        setShowHistory(false);
        return;
      }
      if (s.showGearonCraft) {
        setShowGearonCraft(false);
        return;
      }
      if (s.showAbout) {
        setShowAbout(false);
        return;
      }
      if (s.showDrag) {
        setShowDrag(false);
        return;
      }
      if (s.showCompare) {
        setShowCompare(false);
        return;
      }
      if (s.showFilters) {
        setShowFilters(false);
        return;
      }
      if (s.showCatalog) {
        setShowCatalog(false);
        return;
      }
      if (s.selectedItem) {
        const ev = new CustomEvent('ccdplanet:back-request', { cancelable: true });
        window.dispatchEvent(ev);
        return;
      }
      void CapApp.exitApp();
    });

    return () => {
      void listenerPromise.then((handle) => handle.remove());
    };
  }, []);

  const openItemDetail = (item: CatalogItem) => {
    if (!selectedItem) {
      window.history.pushState({ detailId: item.id }, '');
    }
    setSelectedItem(item);
  };

  const closeItemDetail = () => {
    if (window.history.state && typeof window.history.state === 'object' && 'detailId' in window.history.state) {
      window.history.back();
    } else {
      setSelectedItem(null);
    }
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleGarage = (id: string) => {
    setGarage((prev) => {
      if (prev.some((g) => g.itemId === id)) {
        return prev.filter((g) => g.itemId !== id);
      }
      return [{ itemId: id, note: '', addedAt: Date.now() }, ...prev];
    });
  };

  const updateGarageNote = (id: string, note: string) => {
    setGarage((prev) =>
      prev.map((g) => (g.itemId === id ? { ...g, note } : g))
    );
  };

  const handleSavePlate = (saved: PlateEntry) => {
    setPlates((prev) => {
      // Ensure one car holds at most one active plate if assigned
      const cleaned = saved.assignedItemId
        ? prev.map((p) =>
            p.id !== saved.id && p.assignedItemId === saved.assignedItemId
              ? { ...p, assignedItemId: null }
              : p
          )
        : prev;
      const exists = cleaned.some((p) => p.id === saved.id);
      if (exists) {
        return cleaned.map((p) => (p.id === saved.id ? saved : p));
      }
      return [saved, ...cleaned];
    });
  };

  const handleDeletePlate = (id: string) => {
    setPlates((prev) => prev.filter((p) => p.id !== id));
  };

  const plateByItemId = useMemo(() => {
    const map = new Map<string, PlateEntry>();
    for (const p of plates) {
      if (p.assignedItemId) map.set(p.assignedItemId, p);
    }
    return map;
  }, [plates]);

  const garageById = useMemo(() => {
    const map = new Map<string, GarageEntry>();
    for (const g of garage) {
      map.set(g.itemId, g);
    }
    return map;
  }, [garage]);

  const garageTotals = useMemo(() => {
    let totalPrice = 0;
    let totalRecycling = 0;
    for (const g of garage) {
      const item = catalogItems.find((i) => i.id === g.itemId);
      if (item) {
        totalPrice += item.priceRub ?? 0;
        totalRecycling += item.recyclingRub ?? 0;
      }
    }
    return { count: garage.length, totalPrice, totalRecycling };
  }, [garage, catalogItems]);

  const vehiclesList = useMemo(
    () =>
      catalogItems
        .filter((i) => i.category === 'car' || i.category === 'moto')
        .sort((a, b) => a.name.localeCompare(b.name, 'ru')),
    [catalogItems]
  );

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const compareItems = useMemo(
    () =>
      compareIds
        .map((id) => catalogItems.find((i) => i.id === id))
        .filter((i): i is CatalogItem => Boolean(i)),
    [compareIds, catalogItems]
  );

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();

    const base = catalogItems.filter((item) => {
      if (tab === 'cars') {
        if (item.category !== 'car') return false;
        if (dealership !== 'Все' && item.dealership !== dealership) return false;
        if (onlyLimited && !item.isLimited) return false;
        if (
          carFilters.maxPriceRub !== null &&
          (item.priceRub === null || item.priceRub > carFilters.maxPriceRub)
        ) {
          return false;
        }
        if (carFilters.minSpeed !== null && extractMaxSpeed(item) < carFilters.minSpeed) {
          return false;
        }
        if (
          carFilters.taxiClass !== 'Все' &&
          !(item.taxiClass ?? '').toLowerCase().includes(carFilters.taxiClass.toLowerCase())
        ) {
          return false;
        }
        if (carFilters.onlyWithKits && item.kits.length === 0) return false;
        if (carFilters.onlyWithVinyls && item.vinyls.length === 0) return false;
      } else if (tab === 'transport') {
        if (!['moto', 'heli', 'boat'].includes(item.category)) return false;
        if (transportFilter !== 'all' && item.category !== transportFilter) return false;
      } else if (tab === 'arsenal') {
        if (!['weapon', 'ammo'].includes(item.category)) return false;
        if (arsenalFilter !== 'all' && item.category !== arsenalFilter) return false;
      } else if (tab === 'favorites') {
        if (garageSubTab === 'garage') {
          if (!garageById.has(item.id)) return false;
        } else if (garageSubTab === 'favorites') {
          if (!favorites.includes(item.id)) return false;
        } else {
          return false;
        }
      }

      if (!q) return true;
      const haystack = [
        item.name,
        item.dealership ?? '',
        item.dealerKey ?? '',
        item.year ?? '',
        ...item.vinyls.map((v) => v.name),
        ...item.kits,
      ]
        .join(' ')
        .toLowerCase();
      return matchesCatalogSearch(haystack, q);
    });

    return sortCatalogItems(base, sort);
  }, [
    catalogItems,
    tab,
    search,
    sort,
    dealership,
    onlyLimited,
    carFilters,
    transportFilter,
    arsenalFilter,
    favorites,
    garageSubTab,
    garageById,
  ]);

  const resetFilters = () => {
    setSearch('');
    setDealership('Все');
    setOnlyLimited(false);
    setCarFilters(DEFAULT_CAR_FILTERS);
    setTransportFilter('all');
    setArsenalFilter('all');
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header__top">
          <div className="app-brand">
            <button
              type="button"
              className="app-brand__logo-btn"
              onClick={() => setShowServerModal(true)}
              aria-label="Выбрать сервер"
            >
              <img
                className="app-brand__logo"
                src={server === 'gtav' ? '/ccd-gtav-logo.webp' : '/ccd-logo.webp'}
                alt=""
                width={24}
                height={24}
              />
            </button>
            <h1 className="app-title" onClick={handleTitleTap}>
              {server === 'gtav' ? 'GTA V CCD' : 'Помощник CCDPLANET'}
            </h1>
          </div>
          <div className="header-actions">
            {server === 'mta' ? (
              <span className="app-counter" aria-live="polite">
                {filteredItems.length} поз.
              </span>
            ) : null}
            <button
              type="button"
              className="icon-btn header-menu-btn"
              onClick={() => setShowDrawer(true)}
              aria-label="Открыть меню"
            >
              <MenuIcon size={20} />
            </button>
          </div>
        </div>

        {server === 'mta' ? (
          <div className="controls-bar">
          <div className="search-row">
            <div className="search-field">
              <span className="search-field__icon">
                <SearchIcon size={18} />
              </span>
              <label htmlFor="catalog-search" className="sr-only">
                Поиск по названию, салону, комплектам или винилам
              </label>
              <input
                id="catalog-search"
                type="search"
                className="search-input"
                placeholder="Поиск авто, винила, оружия..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search ? (
                <button
                  type="button"
                  className="search-clear"
                  aria-label="Очистить поиск"
                  onClick={() => setSearch('')}
                >
                  <CloseIcon size={16} />
                </button>
              ) : null}
            </div>

            <label htmlFor="catalog-sort" className="sr-only">
              Сортировка
            </label>
            <select
              id="catalog-sort"
              className="sort-select"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
            >
              <option value="name-asc">По имени</option>
              <option value="price-asc">Дешевле</option>
              <option value="price-desc">Дороже</option>
              <option value="speed-desc">Быстрее</option>
              <option value="rating-desc">Рейтинг</option>
            </select>
          </div>

          {tab === 'cars' ? (
            <div className="chips-scroll" role="group" aria-label="Фильтры автомобилей">
              <button
                type="button"
                className="chip-btn chip-btn--limited"
                aria-pressed={onlyLimited}
                onClick={() => setOnlyLimited((v) => !v)}
              >
                Лимитированные
              </button>
              {DEALERSHIP_FILTERS.map((dl) => (
                <button
                  key={dl}
                  type="button"
                  className="chip-btn"
                  aria-pressed={dealership === dl}
                  onClick={() => setDealership(dl)}
                >
                  {dl}
                </button>
              ))}
            </div>
          ) : null}

          {tab === 'transport' ? (
            <div className="chips-scroll" role="group" aria-label="Категории техники">
              {TRANSPORT_SUBFILTERS.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  className="chip-btn"
                  aria-pressed={transportFilter === sub.id}
                  onClick={() => setTransportFilter(sub.id)}
                >
                  {sub.label}
                </button>
              ))}
            </div>
          ) : null}

          {tab === 'arsenal' ? (
            <div className="chips-scroll" role="group" aria-label="Категории арсенала">
              {ARSENAL_SUBFILTERS.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  className="chip-btn"
                  aria-pressed={arsenalFilter === sub.id}
                  onClick={() => setArsenalFilter(sub.id)}
                >
                  {sub.label}
                </button>
              ))}
            </div>
          ) : null}

          {tab === 'favorites' ? (
            <div className="chips-scroll" role="group" aria-label="Разделы гаража">
              <button
                type="button"
                className="chip-btn"
                aria-pressed={garageSubTab === 'garage'}
                onClick={() => setGarageSubTab('garage')}
              >
                В гараже ({garage.length})
              </button>
              <button
                type="button"
                className="chip-btn"
                aria-pressed={garageSubTab === 'plates'}
                onClick={() => setGarageSubTab('plates')}
              >
                Мои номера ({plates.length})
              </button>
              <button
                type="button"
                className="chip-btn"
                aria-pressed={garageSubTab === 'favorites'}
                onClick={() => setGarageSubTab('favorites')}
              >
                Избранное ({favorites.length})
              </button>
            </div>
          ) : null}
        </div>
        ) : null}
      </header>

      {server === 'gtav' ? (
        <main id="main" className="app-main gtav-main">
          <img
            src="/denis.png"
            alt="Старт ЗБТ CCDV"
            className="gtav-hero-img"
            style={{ cursor: 'zoom-in' }}
            onClick={() => setShowGtavLightbox(true)}
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%', maxWidth: 440 }}>
            <button
              type="button"
              className="btn-primary"
              onClick={() => window.open(GTAV_FORM_URL, '_blank', 'noopener,noreferrer')}
            >
              Заполнить Google Форму
            </button>
            <button
              type="button"
              className="icon-btn"
              style={{ width: '100%', height: 48 }}
              onClick={() => setShowServerModal(true)}
            >
              Сменить сервер
            </button>
          </div>
        </main>
      ) : (
        <>
          <main id="main" className="app-main">
        {appUpdate?.hasUpdate && !dismissedUpdateBanner ? (
          <div className="update-banner" role="region" aria-label="Доступно обновление приложения">
            <div className="update-banner__text">
              <strong>Доступна новая версия v{appUpdate.latestVersion}</strong>
              <span>
                {updateInstallStatus ??
                  'Скачайте и установите обновление прямо внутри приложения.'}
              </span>
            </div>
            <div className="update-banner__actions">
              <button
                type="button"
                className="btn-primary"
                style={{ height: 36, padding: '0 14px', fontSize: 12 }}
                disabled={isInstallingUpdate}
                onClick={() => void handleInstallAppUpdate(appUpdate)}
              >
                {isInstallingUpdate
                  ? updateProgress !== null
                    ? `${updateProgress}%`
                    : '...'
                  : 'Установить'}
              </button>
              <button
                type="button"
                className="icon-btn"
                style={{ minWidth: 36, minHeight: 36, padding: '0 8px' }}
                aria-label="Скрыть уведомление"
                onClick={() => setDismissedUpdateBanner(true)}
              >
                <CloseIcon size={14} />
              </button>
            </div>
          </div>
        ) : null}

        {tab === 'favorites' && garageSubTab === 'garage' && garageTotals.count > 0 ? (
          <section className="garage-summary" aria-label="Сводка гаража">
            <div className="kv-box">
              <div className="kv-box__label">Машин в гараже</div>
              <div className="kv-box__value">{garageTotals.count}</div>
            </div>
            <div className="kv-box">
              <div className="kv-box__label">Общая стоимость</div>
              <div className="kv-box__value">{formatRubles(garageTotals.totalPrice)}</div>
            </div>
            <div className="kv-box">
              <div className="kv-box__label">Возврат за утиль</div>
              <div className="kv-box__value kv-box__value--good">
                {formatRubles(garageTotals.totalRecycling)}
              </div>
            </div>
          </section>
        ) : null}

        {tab === 'favorites' && garageSubTab === 'plates' ? (
          <div className="plates-section">
            <button
              type="button"
              className="btn-primary"
              style={{ width: '100%', marginBottom: 12 }}
              onClick={() => setPlateEditorState({ plate: null, defaultItemId: null })}
            >
              + Добавить номер
            </button>

            {plates.length > 0 ? (
              <div className="plates-grid">
                {plates.map((plate) => {
                  const assignedCar = plate.assignedItemId
                    ? catalogItems.find((i) => i.id === plate.assignedItemId)
                    : undefined;
                  return (
                    <div key={plate.id} className="plate-collection-card">
                      <button
                        type="button"
                        className="plate-collection-card__preview"
                        onClick={() =>
                          setPlateEditorState({ plate, defaultItemId: plate.assignedItemId })
                        }
                        aria-label={`Редактировать номер ${plate.text}`}
                      >
                        <LicensePlate
                          type={plate.type}
                          text={plate.text}
                          region={plate.region}
                          className="license-plate--medium"
                        />
                      </button>
                      <div className="plate-collection-card__meta">
                        <div className="plate-collection-card__car">
                          {assignedCar ? (
                            <button
                              type="button"
                              className="drag-car-btn"
                              onClick={() => openItemDetail(assignedCar)}
                            >
                              {assignedCar.name}
                            </button>
                          ) : (
                            <span style={{ color: 'var(--ink-subtle)' }}>В коллекции (без авто)</span>
                          )}
                        </div>
                        {plate.note ? (
                          <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{plate.note}</div>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="empty-state">
                <h2 className="empty-state__title">Номеров пока нет</h2>
                <p className="empty-state__desc">
                  Добавляйте свои номера (РФ, BY, KZ, именные) и ставьте их прямо на машины в гараже.
                </p>
              </div>
            )}
          </div>
        ) : filteredItems.length > 0 ? (
          <ul key={`${tab}-${garageSubTab}`} className="catalog-list">
            {filteredItems.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                plate={plateByItemId.get(item.id) ?? null}
                isInGarage={garageById.has(item.id)}
                onSelect={openItemDetail}
              />
            ))}
          </ul>
        ) : (
          <div className="empty-state">
            <h2 className="empty-state__title">
              {tab === 'favorites'
                ? garageSubTab === 'garage'
                  ? 'В гараже пока пусто'
                  : 'В избранном пока пусто'
                : 'Ничего не найдено'}
            </h2>
            <p className="empty-state__desc">
              {tab === 'favorites'
                ? garageSubTab === 'garage'
                  ? 'Откройте карточку машины и нажмите «В гараж», чтобы вести учёт стоимости, заметок и номеров.'
                  : 'Сохраняйте автомобили и оружие, чтобы быстро сравнивать цены, скорость и тюнинг.'
                : 'Попробуйте изменить поисковый запрос или сбросить активные фильтры.'}
            </p>
            {tab === 'favorites' ? (
              <button
                type="button"
                className="btn-primary"
                onClick={() => setTab('cars')}
              >
                Перейти к автомобилям
              </button>
            ) : (
              <button
                type="button"
                className="btn-primary"
                onClick={resetFilters}
              >
                Сбросить фильтры
              </button>
            )}
          </div>
        )}
      </main>

      {compareItems.length > 0 ? (
        <div className="compare-bar">
          <div className="compare-bar__info">
            <ScaleIcon size={18} />
            <span>Сравнение: {compareItems.length}/3</span>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className="icon-btn"
              style={{ minHeight: 36, padding: '0 10px', fontSize: 13 }}
              onClick={() => setCompareIds([])}
            >
              Сброс
            </button>
            <button
              type="button"
              className="btn-primary"
              style={{ height: 36, padding: '0 14px', fontSize: 13 }}
              onClick={() => setShowCompare(true)}
            >
              Сравнить
            </button>
          </div>
        </div>
      ) : null}

      <nav className="bottom-nav" aria-label="Основная навигация">
        <button
          type="button"
          className="nav-btn"
          aria-current={tab === 'cars' ? 'page' : undefined}
          onClick={() => setTab('cars')}
        >
          <CarIcon size={20} />
          <span>Авто</span>
        </button>
        <button
          type="button"
          className="nav-btn"
          aria-current={tab === 'transport' ? 'page' : undefined}
          onClick={() => setTab('transport')}
        >
          <CompassIcon size={20} />
          <span>Техника</span>
        </button>
        <button
          type="button"
          className="nav-btn"
          aria-current={tab === 'arsenal' ? 'page' : undefined}
          onClick={() => setTab('arsenal')}
        >
          <CrosshairIcon size={20} />
          <span>Оружие</span>
        </button>
        <button
          type="button"
          className="nav-btn"
          aria-current={tab === 'favorites' ? 'page' : undefined}
          onClick={() => setTab('favorites')}
        >
          <GarageIcon size={20} />
          <span>Гараж</span>
        </button>
      </nav>
        </>
      )}

      {selectedItem ? (
        <ItemDetail
          item={selectedItem}
          allItems={catalogItems}
          isFavorite={favorites.includes(selectedItem.id)}
          isCompared={compareIds.includes(selectedItem.id)}
          isInGarage={garageById.has(selectedItem.id)}
          garageNote={garageById.get(selectedItem.id)?.note ?? ''}
          assignedPlate={plateByItemId.get(selectedItem.id) ?? null}
          onToggleFavorite={toggleFavorite}
          onToggleCompare={toggleCompare}
          onToggleGarage={toggleGarage}
          onUpdateGarageNote={updateGarageNote}
          onEditPlate={(itemId, existing) =>
            setPlateEditorState({ plate: existing, defaultItemId: itemId })
          }
          onClose={closeItemDetail}
          onNavigateItem={openItemDetail}
        />
      ) : null}

      {showFilters ? (
        <FiltersModal
          filters={carFilters}
          matchCount={filteredItems.length}
          onChange={setCarFilters}
          onReset={() => setCarFilters(DEFAULT_CAR_FILTERS)}
          onClose={() => setShowFilters(false)}
        />
      ) : null}

      {showCompare && compareItems.length > 0 ? (
        <CompareModal
          items={compareItems}
          onRemove={(id) => setCompareIds((prev) => prev.filter((x) => x !== id))}
          onSelect={openItemDetail}
          onClear={() => {
            setCompareIds([]);
            setShowCompare(false);
          }}
          onClose={() => setShowCompare(false)}
        />
      ) : null}

      {showDrag ? (
        <DragModal
          catalogItems={catalogItems}
          onSelectCar={openItemDetail}
          onClose={() => setShowDrag(false)}
        />
      ) : null}

      {showCatalog ? (
        <CatalogModal
          items={catalogItems}
          activeDealership={dealership}
          onlyLimited={onlyLimited}
          onSelect={(dl, limited) => {
            setDealership(dl);
            setOnlyLimited(limited);
          }}
          onClose={() => setShowCatalog(false)}
        />
      ) : null}

      {showAbout ? (
        <AboutModal
          totalItems={catalogItems.length}
          lastSyncAt={lastSyncAt}
          isSyncing={isSyncing}
          syncStatus={syncStatus}
          onSyncNow={() => void runSync()}
          appUpdate={appUpdate}
          isCheckingUpdate={isCheckingUpdate}
          isInstallingUpdate={isInstallingUpdate}
          updateProgress={updateProgress}
          updateCheckMessage={updateInstallStatus ?? updateCheckMessage}
          onCheckAppUpdate={() => void handleCheckAppUpdate(false)}
          onInstallAppUpdate={() => void handleInstallAppUpdate(appUpdate)}
          onClose={() => setShowAbout(false)}
        />
      ) : null}

      {showDrawer ? (
        <DrawerMenu
          server={server}
          totalItems={catalogItems.length}
          themeMode={themeMode}
          onChangeThemeMode={handleChangeThemeMode}
          onOpenDrag={() => {
            setServer('mta');
            setShowDrag(true);
          }}
          onOpenCatalog={() => {
            setServer('mta');
            setTab('cars');
            setShowCatalog(true);
          }}
          onOpenFilters={() => {
            setServer('mta');
            setTab('cars');
            setShowFilters(true);
          }}
          onOpenPlates={() => {
            setServer('mta');
            setTab('favorites');
            setGarageSubTab('plates');
          }}
          onOpenGearonCraft={() => {
            setServer('mta');
            setShowGearonCraft(true);
          }}
          onOpenHistory={() => {
            setServer('mta');
            setShowHistory(true);
          }}
          onOpenAbout={() => setShowAbout(true)}
          onClose={() => setShowDrawer(false)}
        />
      ) : null}

      {showGearonCraft ? (
        <GearonCraftModal
          vehicles={vehiclesList}
          onClose={() => setShowGearonCraft(false)}
        />
      ) : null}

      {showHistory ? (
        <UpdateHistoryModal onClose={() => setShowHistory(false)} />
      ) : null}

      {plateEditorState ? (
        <PlateEditorModal
          initialPlate={plateEditorState.plate}
          defaultAssignedItemId={plateEditorState.defaultItemId}
          vehicles={vehiclesList}
          onSave={handleSavePlate}
          onDelete={handleDeletePlate}
          onClose={() => setPlateEditorState(null)}
        />
      ) : null}

      {showServerModal ? (
        <ServerModal
          activeServer={server}
          onSelect={handleSelectServer}
          onClose={() => setShowServerModal(false)}
        />
      ) : null}

      {showGtavLightbox ? (
        <ImageLightbox
          src="/denis.png"
          alt="Старт ЗБТ CCDV"
          onClose={() => setShowGtavLightbox(false)}
        />
      ) : null}
    </div>
  );
}

export default App;
