import Link from "next/link";

// Illustration of the Grandthum campus at dusk, drawn from the developer's render
// (UI/PHOTO.webp): two glass towers joined by a sky-bridge, a third office block,
// and the retail podium around a fountain plaza. Each pin opens that building in Explore.
// Which tower is which is a best guess from the render; swap the pins if it is wrong.

const PINS = [
  { slug: "it-tower-1", label: "IT TOWER 1", name: "IT Tower 1", x: 184, y: 108, chipX: 88, chipY: 97, w: 86, delay: "0s" },
  { slug: "it-tower-2", label: "IT TOWER 2", name: "IT Tower 2", x: 266, y: 196, chipX: 276, chipY: 185, w: 86, delay: "-0.8s" },
  { slug: "it-tower-3", label: "IT TOWER 3", name: "IT Tower 3", x: 380, y: 300, chipX: 372, chipY: 268, w: 86, delay: "-1.6s" },
  { slug: "retail", label: "RETAIL SPACES", name: "Retail Spaces", x: 410, y: 368, chipX: 298, chipY: 357, w: 102, delay: "-2.2s" },
];

const SKYLINE: [number, number, number][] = [
  [0, 252, 30], [28, 272, 24], [52, 238, 28], [80, 266, 22], [102, 284, 30], [396, 258, 26], [420, 240, 30], [448, 266, 32],
];

/** [x, y, twinkle delay or null] */
const OFFICE_LIGHTS: [number, number, string][] = [
  [311, 248, "0s"], [338, 258, "-1.5s"], [365, 248, "-3s"], [320, 278, "-0.8s"], [374, 288, "-2.2s"], [347, 298, "-4s"], [383, 268, "-3.6s"],
];

const SHOP_WINDOWS: [number, string | null][] = [
  [34, "0s"], [54, null], [74, "-2s"], [94, null], [222, null], [242, "-1s"], [262, null],
  [282, null], [302, "-3s"], [322, null], [372, null], [392, "-4s"], [412, null], [432, null],
];

const PALMS: [number, number][] = [
  [6, 410], [46, 416], [96, 410], [146, 416], [196, 410], [246, 416], [436, 410], [420, 372], [452, 360],
];

const TOWER_1 = "M150 342V86Q152 56 182 52L216 47V342Z";
const TOWER_2 = "M232 342V122L294 96V342Z";

