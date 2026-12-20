import Link from 'next/link'

/** A section the library has announced but not filled yet. */
export function ComingSoon({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto max-w-3xl space-y-5 px-4 py-24 text-center md:px-8">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">Coming soon</p>
      <h1 className="font-display text-5xl font-extrabold uppercase">{title}</h1>
      <p className="text-muted">{children}</p>
      <p>
        <Link href="/components" className="font-medium underline underline-offset-4">
          Browse the components
        </Link>
      </p>
    </main>
  )
}
