// Placeholder HelloGrandthum logo: a speech bubble with "!" and the wordmark.
// Replace with the final logo when it is ready.
type Props = { variant?: "light" | "dark"; size?: number };

export function LogoMark({ variant = "light", size = 40 }: Props) {
  const tile = variant === "light" ? "var(--color-forest)" : "var(--color-cream)";
  const bubble = variant === "light" ? "var(--color-mustard)" : "var(--color-forest)";
  const bang = variant === "light" ? "var(--color-cream)" : "var(--color-orange)";
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 40 40" className="flex-none">
      <rect width="40" height="40" rx="12" fill={tile} />
      <path
        d="M11 11h18a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-9l-5 4v-4h-4a3 3 0 0 1-3-3V14a3 3 0 0 1 3-3z"
        fill="none"
        stroke={bubble}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M20 14.5v6" stroke={bang} strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="20" cy="24" r="1.5" fill={bang} />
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
