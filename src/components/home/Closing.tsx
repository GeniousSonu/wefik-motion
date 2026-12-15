import Link from 'next/link'

export function Closing() {
  return (
    <section aria-label="Get started" className="reveal relative isolate overflow-hidden py-24 text-center">
      <div aria-hidden="true" className="stage-glow absolute inset-0 -z-10 rounded-3xl" />
      <h2 className="font-display text-6xl leading-[0.9] font-extrabold uppercase md:text-8xl">
        Ready <span className="text-muted">when you are.</span>
      </h2>
      <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
        <Link href="/components" className="rounded-full bg-fg px-6 py-3 text-sm font-medium text-bg transition-opacity hover:opacity-85">
          Browse components
        </Link>
        <Link href="/docs/getting-started" className="rounded-full border border-border bg-surface px-6 py-3 text-sm font-medium transition-colors hover:bg-raised">
          Read the guide
        </Link>
      </div>
    </section>
  )
}
