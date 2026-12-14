import { useId } from "react";

/**
 * BYObio logo mark: a geometric lowercase "b" with a dot — the "b" for bio,
 * the dot for the person behind it. Rendered at any size from one 64×64 grid.
 *
 * Keep in sync with public/icon.svg (the favicon), which uses the same paths.
 */
export function LogoMark({
  size = 28,
  bg,
  fg = "#ffffff",
  accent = "#a78bfa",
  title,
}: {
  size?: number;
  /** Solid background colour. Omit for the default dark gradient. */
  bg?: string;
  fg?: string;
  accent?: string;
  title?: string;
}) {
  const gradId = `byobio-g-${useId().replace(/:/g, "")}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      style={{ flexShrink: 0, display: "block" }}
    >
      {title && <title>{title}</title>}
      {!bg && (
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#3f3f46" />
            <stop offset="1" stopColor="#09090b" />
          </linearGradient>
        </defs>
      )}
      <rect width="64" height="64" rx="16" fill={bg ?? `url(#${gradId})`} />
      <path
        d="M20 13v27a11 11 0 1 0 11-11h-3.5"
        stroke={fg}
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="44" cy="17" r="4.5" fill={accent} />
    </svg>
  );
}
