import { PLATE_META, type PlateType } from '../types/garage';

type LicensePlateProps = {
  type: PlateType;
  text: string;
  region?: string;
  className?: string;
};

export function LicensePlate({
  type,
  text,
  region = '',
  className = '',
}: LicensePlateProps) {
  const meta = PLATE_META[type];
  const displayText = (text || meta.placeholder).toUpperCase();
  const displayRegion = (region || meta.regionPlaceholder).toUpperCase();
  const isDark = type === 'NAMEBLACK';
  const fill = isDark ? '#ffffff' : '#111111';

  const isRussianPlate =
    type === 'RUSSIA' || type === 'RUSSIANOFLAG' || type === 'RUSSIANFLAG';

  const getMainLayout = () => {
    switch (type) {
      case 'RUSSIA':
      case 'RUSSIANOFLAG':
      case 'RUSSIANFLAG':
        return { x: 184, y: 78, size: displayText.length > 7 ? 42 : 50 };
      case 'BY':
        return { x: 266, y: 66, size: displayText.length > 9 ? 40 : 48 };
      case 'KZ':
        return { x: 204, y: 66, size: displayText.length > 8 ? 40 : 48 };
      case 'NAME':
      case 'NAMEBLACK':
        return {
          x: 235,
          y: 66,
          size: displayText.length > 10 ? 36 : displayText.length > 7 ? 44 : 52,
        };
    }
  };

  const main = getMainLayout();
  const compactRussian = displayText.replace(/\s+/g, '');
  const russianTokens = compactRussian.match(/[0-9]+|[^0-9]+/g) ?? [
    compactRussian,
  ];
  const russianDigitSize = compactRussian.length > 6 ? 72 : 84;
  const russianLetterSize = compactRussian.length > 6 ? 52 : 60;

  return (
    <svg
      viewBox="0 0 470 100"
      className={className ? `license-plate ${className}` : 'license-plate'}
      role="img"
      aria-label={`Номер ${displayText}${meta.hasRegion && displayRegion ? ` ${displayRegion}` : ''}`}
    >
      <image
        href={meta.image}
        x="0"
        y="0"
        width="470"
        height="100"
        preserveAspectRatio="none"
      />
      {isRussianPlate ? (
        <text
          x="0"
          y="0"
          transform="translate(185, 83) scale(0.88, 1.12)"
          textAnchor="middle"
          fill={fill}
          fontFamily="var(--font-display), sans-serif"
          fontWeight="800"
          letterSpacing="3"
        >
          {russianTokens.map((token, idx) => (
            <tspan
              key={`${idx}-${token}`}
              fontSize={/^\d+$/.test(token) ? russianDigitSize : russianLetterSize}
            >
              {token}
            </tspan>
          ))}
        </text>
      ) : (
        <text
          x={main.x}
          y={main.y}
          textAnchor="middle"
          fill={fill}
          fontFamily="var(--font-display), sans-serif"
          fontWeight="800"
          fontSize={main.size}
          letterSpacing="1.5"
        >
          {displayText}
        </text>
      )}

      {type === 'RUSSIA' || type === 'RUSSIANOFLAG' ? (
        <text
          x="0"
          y="0"
          transform="translate(401, 58) scale(0.86, 1.12)"
          textAnchor="middle"
          fill={fill}
          fontFamily="var(--font-display), sans-serif"
          fontWeight="800"
          letterSpacing="1"
          fontSize={displayRegion.length > 2 ? 50 : 56}
        >
          {displayRegion}
        </text>
      ) : null}

      {type === 'KZ' ? (
        <text
          x="412"
          y="66"
          textAnchor="middle"
          fill={fill}
          fontFamily="var(--font-display), sans-serif"
          fontWeight="800"
          fontSize="48"
        >
          {displayRegion}
        </text>
      ) : null}
    </svg>
  );
}
