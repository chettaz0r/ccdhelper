import {
  computeGearonMaterialTotals,
  GEARON_MATERIALS,
  GEARON_PARTS,
  type GearonPartId,
} from '../lib/gearonCraft';

type GearonCraftSectionProps = {
  craftPerPart: number | null;
  selectedParts?: GearonPartId[];
  onTogglePart?: (id: GearonPartId) => void;
};

const ALL_PART_IDS: GearonPartId[] = GEARON_PARTS.map((p) => p.id);

export function GearonCraftSection({
  craftPerPart,
  selectedParts,
  onTogglePart,
}: GearonCraftSectionProps) {
  const activeIds = selectedParts ?? ALL_PART_IDS;
  const activeSet = new Set(activeIds);
  const totals = computeGearonMaterialTotals(activeIds, craftPerPart);

  return (
    <div className="gearon-craft">
      <div className="gearon-parts-grid">
        {GEARON_PARTS.map((part) => {
          const isSelected = activeSet.has(part.id);
          const interactive = Boolean(onTogglePart);
          const Tag = interactive ? 'button' : 'div';
          return (
            <Tag
              key={part.id}
              {...(interactive
                ? {
                    type: 'button' as const,
                    'aria-pressed': isSelected,
                    onClick: () => onTogglePart?.(part.id),
                  }
                : {})}
              className={
                isSelected ? 'gearon-part-card gearon-part-card--active' : 'gearon-part-card'
              }
            >
              <div className="gearon-part-card__head">
                <img
                  src={part.icon}
                  alt={part.name}
                  width={36}
                  height={36}
                  className="gearon-part-card__icon"
                  loading="lazy"
                />
                <span className="gearon-part-card__name">{part.name}</span>
              </div>
              <div className="gearon-part-card__mats">
                {part.materials.map((matId) => {
                  const mat = GEARON_MATERIALS[matId];
                  return (
                    <div key={matId} className="gearon-mat-pill">
                      <img
                        src={mat.icon}
                        alt=""
                        width={20}
                        height={20}
                        className="gearon-mat-pill__icon"
                        loading="lazy"
                      />
                      <span className="gearon-mat-pill__name">{mat.name}</span>
                      {craftPerPart !== null ? (
                        <span className="gearon-mat-pill__qty">×{craftPerPart}</span>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </Tag>
          );
        })}
      </div>

      {totals.length > 0 ? (
        <div className="gearon-totals">
          <div className="gearon-totals__title">
            {selectedParts
              ? `Итого материалов (выбрано деталей: ${activeIds.length})`
              : 'Итого материалов на все 7 деталей'}
          </div>
          <div className="gearon-totals__grid">
            {totals.map(({ material, count, partsCount }) => (
              <div key={material.id} className="gearon-total-chip">
                <img
                  src={material.icon}
                  alt=""
                  width={20}
                  height={20}
                  className="gearon-mat-pill__icon"
                  loading="lazy"
                />
                <span>{material.name}</span>
                <span className="gearon-total-chip__qty">
                  {count !== null ? `${count} шт.` : `${partsCount} дет.`}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
