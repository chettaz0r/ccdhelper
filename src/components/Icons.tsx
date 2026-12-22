type IconProps = {
  size?: number;
};

type GlyphProps = {
  size: number;
  d: string;
  filled?: boolean;
  accent?: boolean;
};

function Glyph({ size, d, filled, accent }: GlyphProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={size <= 16 ? 2.1 : size > 24 ? 1.5 : 1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0, verticalAlign: 'middle', color: accent ? 'var(--accent)' : undefined }}
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

export function CarIcon({ size = 24 }: IconProps) {
  return <Glyph size={size} d="M2 9l3 1 1.7-4Q7.2 5 9 5h6q1.8 0 2.3 1l1.7 4 3-1M5 10l-2 2q-.7.8-.7 2v3q0 1.5 1.5 1.5h16.4q1.5 0 1.5-1.5v-3q0-1.2-.7-2l-2-2M5.5 13.2l3 1m7 0 3-1M5 18.5V20m14-1.5V20" />;
}

export function CompassIcon({ size = 24 }: IconProps) {
  return <Glyph size={size} d="M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM16.3 7.7l-2.6 6-6 2.6 2.6-6Z" />;
}

export function CrosshairIcon({ size = 24 }: IconProps) {
  return <Glyph size={size} d="M19.5 12a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM12 2v5m0 10v5M2 12h5m10 0h5" />;
}

export function BookmarkIcon({ size = 24, filled = false }: IconProps & { filled?: boolean }) {
  return <Glyph size={size} filled={filled} d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-4.5Z" />;
}

export function SearchIcon({ size = 16 }: IconProps) {
  return <Glyph size={size} d="M17.5 10.25a7.25 7.25 0 1 1-14.5 0 7.25 7.25 0 1 1 14.5 0ZM15.5 15.5 21 21" />;
}

export function CloseIcon({ size = 16 }: IconProps) {
  return <Glyph size={size} d="M5 5l14 14M19 5 5 19" />;
}

export function ArrowLeftIcon({ size = 20 }: IconProps) {
  return <Glyph size={size} d="M15.5 5 8.5 12l7 7" />;
}

export function ChevronRightIcon({ size = 16 }: IconProps) {
  return <Glyph size={size} accent d="M8.5 5l7 7-7 7" />;
}

export function GridIcon({ size = 18 }: IconProps) {
  return <Glyph size={size} d="M4.5 3h4q1.5 0 1.5 1.5v4q0 1.5-1.5 1.5h-4Q3 10 3 8.5v-4q0-1.5 1.5-1.5ZM4.5 14h4q1.5 0 1.5 1.5v4q0 1.5-1.5 1.5h-4Q3 21 3 19.5v-4q0-1.5 1.5-1.5ZM15.5 3h4q1.5 0 1.5 1.5v4q0 1.5-1.5 1.5h-4Q14 10 14 8.5v-4q0-1.5 1.5-1.5ZM15.5 14h4q1.5 0 1.5 1.5v4q0 1.5-1.5 1.5h-4Q14 21 14 19.5v-4q0-1.5 1.5-1.5Z" />;
}

export function InfoIcon({ size = 18 }: IconProps) {
  return <Glyph size={size} d="M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM12 11.5V17M12 7.3v.4" />;
}

export function SlidersIcon({ size = 18 }: IconProps) {
  return <Glyph size={size} d="M3 7h8m5 0h5M3 17h5m5 0h8M16 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM13 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z" />;
}

export function ScaleIcon({ size = 18 }: IconProps) {
  return <Glyph size={size} d="M12 3v18M5 6h14M5 6l-3 9a3.3 3.3 0 0 0 6 0ZM19 6l-3 9a3.3 3.3 0 0 0 6 0Z" />;
}

export function TrophyIcon({ size = 18 }: IconProps) {
  return <Glyph size={size} d="M6.5 3h11v6a5.5 5.5 0 0 1-11 0ZM6.5 5H2.7Q2.7 12 7.5 12m10-7h3.8q0 7-4.8 7M12 14.5V21m-5 0h10" />;
}

export function MenuIcon({ size = 20 }: IconProps) {
  return <Glyph size={size} d="M3 6h18M3 12h18M7 18h14" />;
}

export function GarageIcon({ size = 18 }: IconProps) {
  return <Glyph size={size} d="M2.5 20V8l9.5-5 9.5 5v12M6 20V10h12v10M6 14h12M6 18h12" />;
}

export function PlateIcon({ size = 18 }: IconProps) {
  return <Glyph size={size} d="M4 5.5h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM16 6v12M6 12h6" />;
}

export function WrenchIcon({ size = 18 }: IconProps) {
  return <Glyph size={size} d="M16.8 3.2a6 6 0 0 0-7.5 7.5L3.6 16.4a2.83 2.83 0 0 0 4 4l5.7-5.7a6 6 0 0 0 7.5-7.5l-4 4-4-4Z" />;
}

export function HistoryIcon({ size = 18 }: IconProps) {
  return <Glyph size={size} d="M3 4v5h5M3.3 9a9.1 9.1 0 1 1 .3 7M12 7v5l3.5 2" />;
}

export function PlusIcon({ size = 18 }: IconProps) {
  return <Glyph size={size} d="M4 12h16M12 4v16" />;
}

export function MinusIcon({ size = 18 }: IconProps) {
  return <Glyph size={size} d="M4 12h16" />;
}

export function CrownIcon({ size = 40 }: IconProps) {
  return <Glyph size={size} d="M4.5 16 2 6l5.5 4L12 3l4.5 7L22 6l-2.5 10ZM5 20h14" />;
}

export function TruckIcon({ size = 40 }: IconProps) {
  return <Glyph size={size} d="M2 17V5h12v12H9m-7 0h2m10-9h4l4 5v4h-1.5m-6.5 0h1.5M9 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM20.5 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z" />;
}

export function DiamondIcon({ size = 40 }: IconProps) {
  return <Glyph size={size} d="M2 9l5-5h10l5 5-10 12ZM2 9h20M10 4 8 9l4 12 4-12-2-5" />;
}