export function CampusArt() {
  return (
    <svg viewBox="0 0 480 480" preserveAspectRatio="xMidYMid slice" role="img" aria-labelledby="campus-art-title" className="campus-art block size-full">
      <title id="campus-art-title">
        The Grandthum campus at dusk: two glass towers joined by a sky-bridge, a third office block and the retail podium around a fountain plaza.
      </title>
      <defs>
        <linearGradient id="ca-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--color-forest)" />
          <stop offset=".62" stopColor="var(--color-forest-2)" />
          <stop offset="1" stopColor="var(--art-horizon)" />
        </linearGradient>
        <linearGradient id="ca-glass-1" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="var(--color-sage)" />
          <stop offset=".38" stopColor="var(--art-glass-light)" />
          <stop offset=".55" stopColor="var(--art-glass)" />
          <stop offset="1" stopColor="var(--art-glass-dark)" />
        </linearGradient>
        <linearGradient id="ca-glass-2" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="var(--art-glass-dark)" />
          <stop offset=".4" stopColor="var(--art-glass)" />
          <stop offset=".72" stopColor="var(--art-glass-light)" />
          <stop offset="1" stopColor="var(--color-sage)" />
        </linearGradient>
        <linearGradient id="ca-dusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--color-mustard)" stopOpacity=".45" />
          <stop offset=".45" stopColor="var(--color-mustard)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ca-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--art-ground)" />
          <stop offset="1" stopColor="var(--color-forest)" />
        </linearGradient>
        <pattern id="ca-floors" width="7" height="7" patternUnits="userSpaceOnUse">
          <path d="M0 6.5H7" stroke="var(--color-forest)" strokeOpacity=".4" strokeWidth=".9" />
          <path d="M3.5 0V7" stroke="var(--color-forest)" strokeOpacity=".1" strokeWidth=".6" />
        </pattern>
        <pattern id="ca-windows" width="9" height="10" patternUnits="userSpaceOnUse">
          <rect x="2" y="2" width="5" height="6" fill="var(--color-forest)" fillOpacity=".45" />
        </pattern>
        <clipPath id="ca-clip-1">
          <path d={TOWER_1} />
        </clipPath>
        <clipPath id="ca-clip-2">
          <path d={TOWER_2} />
        </clipPath>
        <symbol id="ca-palm" viewBox="-14 -26 28 28" overflow="visible">
          <path d="M0 0V-15" stroke="var(--color-sage)" strokeWidth="1.6" strokeLinecap="round" />
          <path
            d="M0-15q-8-3-13 3M0-15q8-3 13 3M0-15q-6-7-11-6M0-15q6-7 11-6M0-15q1-6-1-10"
            fill="none"
            stroke="var(--color-mint)"
            strokeOpacity=".85"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </symbol>
      </defs>

      <g aria-hidden="true">
        {/* Sky, sun and the city behind */}
        <rect width="480" height="480" fill="url(#ca-sky)" />
        <circle cx="342" cy="150" r="170" fill="none" stroke="var(--color-mustard)" strokeOpacity=".1" strokeWidth="2" />
        <circle cx="342" cy="150" r="122" fill="none" stroke="var(--color-mustard)" strokeOpacity=".14" strokeWidth="2" />
        <circle cx="342" cy="150" r="88" fill="var(--color-mustard)" fillOpacity=".12" />
        <circle cx="342" cy="150" r="56" fill="var(--color-mustard)" />
        <g fill="var(--color-forest-2)" fillOpacity=".75">
          {SKYLINE.map(([x, y, w]) => (
            <rect key={x} x={x} y={y} width={w} height={352 - y} />
          ))}
        </g>

        {/* IT Tower 3: the office block behind */}
        <rect x="300" y="236" width="96" height="108" fill="var(--color-forest-2)" />
        <rect x="300" y="236" width="96" height="108" fill="url(#ca-windows)" />
        <rect x="300" y="236" width="96" height="4" fill="var(--color-mist)" />
        <g fill="var(--color-mustard)">
          {OFFICE_LIGHTS.map(([x, y, delay]) => (
            <rect key={`${x}-${y}`} className="art-lit" style={{ animationDelay: delay }} x={x} y={y} width="5" height="6" />
          ))}
        </g>
        <path d="M292 344Q348 318 404 344Z" fill="var(--color-orange)" fillOpacity=".55" />

        {/* IT Towers 1 and 2: glass, fins and the sky-bridge */}
        <path d={TOWER_1} fill="url(#ca-glass-1)" stroke="var(--art-shadow)" strokeWidth="1.5" />
        <g clipPath="url(#ca-clip-1)">
          <rect x="140" y="40" width="80" height="310" fill="url(#ca-floors)" />
          <rect x="140" y="40" width="80" height="310" fill="url(#ca-dusk)" />
        </g>
        <path d={TOWER_2} fill="url(#ca-glass-2)" stroke="var(--art-shadow)" strokeWidth="1.5" />
        <g clipPath="url(#ca-clip-2)">
          <rect x="228" y="90" width="70" height="260" fill="url(#ca-floors)" />
          <rect x="228" y="90" width="70" height="260" fill="url(#ca-dusk)" />
        </g>
        <g fill="none" stroke="var(--color-cream)" strokeLinecap="round">
          <path d="M208 50C216 140 170 206 180 342" strokeWidth="2.6" />
          <path d="M158 74C154 150 192 236 162 342" strokeWidth="1.5" strokeOpacity=".7" />
          <path d="M288 99C302 180 250 250 262 342" strokeWidth="2.6" />
          <path d="M238 122C236 200 262 260 244 342" strokeWidth="1.5" strokeOpacity=".7" />
        </g>
        <rect x="142" y="146" width="160" height="8" rx="4" fill="var(--color-cream)" />
        <rect x="146" y="152" width="152" height="1.6" fill="var(--color-mustard)" />

        {/* Ground and the retail podium */}
        <rect y="340" width="480" height="140" fill="url(#ca-ground)" />
        <path d="M24 346H300L324 356H462V376H24Z" fill="var(--color-sand-2)" />
        <g fill="var(--color-forest-2)">
          <rect x="62" y="349" width="62" height="5" />
          <rect x="186" y="349" width="62" height="5" />
          <rect x="362" y="359" width="58" height="5" />
        </g>
        <path d="M24 376H462V398H24Z" fill="var(--color-line-strong)" />
        <g fill="var(--color-mustard)">
          {SHOP_WINDOWS.map(([x, delay]) => (
            <rect key={x} className={delay ? "art-lit" : undefined} style={delay ? { animationDelay: delay } : undefined} x={x} y="382" width="12" height="9" rx="1" />
          ))}
        </g>
        <ellipse cx="346" cy="352" rx="26" ry="4" fill="var(--color-mint)" fillOpacity=".6" />

        {/* Fountain plaza and amphitheatre steps */}
        <path d="M292 404a68 20 0 0 1 136 0" fill="none" stroke="var(--color-cream)" strokeOpacity=".55" strokeWidth="1.5" />
        <path d="M304 404a56 16 0 0 1 112 0" fill="none" stroke="var(--color-cream)" strokeOpacity=".35" strokeWidth="1.5" />
        <ellipse cx="360" cy="420" rx="66" ry="16" fill="var(--color-forest-2)" stroke="var(--color-cream)" strokeOpacity=".7" strokeWidth="1.5" />
        <ellipse cx="360" cy="420" rx="32" ry="7.5" fill="var(--color-mint)" fillOpacity=".7" />
        <circle cx="360" cy="416" r="3" fill="var(--color-cream)" />

        {/* Road, with car lights */}
        <path d="M0 450L480 436V480H0Z" fill="var(--art-shadow)" />
        <path d="M0 466L480 456" stroke="var(--color-cream)" strokeOpacity=".4" strokeWidth="1.2" strokeDasharray="6 8" />
        <path className="art-traffic" d="M0 459L480 447" stroke="var(--color-mustard)" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="1 30" />
        <path className="art-traffic art-traffic-back" d="M0 474L480 465" stroke="var(--color-cream)" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="1 38" />

        {PALMS.map(([x, y]) => (
          <use key={`${x}-${y}`} href="#ca-palm" x={x} y={y} width="28" height="28" />
        ))}
      </g>

      {/* Building pins */}
      {PINS.map((p) => (
        <Link key={p.slug} href={`/explore/${p.slug}`} aria-label={`${p.name}: open in Explore`} className="art-pin">
          <circle className="art-pulse" style={{ animationDelay: p.delay }} cx={p.x} cy={p.y} r="5" fill="var(--color-mustard)" />
          <circle cx={p.x} cy={p.y} r="5" fill="var(--color-mustard)" stroke="var(--color-forest)" strokeWidth="2" />
          <rect className="art-chip" x={p.chipX} y={p.chipY} width={p.w} height="22" rx="11" />
          <text
            x={p.chipX + p.w / 2}
            y={p.chipY + 15}
            textAnchor="middle"
            className="font-mono"
            fontSize="10.5"
            fill="var(--color-forest)"
          >
            {p.label}
          </text>
        </Link>
      ))}
    </svg>
  );
}
