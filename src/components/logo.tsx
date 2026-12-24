// The HelloGrandthum logo: a megaphone reaching a linked group of people, and the wordmark.
// variant is the background it sits on. The browser tab uses a simpler drawing: src/app/icon.svg.
type Props = { variant?: "light" | "dark"; height?: number };

const PEOPLE = [
  { x: 98, y: 30, fill: "var(--color-orange)" },
  { x: 107, y: 57, fill: "var(--color-logo-green)" },
  { x: 98, y: 84, fill: "var(--color-logo-blue)" },
];

export function LogoMark({ variant = "light", height = 44 }: Props) {
  const light = variant === "light";
  const ink = light ? "var(--color-forest)" : "var(--color-cream)";
  return (
    <svg aria-hidden="true" width={(height * 112) / 90} height={height} viewBox="8 17 112 90" className="flex-none">
      <g transform="rotate(-14 60 60)">
        <path d="M35 74 41 99a6 6 0 0 0 11.6-3L48 80z" fill={light ? "var(--color-orange-dark)" : "var(--color-orange)"} />
        <path d="M27 45 66 24v68L27 71z" fill="var(--color-mustard)" />
        <rect x="11" y="43" width="19" height="30" rx="8" fill="var(--color-orange)" />
        <ellipse cx="66" cy="58" rx="12.5" ry="36" fill={ink} />
        <ellipse cx="67.5" cy="58" rx="7.5" ry="28" fill={light ? "var(--color-forest-2)" : "var(--color-mustard)"} />
      </g>
      <path d="M98 30 70 55l37 2M70 55l28 29" fill="none" stroke={ink} strokeWidth="3.6" strokeLinecap="round" />
      <circle cx="70" cy="55" r="6.5" fill={light ? "var(--color-cream)" : "var(--color-forest)"} stroke={ink} strokeWidth="3" />
      {PEOPLE.map((p) => (
        <g key={p.y} transform={`translate(${p.x} ${p.y})`}>
          <circle r="11" fill={p.fill} />
          <circle cy="-2.9" r="3.2" fill="var(--color-cream)" />
          <path d="M-5.7 6.6a5.7 5.3 0 0 1 11.4 0z" fill="var(--color-cream)" />
        </g>
      ))}
    </svg>
  );
}

export function LogoWordmark({ variant = "light" }: Pick<Props, "variant">) {
  return (
    <span className="font-serif text-title-sm leading-none tracking-[-0.01em]">
      <em className={variant === "light" ? "font-medium text-orange" : "font-medium text-mustard"}>Hello</em>
      <span className={variant === "light" ? "font-semibold text-forest" : "font-semibold text-cream"}>Grandthum</span>
    </span>
  );
}
