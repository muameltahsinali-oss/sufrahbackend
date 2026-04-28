/**
 * Inline SVG icons used in the Sections panel + Add drawer.
 * 16x16, currentColor, no external deps. Keep the visual language consistent
 * with the rest of the dashboard (lucide-style 1.75 stroke, rounded joins).
 */

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

export function HeroIcon(props) {
  return (
    <svg {...base} {...props} aria-hidden>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M3 10h18" />
      <path d="M8 16v4" />
      <path d="M16 16v4" />
    </svg>
  );
}

export function GridIcon(props) {
  return (
    <svg {...base} {...props} aria-hidden>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

export function FooterIcon(props) {
  return (
    <svg {...base} {...props} aria-hidden>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 16h18" />
      <path d="M7 19h2" />
      <path d="M11 19h6" />
    </svg>
  );
}

export function MegaphoneIcon(props) {
  return (
    <svg {...base} {...props} aria-hidden>
      <path d="M3 11v2a2 2 0 0 0 2 2h2l8 4V5L7 9H5a2 2 0 0 0-2 2Z" />
      <path d="M19 8a4 4 0 0 1 0 8" />
      <path d="M9 15v4" />
    </svg>
  );
}

export function StarIcon(props) {
  return (
    <svg {...base} {...props} aria-hidden>
      <path d="M12 3.5l2.6 5.3 5.9.85-4.25 4.15 1 5.85L12 16.9l-5.25 2.75 1-5.85L3.5 9.65l5.9-.85L12 3.5Z" />
    </svg>
  );
}

export function ImageIcon(props) {
  return (
    <svg {...base} {...props} aria-hidden>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="8.5" cy="9.5" r="1.5" />
      <path d="m21 16-5-5L5 21" />
    </svg>
  );
}

export function QuoteIcon(props) {
  return (
    <svg {...base} {...props} aria-hidden>
      <path d="M7 7h4v4H7a4 4 0 0 1 4-4V5a6 6 0 0 0-6 6v6h6V7Z" />
      <path d="M15 7h4v4h-4a4 4 0 0 1 4-4V5a6 6 0 0 0-6 6v6h6V7Z" />
    </svg>
  );
}

export function SpaceIcon(props) {
  return (
    <svg {...base} {...props} aria-hidden>
      <path d="M5 7h14" />
      <path d="M5 12h14" strokeDasharray="3 3" />
      <path d="M5 17h14" />
    </svg>
  );
}

const ICONS = {
  hero: HeroIcon,
  grid: GridIcon,
  footer: FooterIcon,
  megaphone: MegaphoneIcon,
  star: StarIcon,
  image: ImageIcon,
  quote: QuoteIcon,
  space: SpaceIcon,
};

/** Render an icon by id (one of the 8 keys above). Falls back to the grid icon. */
export function SectionIcon({ name, className = "h-4 w-4", ...rest }) {
  const Cmp = ICONS[String(name || "").toLowerCase()] || GridIcon;
  return <Cmp className={className} {...rest} />;
}

export default SectionIcon;
