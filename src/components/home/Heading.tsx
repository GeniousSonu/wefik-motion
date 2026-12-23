/** How a section opens: a two-tone headline on the left and one paragraph on the right. */
export function Heading({ lead, tail, children }: { lead: string; tail: string; children: React.ReactNode }) {
  return (
    <div className="reveal grid gap-4 md:grid-cols-[3fr_2fr] md:items-end md:gap-10">
      <h2 className="text-[clamp(1.875rem,9.5vw,2.25rem)] leading-none text-balance font-medium tracking-[-0.015em] break-words md:text-5xl">
        {lead} <span className="block text-muted">{tail}</span>
      </h2>
      <p className="max-w-sm text-pretty text-muted md:ml-auto">{children}</p>
    </div>
  )
}
