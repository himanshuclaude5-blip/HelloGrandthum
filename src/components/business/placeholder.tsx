/** The loading state for a members' page, shaped like its heading and first cards. */
export function PagePlaceholder({ label }: { label: string }) {
  return (
    <div aria-busy="true" aria-label={label} className="mx-auto max-w-[1200px] px-4 py-9 md:px-8">
      <div className="h-4 w-40 rounded bg-sand" />
      <div className="mt-3 h-11 w-96 max-w-full rounded bg-sand" />
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="h-36 rounded-card bg-sand" />
        <div className="h-36 rounded-card bg-sand" />
      </div>
    </div>
  );
}
