export type PlateType =
  | 'RUSSIA'
  | 'RUSSIANOFLAG'
  | 'RUSSIANFLAG'
  | 'BY'
  | 'KZ'
  | 'NAME'
  | 'NAMEBLACK';

export type PlateEntry = {
  id: string;
  type: PlateType;
  text: string;
  region: string;
  assignedItemId: string | null;
  note: string;
};

export type GarageEntry = {
  itemId: string;
  note: string;
  addedAt: number;
};

export const PLATE_META: Record<
  PlateType,
  { label: string; image: string; hasRegion: boolean; placeholder: string; regionPlaceholder: string }
> = {
  RUSSIA: {
    label: 'РФ с флагом',
    image: '/media/plates/RUSSIA.png',
    hasRegion: true,
    placeholder: 'А777АА',
    regionPlaceholder: '777',
  },
  RUSSIANFLAG: {
    label: 'РФ флаговый',
    image: '/media/plates/RUSSIANFLAG.png',
    hasRegion: false,
    placeholder: 'А777АА',
    regionPlaceholder: '',
  },
  RUSSIANOFLAG: {
    label: 'РФ без флага',
    image: '/media/plates/RUSSIANOFLAG.png',
    hasRegion: true,
    placeholder: 'А777АА',
    regionPlaceholder: '777',
  },
  BY: {
    label: 'Беларусь (BY)',
    image: '/media/plates/BY.png',
    hasRegion: false,
    placeholder: '7777 AA-7',
    regionPlaceholder: '',
  },
  KZ: {
    label: 'Казахстан (KZ)',
    image: '/media/plates/KZ.png',
    hasRegion: true,
    placeholder: '777 AAA',
    regionPlaceholder: '01',
  },
  NAME: {
    label: 'Именной (белый)',
    image: '/media/plates/NAME.png',
    hasRegion: false,
    placeholder: 'CCDPLANET',
    regionPlaceholder: '',
  },
  NAMEBLACK: {
    label: 'Именной (чёрный)',
    image: '/media/plates/NAMEBLACK.png',
    hasRegion: false,
    placeholder: 'CCDPLANET',
    regionPlaceholder: '',
  },
};
