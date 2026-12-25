import React from "react";

interface Math3DIconProps {
  kind: string;
  size?: number;
  className?: string;
}

/**
 * Tactile 3D-shaded SVG object icons with radial lighting, specular highlights,
 * and depth shadows — replaces flat OS emojis across Math Foundation & Class cards.
 */
export const Math3DIcon: React.FC<Math3DIconProps> = ({ kind, size = 44, className = "" }) => {
  const id = `m3d-${kind.replace(/[^a-z0-9]/gi, "")}`;

  const renderArtwork = () => {
    switch (kind) {
      case "big-small":
      case "nursery":
        // 3D Sculpted Elephant Head
        return (
          <g>
            <defs>
              <radialGradient id={`${id}-ele`} cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#cbd5e1" />
                <stop offset="60%" stopColor="#64748b" />
                <stop offset="100%" stopColor="#334155" />
              </radialGradient>
            </defs>
            <ellipse cx="16" cy="30" rx="11" ry="15" fill={`url(#${id}-ele)`} />
            <ellipse cx="48" cy="30" rx="11" ry="15" fill={`url(#${id}-ele)`} />
            <ellipse cx="16" cy="31" rx="6" ry="9" fill="#f9a8d4" opacity="0.7" />
            <ellipse cx="48" cy="31" rx="6" ry="9" fill="#f9a8d4" opacity="0.7" />
            <circle cx="32" cy="28" r="15" fill={`url(#${id}-ele)`} />
            <path d="M28 34 Q32 52 38 48" stroke="#475569" strokeWidth="7" strokeLinecap="round" fill="none" />
            <circle cx="26" cy="25" r="2.6" fill="#0f172a" />
            <circle cx="38" cy="25" r="2.6" fill="#0f172a" />
            <circle cx="25" cy="24" r="1" fill="#ffffff" />
            <circle cx="37" cy="24" r="1" fill="#ffffff" />
          </g>
        );

      case "tall-short":
        // 3D Layered Pine Tree
        return (
          <g>
            <defs>
              <linearGradient id={`${id}-tree`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#4ade80" />
                <stop offset="65%" stopColor="#16a34a" />
                <stop offset="100%" stopColor="#14532d" />
              </linearGradient>
            </defs>
            <rect x="28" y="44" width="8" height="12" rx="2" fill="#78350f" />
            <polygon points="32,8 50,28 14,28" fill={`url(#${id}-tree)`} />
            <polygon points="32,18 53,38 11,38" fill={`url(#${id}-tree)`} />
            <polygon points="32,28 55,48 9,48" fill={`url(#${id}-tree)`} />
          </g>
        );

      case "long-short":
        // 3D Wooden Pencil
        return (
          <g transform="rotate(-35 32 32)">
            <defs>
              <linearGradient id={`${id}-pen`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#fde047" />
                <stop offset="55%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#b45309" />
              </linearGradient>
            </defs>
            <rect x="12" y="25" width="34" height="14" rx="2" fill={`url(#${id}-pen)`} />
            <polygon points="46,25 58,32 46,39" fill="#fde68a" />
            <polygon points="53,29 58,32 53,35" fill="#1e293b" />
            <rect x="6" y="25" width="8" height="14" rx="3" fill="#f472b6" />
          </g>
        );

      case "heavy-light":
      case "class-6":
        // 3D Balance Scale
        return (
          <g>
            <polygon points="32,24 44,54 20,54" fill="#2563eb" />
            <rect x="8" y="22" width="48" height="6" rx="3" transform="rotate(10 32 25)" fill="#b45309" />
            <circle cx="16" cy="18" r="7" fill="#475569" />
            <rect x="44" y="18" width="10" height="10" rx="2" fill="#fbbf24" />
          </g>
        );

      case "more-less":
      case "one-many":
      case "same-different":
      case "near-far":
        // 3D Glossy Red Apple
        return (
          <g>
            <defs>
              <radialGradient id={`${id}-app`} cx="32%" cy="28%" r="70%">
                <stop offset="0%" stopColor="#fca5a5" />
                <stop offset="40%" stopColor="#ef4444" />
                <stop offset="100%" stopColor="#991b1b" />
              </radialGradient>
            </defs>
            <path d="M32 18 C20 14, 10 24, 13 38 C15 50, 24 55, 32 51 C40 55, 49 50, 51 38 C54 24, 44 14, 32 18 Z" fill={`url(#${id}-app)`} />
            <ellipse cx="23" cy="28" rx="4" ry="7" fill="#ffffff" opacity="0.35" transform="rotate(-18 23 28)" />
            <rect x="30" y="9" width="4" height="10" rx="2" fill="#78350f" />
            <ellipse cx="40" cy="13" rx="7" ry="4" fill="#22c55e" transform="rotate(-20 40 13)" />
          </g>
        );

      case "full-empty":
        // 3D Glass of Blue Water
        return (
          <g>
            <defs>
              <linearGradient id={`${id}-wat`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="50%" stopColor="#0284c7" />
                <stop offset="100%" stopColor="#0369a1" />
              </linearGradient>
            </defs>
            <path d="M16 14 L48 14 L44 54 L20 54 Z" fill="#e0f2fe" stroke="#7dd3fc" strokeWidth="2.5" />
            <path d="M18 24 L46 24 L43 52 L21 52 Z" fill={`url(#${id}-wat)`} />
            <ellipse cx="32" cy="24" rx="14" ry="3.5" fill="#7dd3fc" />
          </g>
        );

      case "inside-outside":
      case "sorting-3d":
      case "grouping-3d":
        // 3D Wooden Toy Box with Red Sphere
        return (
          <g>
            <rect x="12" y="26" width="40" height="28" rx="4" fill="#d97706" stroke="#92400e" strokeWidth="2" />
            <circle cx="32" cy="24" r="11" fill="#ef4444" />
            <circle cx="28" cy="20" r="3" fill="#ffffff" opacity="0.45" />
            <rect x="12" y="34" width="40" height="20" rx="3" fill="#b45309" opacity="0.88" />
          </g>
        );

      case "up-down":
        // 3D Glossy Floating Balloon
        return (
          <g>
            <defs>
              <radialGradient id={`${id}-bal`} cx="35%" cy="28%" r="68%">
                <stop offset="0%" stopColor="#fda4af" />
                <stop offset="45%" stopColor="#f43f5e" />
                <stop offset="100%" stopColor="#9f1239" />
              </radialGradient>
            </defs>
            <ellipse cx="32" cy="25" rx="16" ry="19" fill={`url(#${id}-bal)`} />
            <ellipse cx="25" cy="18" rx="3.5" ry="6" fill="#ffffff" opacity="0.4" transform="rotate(-15 25 18)" />
            <path d="M32 44 Q36 52 30 58" stroke="#64748b" strokeWidth="2.5" fill="none" />
          </g>
        );

      case "shapes-3":
      case "shape-matching":
      case "class-4":
      case "class-7":
        // 3D Geometric Solids Trio
        return (
          <g>
            <circle cx="22" cy="36" r="13" fill="#ec4899" />
            <rect x="30" y="26" width="22" height="22" rx="4" fill="#3b82f6" />
            <polygon points="32,8 46,32 18,32" fill="#f59e0b" />
          </g>
        );

      case "colors-patterns":
      case "first-last":
      case "before-after":
        // 3D Colored Montessori Cubes
        return (
          <g>
            <rect x="6" y="24" width="16" height="16" rx="3" fill="#ef4444" />
            <rect x="24" y="24" width="16" height="16" rx="3" fill="#3b82f6" />
            <rect x="42" y="24" width="16" height="16" rx="3" fill="#10b981" />
          </g>
        );

      default:
        // Default 3D Glossy Isometric Cube
        return (
          <g>
            <polygon points="32,8 54,20 32,32 10,20" fill="#818cf8" />
            <polygon points="10,20 32,32 32,56 10,44" fill="#4f46e5" />
            <polygon points="54,20 32,32 32,56 54,44" fill="#3730a3" />
          </g>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={`drop-shadow-sm shrink-0 ${className}`}
      aria-hidden="true"
    >
      {renderArtwork()}
    </svg>
  );
};
