type IconProps = {
  size?: number;
};

export function CarIcon({ size = 24 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" role="img">
      <path d="M4 17H2.5v-5l2.5-6h14l2.5 6v5H20" />
      <circle cx="7.5" cy="17.5" r="2.25" />
      <circle cx="16.5" cy="17.5" r="2.25" />
      <path d="M10 17h4" />
      <path d="M2.5 12h19" />
    </svg>
  );
}

export function CompassIcon({ size = 24 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" role="img">
      <circle cx="12" cy="12" r="9" />
      <polygon points="15.8 8.2 13.6 13.6 8.2 15.8 10.4 10.4 15.8 8.2" />
    </svg>
  );
}

export function CrosshairIcon({ size = 24 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" role="img">
      <circle cx="12" cy="12" r="7.5" />
      <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
    </svg>
  );
}

export function BookmarkIcon({ size = 24, filled = false }: IconProps & { filled?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      role="img"
    >
      <path d="M6 4h12v17l-6-3.8L6 21V4z" />
    </svg>
  );
}

export function SearchIcon({ size = 16 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" aria-hidden="true" role="img">
      <circle cx="7" cy="7" r="4.5" />
      <path d="M10.5 10.5L14 14" />
    </svg>
  );
}

export function CloseIcon({ size = 16 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" aria-hidden="true" role="img">
      <path d="M12.5 3.5L3.5 12.5M3.5 3.5l9 9" />
    </svg>
  );
}

export function ArrowLeftIcon({ size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" role="img">
      <path d="M12.5 15L7.5 10l5-5" />
    </svg>
  );
}

export function ChevronRightIcon({ size = 16 }: IconProps) {
  return (
    <svg
      width="0.63em"
      height="1em"
      style={{ fontSize: size, color: 'var(--accent)' }}
      viewBox="0 0 10 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      role="img"
    >
      <path d="M2 2l6 6-6 6" />
    </svg>
  );
}

export function GridIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" aria-hidden="true" role="img">
      <rect x="2.5" y="2.5" width="6" height="6" rx="1" />
      <rect x="11.5" y="2.5" width="6" height="6" rx="1" />
      <rect x="2.5" y="11.5" width="6" height="6" rx="1" />
      <rect x="11.5" y="11.5" width="6" height="6" rx="1" />
    </svg>
  );
}

export function InfoIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" aria-hidden="true" role="img">
      <circle cx="10" cy="10" r="7.5" />
      <path d="M10 13.5V9.5" />
      <circle cx="10" cy="6.7" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function SlidersIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" aria-hidden="true" role="img">
      <path d="M3 5h14M3 10h14M3 15h14" />
      <rect x="5.5" y="3.5" width="3" height="3" rx="0.5" fill="var(--surface-input)" />
      <rect x="12" y="8.5" width="3" height="3" rx="0.5" fill="var(--surface-input)" />
      <rect x="7.5" y="13.5" width="3" height="3" rx="0.5" fill="var(--surface-input)" />
    </svg>
  );
}

export function ScaleIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" role="img">
      <path d="M10 2.5v15M4 6h12M2.5 11.5l1.5-5 1.5 5a1.5 1.5 0 0 1-3 0zM14.5 11.5l1.5-5 1.5 5a1.5 1.5 0 0 1-3 0z" />
    </svg>
  );
}

export function TrophyIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" role="img">
      <path d="M6.5 17.5h7M10 14v3.5M5.5 3.5h9v5a4.5 4.5 0 0 1-9 0v-5z" />
      <path d="M5.5 5H3v2a2.5 2.5 0 0 0 2.5 2.5M14.5 5H17v2a2.5 2.5 0 0 1-2.5 2.5" />
    </svg>
  );
}

export function MenuIcon({ size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" aria-hidden="true" role="img">
      <path d="M3 5.5h14M3 10h14M6 14.5h11" />
    </svg>
  );
}

export function GarageIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" role="img">
      <path d="M2.5 8.5L10 3l7.5 5.5V17h-2.5v-6.5h-10V17H2.5V8.5z" />
      <path d="M7.5 13h5M7.5 15.5h5" />
    </svg>
  );
}

export function PlateIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" aria-hidden="true" role="img">
      <rect x="2" y="5.5" width="16" height="9" rx="1" />
      <path d="M14 5.5v9M5 10h6" />
    </svg>
  );
}

export function WrenchIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" role="img">
      <path d="M13.5 3.5a4 4 0 0 0-4.9 5.3L3.5 13.9 6.1 16.5l5.1-5.1a4 4 0 0 0 5.3-4.9l-2.4 2.4-2.1-2.1 1.5-3.3z" />
    </svg>
  );
}

export function HistoryIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" aria-hidden="true" role="img">
      <circle cx="10" cy="10" r="7" />
      <path d="M10 6.5V10l2.5 2" />
    </svg>
  );
}
