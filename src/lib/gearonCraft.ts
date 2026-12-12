export type GearonMaterialId =
  | 'scrapmetal'
  | 'chip'
  | 'nut'
  | 'pipe'
  | 'fun'
  | 'brakepad'
  | 'spring';

export type GearonMaterial = {
  id: GearonMaterialId;
  name: string;
  icon: string;
};

export const GEARON_MATERIALS: Record<GearonMaterialId, GearonMaterial> = {
  scrapmetal: {
    id: 'scrapmetal',
    name: 'Металлолом',
    icon: '/media/gearon/mat_scrapmetal.png',
  },
  chip: {
    id: 'chip',
    name: 'Микросхемы',
    icon: '/media/gearon/mat_chip.png',
  },
  nut: {
    id: 'nut',
    name: 'Гайки',
    icon: '/media/gearon/mat_nut.png',
  },
  pipe: {
    id: 'pipe',
    name: 'Трубы',
    icon: '/media/gearon/mat_pipe.png',
  },
  fun: {
    id: 'fun',
    name: 'Вентиляторы',
    icon: '/media/gearon/mat_fun.png',
  },
  brakepad: {
    id: 'brakepad',
    name: 'Колодки',
    icon: '/media/gearon/mat_brakepad.png',
  },
  spring: {
    id: 'spring',
    name: 'Пружины',
    icon: '/media/gearon/mat_spring.png',
  },
};

export type GearonPartId =
  | 'engine'
  | 'supercharging'
  | 'exchaust'
  | 'cooler'
  | 'ignition'
  | 'brake'
  | 'suspension';

export type GearonPart = {
  id: GearonPartId;
  name: string;
  icon: string;
  materials: [GearonMaterialId, GearonMaterialId];
};

export const GEARON_PARTS: GearonPart[] = [
  {
    id: 'engine',
    name: 'Поршни',
    icon: '/media/gearon/engine120.png',
    materials: ['scrapmetal', 'chip'],
  },
  {
    id: 'supercharging',
    name: 'Турбонаддув',
    icon: '/media/gearon/supercharging120.png',
    materials: ['scrapmetal', 'nut'],
  },
  {
    id: 'exchaust',
    name: 'Выхлоп',
    icon: '/media/gearon/exchaust120.png',
    materials: ['scrapmetal', 'pipe'],
  },
  {
    id: 'cooler',
    name: 'Охлаждение',
    icon: '/media/gearon/cooler120.png',
    materials: ['fun', 'pipe'],
  },
  {
    id: 'ignition',
    name: 'Зажигание',
    icon: '/media/gearon/ignition120.png',
    materials: ['nut', 'chip'],
  },
  {
    id: 'brake',
    name: 'Тормоза',
    icon: '/media/gearon/brake120.png',
    materials: ['scrapmetal', 'brakepad'],
  },
  {
    id: 'suspension',
    name: 'Подвеска',
    icon: '/media/gearon/suspension120.png',
    materials: ['spring', 'nut'],
  },
];

export function computeGearonMaterialTotals(
  selectedPartIds: GearonPartId[],
  craftPerPart: number | null
): { material: GearonMaterial; count: number | null; partsCount: number }[] {
  const counts = new Map<GearonMaterialId, number>();
  const selectedSet = new Set(selectedPartIds);

  for (const part of GEARON_PARTS) {
    if (!selectedSet.has(part.id)) continue;
    for (const matId of part.materials) {
      counts.set(matId, (counts.get(matId) ?? 0) + 1);
    }
  }

  return (Object.keys(GEARON_MATERIALS) as GearonMaterialId[])
    .map((matId) => {
      const partsCount = counts.get(matId) ?? 0;
      return {
        material: GEARON_MATERIALS[matId],
        partsCount,
        count: craftPerPart !== null ? partsCount * craftPerPart : null,
      };
    })
    .filter((row) => row.partsCount > 0)
    .sort((a, b) => b.partsCount - a.partsCount);
}
