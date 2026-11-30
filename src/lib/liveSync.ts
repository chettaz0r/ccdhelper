import { Capacitor, CapacitorHttp } from '@capacitor/core';
import type { CatalogItem, ItemCategory, SpeedEntry, VinylItem } from '../types/catalog';

const BASE_URL = 'https://kekplanet.ru';
const SYNC_STORAGE_KEY = 'ccdplanet_synced_items_v1';
const LAST_SYNC_KEY = 'ccdplanet_last_sync_at_v1';
const AUTO_SYNC_KEY = 'ccdplanet_auto_sync_v1';
export const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export type SyncProgress = {
  stage: string;
  current?: number;
  total?: number;
};

export type SyncResult = {
  addedCount: number;
  newItems: CatalogItem[];
  syncedAt: number;
};

function toAbsoluteMediaUrl(src: string | null | undefined): string {
  if (!src) return '';
  if (src.startsWith('http://') || src.startsWith('https://')) return src;
  return `${BASE_URL}${src.startsWith('/') ? src : `/${src}`}`;
}

async function fetchHtml(pathOrUrl: string): Promise<string> {
  const url = pathOrUrl.startsWith('http') ? pathOrUrl : `${BASE_URL}${pathOrUrl}`;
  if (Capacitor.isNativePlatform()) {
    const res = await CapacitorHttp.get({
      url,
      headers: { 'User-Agent': 'Mozilla/5.0' },
      responseType: 'text',
    });
    if (res.status < 200 || res.status >= 400) {
      throw new Error(`HTTP ${res.status} при загрузке ${url}`);
    }
    return typeof res.data === 'string' ? res.data : String(res.data ?? '');
  }
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  return resp.text();
}

function cleanText(raw: string | null | undefined): string {
  return (raw ?? '').replace(/\s+/g, ' ').trim();
}

function cleanBullet(raw: string): string {
  return raw.replace(/^[•\-*\u2022]\s*/, '').trim();
}

function parsePriceAndGearon(html: string): {
  priceRaw: string | null;
  priceRub: number | null;
  recyclingRub: number | null;
  gearon: CatalogItem['gearon'];
} {
  const mPrice = html.match(/let\s+str_full_price\s*=\s*"([^"]*)"/);
  const mNumG = html.match(/let\s+str_num_gearon\s*=\s*"([^"]*)"/);
  const mGPrice = html.match(/let\s+str_gearon_price\s*=\s*"([^"]*)"/);
  const mDollar = html.match(/dollar\s*=\s*([0-9.]+)/);
  const mEuro = html.match(/euro\s*=\s*([0-9.]+)/);

  let strFullPrice = mPrice ? mPrice[1].trim() : '';
  const dollar = mDollar ? parseFloat(mDollar[1]) : 80.53;
  const euro = mEuro ? parseFloat(mEuro[1]) : 88.14;

  let priceRub: number | null = null;
  let recyclingRub: number | null = null;
  let numGearon: number | null = null;

  if (strFullPrice) {
    const numStr = strFullPrice.replace(/[^0-9.]+/g, '');
    if (numStr) {
      const val = parseFloat(numStr);
      if (strFullPrice.endsWith('₽')) {
        priceRub = Math.round(val);
        recyclingRub = Math.round(val * 0.7);
      } else if (strFullPrice.endsWith('$')) {
        priceRub = Math.round(val * dollar);
        recyclingRub = Math.round((priceRub * 0.7) / 1000) * 1000 - 1000;
      } else if (strFullPrice.endsWith('€')) {
        priceRub = Math.round(val * euro);
        recyclingRub = Math.round((priceRub * 0.7) / 1000) * 1000 - 1000;
      } else {
        priceRub = Math.round(val);
        recyclingRub = Math.round(val * 0.7);
      }
      numGearon = priceRub > 500000 ? 30 : 20;
    }
  }

  if (mNumG && /^\d+$/.test(mNumG[1].trim())) {
    numGearon = parseInt(mNumG[1].trim(), 10);
  }

  if (!strFullPrice) {
    const mStatic = html.match(/Стоимость(?:\s+в\s+салоне|\s+новой)?:\s*([0-9\s]+₽)/);
    if (mStatic) {
      strFullPrice = cleanText(mStatic[1]);
      const digits = strFullPrice.replace(/[^0-9]/g, '');
      if (digits) priceRub = parseInt(digits, 10);
    }
  }

  let cases: { money: string; diamonds: string; donate: string } | null = null;
  if (mGPrice && mGPrice[1].trim()) {
    const parts = mGPrice[1].trim().split('-');
    if (parts.length >= 3) {
      cases = {
        money: parts[0].trim(),
        diamonds: parts[1].trim(),
        donate: parts[2].trim(),
      };
    }
  }

  return {
    priceRaw: strFullPrice || null,
    priceRub,
    recyclingRub,
    gearon: numGearon || cases ? { craftPerPart: numGearon, cases } : null,
  };
}

