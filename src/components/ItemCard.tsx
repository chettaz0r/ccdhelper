import { formatRubles, getCategoryLabel, getDisplaySpeed } from '../lib/format';
import type { CatalogItem } from '../types/catalog';
import type { PlateEntry } from '../types/garage';
import { LicensePlate } from './LicensePlate';

type ItemCardProps = {
  item: CatalogItem;
  plate?: PlateEntry | null;
  isInGarage?: boolean;
  onSelect: (item: CatalogItem) => void;
};

export function ItemCard({ item, plate, isInGarage, onSelect }: ItemCardProps) {
  const imageSrc = item.thumbnail ?? item.images[0] ?? '';
  const speedText = getDisplaySpeed(item);
  const isContain = item.category === 'weapon' || item.category === 'ammo';
  const isCutout = !isContain && (imageSrc.endsWith('.webp') || imageSrc.endsWith('.png'));

  const imgClass = isContain
    ? 'item-card__img item-card__img--contain'
    : isCutout
      ? 'item-card__img item-card__img--cutout'
      : 'item-card__img';

  return (
    <li>
      <button
        type="button"
        className="item-card"
        onClick={() => onSelect(item)}
      >
        <div className="item-card__media">
          {imageSrc ? (
            <img
              className={imgClass}
              src={imageSrc}
              alt={item.name}
              loading="lazy"
              decoding="async"
              width={320}
              height={200}
            />
          ) : null}
          <div className="item-card__badge-row">
            <div style={{ display: 'flex', gap: 4 }}>
              {item.isLimited ? (
                <span className="badge badge--limited">Лимитированный</span>
              ) : null}
              {isInGarage ? (
                <span className="badge badge--accent">В гараже</span>
              ) : null}
            </div>
            {item.rating ? (
              <span className="badge">{item.rating.score.toFixed(1)}</span>
            ) : null}
          </div>
          {plate ? (
            <div className="item-card__plate-overlay">
              <LicensePlate
                type={plate.type}
                text={plate.text}
                region={plate.region}
                className="license-plate--card"
              />
            </div>
          ) : null}
        </div>

        <div className="item-card__body">
          <div className="item-card__head">
            <h2 className="item-card__title">{item.name}</h2>
            {item.year ? <span className="item-card__year">{item.year}</span> : null}
          </div>

          <div className="item-card__meta">
            {item.dealership ?? item.shop ?? getCategoryLabel(item.category)}
          </div>

          {(item.vinyls.length > 0 || item.kits.length > 0 || item.weaponStats) ? (
            <div className="item-card__tags">
              {item.kits.length > 0 ? (
                <span className="micro-tag">Комплекты: {item.kits.length}</span>
              ) : null}
              {item.vinyls.length > 0 ? (
                <span className="micro-tag">Винилы: {item.vinyls.length}</span>
              ) : null}
              {item.weaponStats ? (
                <span className="micro-tag">{item.weaponStats.replace(/\n/g, ' · ')}</span>
              ) : null}
            </div>
          ) : null}

          <div className="item-card__stats">
            <span className="item-card__price">
              {item.priceRaw ?? formatRubles(item.priceRub)}
            </span>
            {speedText ? (
              <span className="item-card__speed">{speedText}</span>
            ) : null}
          </div>
        </div>
      </button>
    </li>
  );
}
