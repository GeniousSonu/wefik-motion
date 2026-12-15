/** How every home section opens: a small coloured label, a two-tone headline and one paragraph. */
export function SectionHead({ eyebrow, lead, tail, children }: { eyebrow: string; lead: string; tail: string; children: React.ReactNode }) {
  return (
    <div className="reveal grid gap-6 md:grid-cols-2 md:items-end">
      <div className="space-y-3">
        <p className="text-sm font-medium text-accent">{eyebrow}</p>
        <h2 className="font-display text-5xl leading-[0.95] font-extrabold uppercase md:text-6xl">
          {lead} <span className="text-muted">{tail}</span>
        </h2>
      </div>
      <p className="max-w-md text-muted md:ml-auto">{children}</p>
    </div>
  )
}