type IndexTarget = {
  category: ItemCategory;
  url: string;
  thumbnail: string | null;
  name: string;
  dealerKey: string;
};

function parseCarsIndex(html: string): IndexTarget[] {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const results: IndexTarget[] = [];
  doc.querySelectorAll('li.shop4').forEach((li) => {
    const a = li.querySelector('a[href]');
    if (!a) return;
    const href = a.getAttribute('href') ?? '';
    const img = li.querySelector('.carimage img');
    const rawThumb = img?.getAttribute('src') ?? null;
    const thumb = rawThumb && !rawThumb.includes('/car_prev/') ? toAbsoluteMediaUrl(rawThumb) : null;
    const name = cleanText(li.querySelector('.sort-name')?.textContent);
    const hiddenDiv = li.querySelector('div[style*="display: none"], div[style*="display:none"]');
    const dealerKey = cleanText(hiddenDiv?.textContent);
    results.push({
      category: 'car',
      url: href.startsWith('http') ? href : `${BASE_URL}${href}`,
      thumbnail: thumb,
      name,
      dealerKey,
    });
  });
  return results;
}

function parsePublIndex(html: string, category: ItemCategory, prefix: string): IndexTarget[] {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const seen = new Set<string>();
  const results: IndexTarget[] = [];
  doc.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href') ?? '';
    if (!href.includes(prefix) || !/\/\d+-1-0-\d+$/.test(href)) return;
    const fullUrl = href.startsWith('http') ? href : `${BASE_URL}${href}`;
    if (seen.has(fullUrl)) return;
    seen.add(fullUrl);
    results.push({
      category,
      url: fullUrl,
      thumbnail: null,
      name: '',
      dealerKey: '',
    });
  });
  return results;
}

