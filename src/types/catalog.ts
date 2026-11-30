export type ItemCategory = 'car' | 'moto' | 'heli' | 'boat' | 'weapon' | 'ammo';

export type SpeedEntry = {
  label: string;
  value: string;
};

export type VinylItem = {
  image: string;
  name: string;
  source: string;
};

export type GearonCases = {
  money: string;
  diamonds: string;
  donate: string;
};

export type GearonInfo = {
  craftPerPart: number | null;
  cases: GearonCases | null;
};

export type RatingInfo = {
  score: number;
  votes: number;
};

export type AmmoRef = {
  url: string;
  name: string;
  image: string | null;
};

export type CatalogItem = {
  id: string;
  category: ItemCategory;
  name: string;
  year: string | null;
  sourceUrl: string;
  thumbnail: string | null;
  images: string[];
  dealerKey: string | null;
  dealership: string | null;
  isLimited: boolean;
  limitedNote: string | null;
  priceRaw: string | null;
  priceRub: number | null;
  recyclingRub: number | null;
  speedTable: SpeedEntry[];
  speedNote: string | null;
  fuelConsumption: string[];
  tuning: string[];
  kits: string[];
  kitPhotos: string[];
  vinyls: VinylItem[];
  taxiClass: string | null;
  parkingNote: string | null;
  gearon: GearonInfo | null;
  rating: RatingInfo | null;
  weaponStats: string | null;
  ammoRef: AmmoRef | null;
  shop: string | null;
  description: string[];
};

export type MainTab = 'cars' | 'transport' | 'arsenal' | 'favorites';

export type SortOption = 'name-asc' | 'price-asc' | 'price-desc' | 'speed-desc' | 'rating-desc';
