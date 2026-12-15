import Link from 'next/link'
import { CopyButton } from '@/components/docs/CopyButton'
import { catalog } from '@/catalog/index'
import { HeroLayers } from './HeroLayers'
import { resolveBaseUrl } from '../../../scripts/to-registry'

export function Hero() {
  const command = `npx shadcn@latest add ${resolveBaseUrl(process.env)}/r/magnetic-button.json`

  return (
    <section aria-label="Introduction" className="relative isolate overflow-hidden px-4 pt-20 pb-16 text-center md:pt-28 md:pb-24">
      {/* The stacked-diamonds mark and a soft light, faded out towards every edge so no box shows. */}
      <div aria-hidden="true" className="hero-fade pointer-events-none absolute inset-0 -z-10">
        <HeroLayers className="absolute top-6 left-1/2 w-[min(130vw,64rem)] max-w-none -translate-x-1/2 opacity-[0.16]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,var(--glow),transparent_60%)]" />
      </div>
      <h1 className="font-display text-7xl leading-[0.9] font-extrabold uppercase md:text-[9.5rem]">
        Motion that <span className="text-muted">unfolds.</span>
      </h1>
      <p className="mx-auto mt-6 max-w-xl text-lg text-muted">
        {catalog.length} animated React components you install one at a time. The code lands in your project, so it is yours to edit.
      </p>
      <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
        <Link href="/components" className="rounded-full bg-fg px-6 py-3 text-sm font-medium text-bg transition-opacity hover:opacity-85">
          Browse components
        </Link>
        <Link href="/docs/installation" className="rounded-full border border-border bg-surface px-6 py-3 text-sm font-medium transition-colors hover:bg-raised">
          How to install
        </Link>
      </div>
      <div className="mx-auto mt-6 flex max-w-full w-fit items-center gap-2 rounded-full border border-border bg-surface py-1.5 pr-1.5 pl-4 text-sm">
        <code tabIndex={0} className="overflow-x-auto font-mono whitespace-nowrap text-muted">{command}</code>
        <CopyButton text={command} label="Copy install command" />
      </div>
    </section>
  )
}