function parseDetailHtml(html: string, target: IndexTarget): CatalogItem {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const name = cleanText(doc.querySelector('.eTitle')?.textContent) || target.name || 'Без названия';

  const images: string[] = [];
  doc.querySelectorAll('.sim-slider-element img').forEach((img) => {
    const src = toAbsoluteMediaUrl(img.getAttribute('src'));
    if (src && !images.includes(src)) images.push(src);
  });

  const pg = parsePriceAndGearon(html);
  const isWeaponOrAmmo = target.category === 'weapon' || target.category === 'ammo';

  const speedTable: SpeedEntry[] = [];
  const speedEl = doc.querySelector('table.cssTableSpeed');
  if (speedEl) {
    const ths = Array.from(speedEl.querySelectorAll('th')).map((th) => cleanText(th.textContent));
    const tds = Array.from(speedEl.querySelectorAll('td')).map((td) => cleanText(td.textContent));
    ths.forEach((label, idx) => {
      const value = tds[idx] ?? '';
      if (label || value) speedTable.push({ label, value });
    });
  }

  let dealership: string | null = null;
  const bodyHtml = doc.body?.innerHTML ?? html;
  const mDealer = bodyHtml.match(/Автосалон:\s*<a[^>]*>([\s\S]*?)<\/a>/i);
  if (mDealer) {
    dealership = cleanText(new DOMParser().parseFromString(mDealer[1], 'text/html').body.textContent);
  } else if (bodyHtml.includes('не продается в автосалонах')) {
    dealership = 'Не продается в автосалонах';
  }

  const isLimited =
    target.url.toLowerCase().includes('/limited/') ||
    target.dealerKey.toLowerCase().includes('limited') ||
    (dealership ?? '').toLowerCase().includes('не продается в автосалонах');

  const fuelConsumption: string[] = [];
  const tuning: string[] = [];
  const kits: string[] = [];
  const kitPhotos: string[] = [];
  const vinyls: VinylItem[] = [];
  const description: string[] = [];

  const eBlock = doc.querySelector('.eBlock');
  if (eBlock) {
    eBlock.querySelectorAll('details a[href]').forEach((a) => {
      const href = toAbsoluteMediaUrl(a.getAttribute('href'));
      if (href && /\.(jpg|jpeg|png|webp)$/i.test(href) && !kitPhotos.includes(href)) {
        kitPhotos.push(href);
      }
    });

    eBlock.querySelectorAll('.cssTableCarSkin.ForHover').forEach((card) => {
      const img = toAbsoluteMediaUrl(card.querySelector('img')?.getAttribute('src'));
      const source = cleanText(card.querySelector('.css_p_title')?.textContent);
      const clone = card.cloneNode(true) as HTMLElement;
      clone.querySelectorAll('img, .css_p_title').forEach((n) => n.remove());
      const vName = cleanText(clone.textContent);
      if (img) vinyls.push({ image: img, name: vName, source });
    });

    const textClone = eBlock.cloneNode(true) as HTMLElement;
    textClone.querySelectorAll('details, .cssCenterCarSkin, script').forEach((n) => n.remove());
    const rawLines = textClone.innerHTML
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .split('\n')
      .map((l) => cleanText(l))
      .filter(Boolean);

    let section: 'general' | 'fuel' | 'tuning' | 'kits' = 'general';
    for (const line of rawLines) {
      const low = line.toLowerCase().replace(/:$/, '');
      if (low === 'расход топлива') {
        section = 'fuel';
        continue;
      }
      if (low === 'тюнинг') {
        section = 'tuning';
        continue;
      }
      if (low === 'комплекты') {
        section = 'kits';
        continue;
      }
      const cleaned = cleanBullet(line);
      if (!cleaned) continue;
      if (section === 'fuel') fuelConsumption.push(cleaned);
      else if (section === 'tuning') tuning.push(cleaned);
      else if (section === 'kits') kits.push(cleaned);
      else description.push(cleaned);
    }
  }

  let rating: CatalogItem['rating'] = null;
  const rVal = doc.querySelector('[id^="entRating"]')?.textContent;
  const rVotes = doc.querySelector('[id^="entRated"]')?.textContent;
  if (rVal && rVotes) {
    rating = { score: parseFloat(rVal), votes: parseInt(rVotes, 10) };
  }

  const slug = target.url.replace(/\/+$/, '').split('/').pop() ?? String(Date.now());

  return {
    id: `${target.category}-${slug}`,
    category: target.category,
    name,
    year: null,
    sourceUrl: target.url,
    thumbnail: target.thumbnail ?? images[0] ?? null,
    images,
    dealerKey: target.dealerKey || null,
    dealership,
    isLimited,
    limitedNote: null,
    priceRaw: pg.priceRaw,
    priceRub: pg.priceRub,
    recyclingRub: isWeaponOrAmmo ? null : pg.recyclingRub,
    speedTable,
    speedNote: null,
    fuelConsumption,
    tuning,
    kits,
    kitPhotos,
    vinyls,
    taxiClass: null,
    parkingNote: cleanText(doc.querySelector('table.cssTableComerce')?.textContent) || null,
    gearon: pg.gearon,
    rating,
    weaponStats: null,
    ammoRef: null,
    shop: null,
    description,
  };
}

