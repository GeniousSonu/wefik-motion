import { CodeBlock } from '@/components/docs/CodeBlock'
import { Footer } from '@/components/home/Footer'
import { WaspMark, WaspMini } from '@/components/wasp/brand/Mark'
import { breadcrumbs, jsonLd, pageMetadata, siteUrl } from '@/lib/seo'

const path = '/wasp/brand'
const description = 'The WEFIK WASP logo as SVG files, what it is made of, its colours, how to write the name, and how to tell that a site runs on it.'

export const metadata = pageMetadata({ title: 'WEFIK WASP logo and brand', description, path, picture: 'wasp-brand' })

const files = [
  { file: 'wasp-on-dark.svg', name: 'For dark backgrounds', stage: 'bg-[#09090b]' },
  { file: 'wasp-on-light.svg', name: 'For light backgrounds', stage: 'bg-white' },
  { file: 'wasp-icon.svg', name: 'Icon, for small sizes', stage: 'bg-raised' },
  { file: 'wasp-white.svg', name: 'One colour, white', stage: 'bg-[#09090b]' },
  { file: 'wasp-black.svg', name: 'One colour, black', stage: 'bg-white' },
]
const parts = [
  ['The wings are a W', 'Two folded wings meet under the head. Folded, like the stacked diamonds of the WEFIK logo.'],
  ['The blades are frames', 'Behind each wing are four earlier moments of the same wingbeat, fading as they get older.'],
  ['The body is a curve', 'Its bands are cut where the engine’s default curve, sting, is after equal steps of time: wide apart at the start, close together at the end.'],
]
const colours = [
  ['Lime', '#BEF264'],
  ['Green', '#34D399'],
  ['Cyan', '#22D3EE'],
  ['Ink', '#09090B'],
]
const rules = [
  ['Write', 'WEFIK WASP the first time, then WASP. In full: WEFIK Smooth Animation Programme.'],
  ['Give it room', 'Leave a quarter of its width free on every side. Under 48 pixels, use the icon.'],
  ['Leave it as it is', 'No other colours, no tilting, no shadow. Do not use it in a way that suggests WEFIK made or approved something it did not.'],
]
const title = 'font-display text-3xl font-bold uppercase'

export default function BrandPage() {
  return (
    <main className="mx-auto max-w-6xl space-y-24 min-[137.5rem]:max-w-[96rem] px-4 pt-16 pb-24 md:px-8 md:pt-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ '@graph': [{ '@type': 'ImageObject', name: 'WEFIK WASP logo', contentUrl: `${siteUrl()}/brand/wasp-icon.svg`, creator: { '@type': 'Organization', name: 'WEFIK' } }, breadcrumbs([['WASP', '/wasp'], ['Brand', path]])] })} />
      <header className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <h1 className="font-display text-5xl leading-none font-extrabold text-balance uppercase md:text-7xl">A logo made of motion</h1>
          <p className="mt-6 max-w-xl text-lg text-pretty text-muted">The WEFIK WASP mark was drawn for WASP alone, from the engine’s own curve.</p>
        </div>
        <WaspMark className="mx-auto w-full max-w-md" />
      </header>

      <section aria-label="What it is made of">
        <dl className="grid gap-8 md:grid-cols-3">
          {parts.map(([term, text]) => (
            <div key={term} className="border-t border-border pt-4">
              <dt className="font-medium">{term}</dt>
              <dd className="mt-2 leading-7 text-pretty text-muted">{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="files" className="space-y-6">
        <h2 id="files" className={title}>
          Files
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {files.map(({ file, name, stage }) => (
            <li key={file} className="overflow-hidden rounded-2xl border border-border">
              <div className={`grid h-52 place-items-center ${stage}`}>
                {/* eslint-disable-next-line @next/next/no-img-element -- an SVG has nothing to resize */}
                <img src={`/brand/${file}`} alt="" width={144} height={144} loading="lazy" />
              </div>
              <a href={`/brand/${file}`} download className="flex min-h-12 items-center justify-between gap-3 border-t border-border px-4 text-sm font-medium underline-offset-4 hover:underline">
                {name} <span className="text-muted">SVG</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="flex items-end gap-5 text-sm text-muted">
          {['size-16', 'size-10', 'size-6', 'size-4'].map((size) => (
            <WaspMini key={size} className={size} />
          ))}
          The icon’s drawing, from 64 pixels down to 16.
        </p>
      </section>

      <section aria-labelledby="colours" className="space-y-6">
        <h2 id="colours" className={title}>
          Colours
        </h2>
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {colours.map(([name, value]) => (
            <li key={name} className="text-sm">
              <span aria-hidden="true" className="block h-24 rounded-2xl border border-fg/25" style={{ background: value }} />
              <span className="mt-2 block font-medium">{name}</span>
              <span className="font-mono text-muted">{value}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="using" className="space-y-6">
        <h2 id="using" className={title}>
          Using it
        </h2>
        <dl className="grid gap-8 md:grid-cols-3">
          {rules.map(([term, text]) => (
            <div key={term}>
              <dt className="font-medium">{term}</dt>
              <dd className="mt-2 leading-7 text-pretty text-muted">{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="detect" aria-labelledby="detect-title" className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-4">
          <h2 id="detect-title" className={title}>
            Is this page using WASP?
          </h2>
          <p className="leading-7 text-pretty text-muted">Ask in the browser’s console. A page that runs on WASP answers with the version, and any other page says undefined. Technology detectors can look for the same name.</p>
          <p className="leading-7 text-pretty text-muted">It is a word on the page and nothing more. WASP never sends anything anywhere.</p>
        </div>
        <div className="min-w-0">
          <CodeBlock title="Console.js" code={'window.WEFIK_WASP\n// \'0.1.0\''} />
        </div>
      </section>
      <Footer />
    </main>
  )
}
