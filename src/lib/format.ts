import type { CatalogItem, SortOption } from '../types/catalog';

export function formatRubles(amount: number | null): string {
  if (amount === null || Number.isNaN(amount)) return '—';
  return `${amount.toLocaleString('ru-RU')} ₽`;
}

export function extractMaxSpeed(item: CatalogItem): number {
  let maxSpeed = 0;
  for (const row of item.speedTable) {
    const match = row.value.match(/(\d+)/);
    if (match) {
      const val = parseInt(match[1], 10);
      if (val > maxSpeed) maxSpeed = val;
    }
  }
  if (maxSpeed === 0 && item.speedNote) {
    const match = item.speedNote.match(/(\d+)\s*км\/ч/);
    if (match) maxSpeed = parseInt(match[1], 10);
  }
  return maxSpeed;
}

export function getDisplaySpeed(item: CatalogItem): string | null {
  if (item.speedTable.length > 0) {
    const last = item.speedTable[item.speedTable.length - 1];
    const first = item.speedTable[0];
    if (last.value !== first.value) {
      return `${first.value} → ${last.value}`;
    }
    return first.value;
  }
  if (item.speedNote) {
    const match = item.speedNote.match(/(\d+\s*км\/ч)/);
    if (match) return match[1];
  }
  return null;
}

export function getCategoryLabel(category: CatalogItem['category']): string {
  switch (category) {
    case 'car':
      return 'Автомобиль';
    case 'moto':
      return 'Мототехника';
    case 'heli':
      return 'Вертолёт';
    case 'boat':
      return 'Водный транспорт';
    case 'weapon':
      return 'Оружие';
    case 'ammo':
      return 'Патроны';
  }
}

export function sortCatalogItems(items: CatalogItem[], sort: SortOption): CatalogItem[] {
  const copy = [...items];
  switch (sort) {
    case 'name-asc':
      return copy.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
    case 'price-asc':
      return copy.sort((a, b) => (a.priceRub ?? Number.MAX_SAFE_INTEGER) - (b.priceRub ?? Number.MAX_SAFE_INTEGER));
    case 'price-desc':
      return copy.sort((a, b) => (b.priceRub ?? -1) - (a.priceRub ?? -1));
    case 'speed-desc':
      return copy.sort((a, b) => extractMaxSpeed(b) - extractMaxSpeed(a));
    case 'rating-desc':
      return copy.sort((a, b) => (b.rating?.score ?? 0) - (a.rating?.score ?? 0));
  }
}
