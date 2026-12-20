/** The three faint rings in the corner of dark bands, as on the home hero. */
export function Rings({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" width="300" height="300" viewBox="0 0 280 280" className={`pointer-events-none absolute ${className}`}>
      {[139, 96, 52].map((r) => (
        <circle key={r} cx="140" cy="140" r={r} fill="none" stroke="var(--color-forest-2)" strokeWidth="2" />
      ))}
    </svg>
  );
}
