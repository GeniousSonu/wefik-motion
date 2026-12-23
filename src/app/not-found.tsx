import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-28 text-center md:px-8">
      <p className="font-mono text-sm text-muted">404</p>
      <h1 className="mt-3 font-display text-5xl font-extrabold uppercase">This page has moved on</h1>
      <p className="mt-4 text-muted">The address may be mistyped, or the page renamed. Everything in the library is one search away: press Ctrl K, or ⌘ K on a Mac.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-2.5">
        <Link href="/components" className="rounded-3xl bg-fg px-4 py-2 text-sm font-medium text-bg transition-opacity hover:opacity-85">
          Browse components
        </Link>
        <Link href="/" className="rounded-3xl bg-raised px-4 py-2 text-sm font-medium transition-opacity hover:opacity-80">
          Go to the homepage
        </Link>
      </div>
    </main>
  )
}