export function loadSyncedItems(): CatalogItem[] {
  try {
    const raw = localStorage.getItem(SYNC_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CatalogItem[]) : [];
  } catch {
    return [];
  }
}

export function saveSyncedItems(items: CatalogItem[]): void {
  try {
    localStorage.setItem(SYNC_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore quota errors
  }
}

export function getLastSyncAt(): number | null {
  try {
    const raw = localStorage.getItem(LAST_SYNC_KEY);
    if (!raw) return null;
    const num = Number(raw);
    return Number.isFinite(num) ? num : null;
  } catch {
    return null;
  }
}

export function getAutoSyncEnabled(): boolean {
  try {
    const raw = localStorage.getItem(AUTO_SYNC_KEY);
    return raw === null ? true : raw === 'true';
  } catch {
    return true;
  }
}

export function setAutoSyncEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(AUTO_SYNC_KEY, String(enabled));
  } catch {
    // Ignore storage errors
  }
}

export function shouldRunWeeklySync(): boolean {
  if (!Capacitor.isNativePlatform()) return false;
  if (!getAutoSyncEnabled()) return false;
  if (typeof navigator !== 'undefined' && !navigator.onLine) return false;
  const last = getLastSyncAt();
  if (!last) return true;
  return Date.now() - last >= SEVEN_DAYS_MS;
}

export async function syncCatalogFromSite(
  existingItems: CatalogItem[],
  onProgress?: (progress: SyncProgress) => void
): Promise<SyncResult> {
  onProgress?.({ stage: 'Проверка разделов сайта kekplanet.ru...' });

  const existingUrls = new Set(existingItems.map((i) => i.sourceUrl));

  const [carsHtml, motoHtml, heliHtml, boatHtml, weaponHtml, ammoHtml] = await Promise.all([
    fetchHtml('/index/avtomobili_ccdplanet/0-17'),
    fetchHtml('/publ/mototekhnika/45'),
    fetchHtml('/publ/vertolety/3'),
    fetchHtml('/publ/lodki/4'),
    fetchHtml('/publ/oruzhie/weapons/67'),
    fetchHtml('/publ/patrony/69'),
  ]);

  const targets: IndexTarget[] = [
    ...parseCarsIndex(carsHtml),
    ...parsePublIndex(motoHtml, 'moto', '/publ/mototekhnika/'),
    ...parsePublIndex(heliHtml, 'heli', '/publ/vertolety/'),
    ...parsePublIndex(boatHtml, 'boat', '/publ/lodki/'),
    ...parsePublIndex(weaponHtml, 'weapon', '/publ/oruzhie/weapons/'),
    ...parsePublIndex(ammoHtml, 'ammo', '/publ/patrony/'),
  ];

  const missing = targets.filter((t) => !existingUrls.has(t.url));
  const newItems: CatalogItem[] = [];

  for (let i = 0; i < missing.length; i += 1) {
    const target = missing[i];
    onProgress?.({
      stage: `Загрузка новинок (${i + 1}/${missing.length})...`,
      current: i + 1,
      total: missing.length,
    });
    try {
      const detailHtml = await fetchHtml(target.url);
      newItems.push(parseDetailHtml(detailHtml, target));
    } catch {
      // Skip single failed item without aborting entire sync
    }
  }

  const syncedAt = Date.now();
  try {
    localStorage.setItem(LAST_SYNC_KEY, String(syncedAt));
  } catch {
    // Ignore storage errors
  }

  if (newItems.length > 0) {
    const prevSynced = loadSyncedItems();
    const merged = [...prevSynced, ...newItems];
    saveSyncedItems(merged);
  }

  return {
    addedCount: newItems.length,
    newItems,
    syncedAt,
  };
}
