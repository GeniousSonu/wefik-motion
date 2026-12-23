import Link from 'next/link'
import { CardGrid } from '@/components/docs/CardGrid'
import { CodeBlock } from '@/components/docs/CodeBlock'
import { InstallCommand } from '@/components/docs/InstallCommand'
import { Footer } from '@/components/home/Footer'
import { EaseDemo, PageDemo, PresetDemo, ScrollDemo, StaggerDemo, TextDemo, TimelineDemo, WaspHero } from '@/components/wasp/demos'
import { jsonLd, pageMetadata, siteUrl } from '@/lib/seo'
import { factsOf } from '@/lib/tech'
import { onNpm, waspResults, waspSizes } from '@/lib/wasp-package'
import { api, compatibility, guides } from '@/wasp-tools/reference'
import { catalog } from '@/catalog/index'

const description = 'WASP is a small animation engine with no dependencies: tweens, timelines, scroll triggers, gestures, springs, text, SVG and page transitions. For React, Next.js, Vue, Svelte, Astro or no framework.'

export const metadata = pageMetadata({ title: 'WEFIK WASP: a small animation engine for the web', description, path: '/wasp', picture: 'wasp' })

const parts: { id: string; title: string; text: string; demo: React.ReactNode; code: string }[] = [
  {
    id: 'timelines',
    title: 'Timelines',
    text: 'Write steps in order and say how they overlap. The result is one thing you can play, reverse, slow down or hold by the playhead.',
    demo: <TimelineDemo />,
    code: `timeline({ defaults: { duration: 0.7 } })
  .to('.bar', { scaleY: [0, 1] }, { stagger: 0.08, ease: 'outBack' })
  .label('peak')
  .to('.line', { strokeDashoffset: [1, 0] }, { duration: 1, at: 'peak-=0.4' })
  .to('.dot', { scale: [0, 1] }, { ease: spring({ stiffness: 300, damping: 12 }), at: '>-0.15' })
  .to('.note', { opacity: [0, 1], x: [-12, 0] }, { at: '<0.1' })`,
  },
  {
    id: 'scroll',
    title: 'Scroll',
    text: 'Tie any animation to the scrollbar, on the page or inside a box. Smooth scrolling is a separate line, and it moves the real scroll position, so sticky elements and find-in-page keep working.',
    demo: <ScrollDemo />,
    code: `smoothScroll()

onScroll({
  trigger: '.track',
  start: 'top top',
  end: 'bottom bottom',
  scrub: 0.4,
  animation: timeline({ autoplay: false })
    .to('.sheet', { rotate: (i) => [0, (i - 1) * 11] })
    .to('.sheet', { rotate: 0, scale: 0.86 }),
})`,
  },
  {
    id: 'stagger',
    title: 'Stagger',
    text: 'One animation, many elements, each a moment after its neighbour. The delay can spread from any point of a line or a grid.',
    demo: <StaggerDemo />,
    code: `animate('.cell', { scale: [0.35, 1], rotate: [45, 0] }, {
  repeat: Infinity,
  yoyo: true,
  stagger: stagger(0.07, { from: 'center', columns: 10 }),
})`,
  },
  {
    id: 'easing',
    title: 'Easing',
    text: 'Seventeen named curves, any cubic-bezier, and real springs that work out their own length. The default is sting: a sharp start and a long, soft landing.',
    demo: <EaseDemo />,
    code: `animate('.box', { x: 200 }, { ease: 'strike' })
animate('.box', { x: 200 }, { ease: [0.16, 1, 0.3, 1] })
animate('.box', { x: 200 }, { ease: spring({ stiffness: 180, damping: 12 }) })`,
  },
  {
    id: 'presets',
    title: 'Entrances',
    text: 'Fourteen ways in and out for the days when you only want it to look right. Each is plain values, so you can spread one and change a number. Thirty complete presets, with scrolling, text and pointer effects among them, are in the Studio.',
    demo: <PresetDemo />,
    code: `enter('.card', 'rise', { stagger: 0.09 })
enter('.card', { ...entrances.rise, y: [120, 0] })
exit('.card', 'zoom')`,
  },
  {
    id: 'text',
    title: 'Text',
    text: 'Split a heading into lines, words or letters, and mask them so they rise out of nowhere. The text is put back as it was afterwards.',
    demo: <TextDemo />,
    code: `const { chars } = splitText('h1', { chars: true, mask: true })

animate(chars, { y: ['105%', '0%'], rotate: [6, 0] }, { stagger: 0.02 })`,
  },
  {
    id: 'pages',
    title: 'Page transitions',
    text: 'Eight ways from one view to the next, on the browser’s own View Transitions. Wrap the line that changes the page.',
    demo: <PageDemo />,
    code: `pageTransition(() => router.push('/work'), { look: 'iris', from: { x, y } })`,
  },
]

const usage = `'use client'

import { useWasp } from '@/hooks/wefik/use-wasp'
import { enter } from '@/lib/wefik/wasp'
import { onScroll } from '@/lib/wefik/wasp-scroll'

export function Features() {
  const root = useWasp<HTMLUListElement>((list) => {
    onScroll({ trigger: list, once: true, animation: enter('li', 'rise', { stagger: 0.08 }) })
  })

  return (
    <ul ref={root}>
      <li>Fast</li>
      <li>Small</li>
      <li>Yours</li>
    </ul>
  )
}`

const manners = [
  ['Reduced motion is the default', 'When someone asks their system for less motion, animations go straight to their end and loops stay still. You write nothing extra. Mark an animation essential to keep it.'],
  ['It cleans up', 'Everything made inside useWasp or scope is stopped and its styles put back in one go, so React’s double effects and page changes leave nothing behind.'],
  ['One loop', 'Every tween, trigger and smooth scroll shares a single frame loop, which stops when nothing is moving. Scroll reads happen together, before any writes.'],
  ['It is your code', 'WASP is copied into your project like every component here. Read it, change it, and take only the files you use.'],
]

type Row = { count: number; name: string; scriptMs: number; allMs: number; slowFrames: number }
const names = (rows: Row[]) => [...new Set(rows.map(({ name }) => name))]
const byCount = (rows: Row[], what: 'scriptMs' | 'allMs' | 'slowFrames' = 'scriptMs') => [...new Set(rows.map(({ count }) => count))].map((count) => [String(count), ...names(rows).map((name) => rows.find((row) => row.count === count && row.name === name)![what]).map((value) => (what === 'slowFrames' ? String(Math.round(value * 100)) : value.toFixed(2)))])

function Table({ caption, head, rows }: { caption: string; head: string[]; rows: string[][] }) {
  return (
    <div className="min-w-0 space-y-2">
      <p className="text-sm font-medium">{caption}</p>
      <div tabIndex={0} role="region" aria-label={caption} className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-surface">
              {head.map((cell) => (
                <th key={cell} scope="col" className="px-4 py-2.5 font-medium whitespace-nowrap">
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map(([first, ...rest]) => (
              <tr key={first}>
                <th scope="row" className="min-w-40 px-4 py-2.5 font-normal">
                  {first}
                </th>
                {rest.map((cell, index) => (
                  <td key={index} className="px-4 py-2.5 text-muted tabular-nums">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default function WaspPage() {
  const using = catalog.filter((item) => item.addedIn === '0.4.0' && factsOf(item).tech.includes('WASP'))
  const picked = ['stacking-cards', 'pixel-transition', 'blur-text', 'filter-grid', 'horizontal-scroll', 'marker-text'].flatMap((name) => using.find((item) => item.name === name) ?? [])

  return (
    <main className="mx-auto max-w-6xl space-y-24 px-4 py-8 md:px-8 min-[137.5rem]:max-w-[96rem]">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ '@type': 'SoftwareSourceCode', name: 'WEFIK WASP', alternateName: 'WEFIK Smooth Animation Programme', description, url: `${siteUrl()}/wasp`, programmingLanguage: 'TypeScript', license: 'https://opensource.org/license/mit' })} />
      <WaspHero>
        <p data-after className="text-lg text-pretty md:text-xl">
          The WEFIK Smooth Animation Programme. Timelines, scrolling, springs, gestures, text and page changes, from one small engine.
        </p>
        <p data-after className="text-muted">
          No dependencies. The core is {waspSizes.core} kB in a visitor’s browser, compressed, and {waspSizes['core + all scroll']} kB with everything for scrolling.
        </p>
        <p data-after>
          <Link href="/wasp/studio" className="inline-flex h-9 items-center rounded-lg bg-fg px-3 text-sm font-medium text-bg transition-opacity hover:opacity-85">
            Open the Studio
          </Link>
        </p>
      </WaspHero>

      <section aria-labelledby="start" className="grid gap-8 lg:grid-cols-2">
        <div className="min-w-0 space-y-4">
          <h2 id="start" className="font-display text-3xl font-bold uppercase">
            Start
          </h2>
          <p className="leading-7 text-pretty text-muted">The hook brings the core with it. Put its ref on the outer element, and write selectors as if nothing else on the page existed.</p>
          <InstallCommand name="use-wasp" base={siteUrl()} />
          <p className="text-sm text-muted">Add wasp-scroll, wasp-text or wasp-page the same way when you need them. Components that use WASP bring the right files along.</p>
          <p className="text-sm text-muted">{onNpm ? 'Prefer a package, or not using React? npm install @wefik/wasp.' : 'WASP is also built as a package, @wefik/wasp, with bindings for Vue and Svelte. It is finished and in the repository, and not on npm yet.'}</p>
          <nav aria-label="On this page" className="flex flex-wrap gap-2 pt-2">
            {[...parts, ...['Measured', 'Browsers', 'Frameworks', 'Agents', 'Reference'].map((title) => ({ id: title.toLowerCase(), title }))].map((part) => (
              <a key={part.id} href={`#${part.id}`} className="rounded-full border border-border px-3 py-1.5 text-sm text-muted transition-colors hover:bg-raised hover:text-fg">
                {part.title}
              </a>
            ))}
          </nav>
        </div>
        <div className="min-w-0">
          <CodeBlock title="Features.tsx" code={usage} />
        </div>
      </section>

      {parts.map((part) => (
        <section key={part.id} id={part.id} aria-labelledby={`${part.id}-title`} className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-10">
          <div className="space-y-4">
            <h2 id={`${part.id}-title`} className="font-display text-3xl font-bold uppercase">
              {part.title}
            </h2>
            <p className="leading-7 text-pretty text-muted">{part.text}</p>
          </div>
          <div className="min-w-0 space-y-4">
            {part.demo}
            <CodeBlock title={`${part.id}.ts`} code={part.code} />
          </div>
        </section>
      ))}

      <section aria-labelledby="manners" className="space-y-8">
        <h2 id="manners" className="font-display text-3xl font-bold uppercase">
          Good manners, built in
        </h2>
        <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {manners.map(([term, text]) => (
            <div key={term}>
              <dt className="font-medium">{term}</dt>
              <dd className="mt-2 leading-7 text-pretty text-muted">{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="measured" aria-labelledby="measured-title" className="space-y-6">
        <h2 id="measured-title" className="font-display text-3xl font-bold uppercase">
          Measured
        </h2>
        <p className="max-w-3xl leading-7 text-pretty text-muted">
          With the imports named below, WASP is a much smaller download than GSAP or Motion’s full animate. It is not the smallest there is: Motion’s mini animate, which hands CSS properties straight to the browser, is {waspResults.gzipKb.Tween['Motion mini'].toFixed(1)} kB, a little under ours. GSAP spends less time in script at every count we measured, about a third less at 250 boxes. At 500 boxes WASP had the fewest late frames. Native mode hands the animation to the browser: script is almost idle, but the browser then has more styling to do. Pick by what your page needs.
        </p>
        <Table caption="Download for each job, in kB, minified and compressed" head={['Job', 'WASP', 'GSAP', 'Motion', 'Lenis']} rows={Object.entries(waspResults.gzipKb).map(([job, cases]) => [job, ...['WASP', 'GSAP', 'Motion', 'Lenis'].map((name) => (cases as Record<string, number>)[name]?.toFixed(1) ?? '–')])} />
        <div className="grid gap-6 lg:grid-cols-2">
          <Table caption="All work for each frame while boxes move, turn and fade, in ms" head={['Boxes', ...names(waspResults.tweens)]} rows={byCount(waspResults.tweens, 'allMs')} />
          <Table caption="Frames that came late, in percent" head={['Boxes', ...names(waspResults.tweens)]} rows={byCount(waspResults.tweens, 'slowFrames')} />
          <Table caption="Script time for each frame while boxes move, turn and fade, in ms" head={['Boxes', ...names(waspResults.tweens)]} rows={byCount(waspResults.tweens)} />
          <Table caption="Script time for each frame while scrolling past scrubbed elements, in ms" head={['Elements', ...names(waspResults.scroll)]} rows={byCount(waspResults.scroll)} />
        </div>
        <p className="max-w-3xl text-sm leading-6 text-pretty text-muted">
          Imports: animate, timeline, stagger and onScroll from WASP; gsap and ScrollTrigger; animate, stagger and scroll from motion; animate from motion/mini; the default export of lenis. Measured on {waspResults.measured} in {waspResults.machine.browser} on {waspResults.machine.processor}, slowed down {waspResults.machine.slowedDown} times to stand in for a phone. Each figure is the middle of {waspResults.machine.runs} runs. Versions: {Object.entries(waspResults.versions).map((each) => each.join(' ')).join(', ')}. The benchmark is in the repository, in the benchmarks folder, so you can run it on your own machine.
        </p>
      </section>

      <section id="browsers" aria-labelledby="browsers-title" className="space-y-6">
        <h2 id="browsers-title" className="font-display text-3xl font-bold uppercase">
          Browsers
        </h2>
        <Table caption="First version with full support, and what happens in older ones" head={['Part', 'Chrome, Edge', 'Safari', 'Firefox', 'Without it']} rows={compatibility.map(({ part, chrome, safari, firefox, without }) => [part, chrome, safari, firefox, without])} />
      </section>

      <section id="frameworks" aria-labelledby="frameworks-title" className="space-y-8">
        <h2 id="frameworks-title" className="font-display text-3xl font-bold uppercase">
          Frameworks
        </h2>
        <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {guides
            .filter(({ title }) => ['Next.js', 'Nuxt and Vue', 'Astro', 'Server rendering', 'Cleaning up', 'Performance'].includes(title))
            .map(({ title, text }) => (
              <div key={title}>
                <dt className="font-medium">{title}</dt>
                <dd className="mt-2 leading-7 text-pretty text-muted">{text}</dd>
              </div>
            ))}
        </dl>
      </section>

      <section id="agents" aria-labelledby="agents-title" className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-10">
        <div className="space-y-4">
          <h2 id="agents-title" className="font-display text-3xl font-bold uppercase">
            Command line and agents
          </h2>
          <p className="leading-7 text-pretty text-muted">The package has a command that sets a project up, checks WASP code for mistakes and carries GSAP or Lenis code over. The same knowledge is there for coding agents through an MCP server, with eight tools for searching, writing and checking.</p>
          <p className="leading-7 text-pretty text-muted">The server reads only the project folder you start it in. It never writes a file and never runs code: changes come back as a diff, and your agent asks you as it always does.</p>
          {!onNpm && <p className="text-sm text-muted">Both come with the npm release. Until then, build them from the packages folder of the repository.</p>}
        </div>
        <div className="min-w-0 space-y-4">
          <CodeBlock title="Terminal" code={`npx wasp init
npx wasp add rise-up --framework vue
npx wasp validate
npx wasp migrate src/hero.js`} />
          <CodeBlock title=".mcp.json" code={`{
  "mcpServers": {
    "wasp": { "command": "npx", "args": ["-y", "@wefik/wasp-mcp"] }
  }
}`} />
        </div>
      </section>

      <section id="reference" aria-labelledby="reference-title" className="space-y-8">
        <h2 id="reference-title" className="font-display text-3xl font-bold uppercase">
          Reference
        </h2>
        {[...new Set(api.map(({ from }) => from))].map((from) => (
          <div key={from} className="space-y-3">
            <h3 className="font-mono text-sm font-medium">{from}</h3>
            <dl className="divide-y divide-border rounded-xl border border-border">
              {api
                .filter((entry) => entry.from === from)
                .map(({ name, takes, text, example }) => (
                  <div key={name} className="grid gap-1 p-4 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-6">
                    <dt className="font-mono text-sm">
                      <span className="font-medium">{name}</span>
                      {takes && <span className="block text-xs break-words text-muted">{takes}</span>}
                    </dt>
                    <dd className="min-w-0 text-sm leading-6 text-pretty text-muted">
                      {text}
                      {example && <pre tabIndex={0} aria-label={`${name} example`} className="mt-3 overflow-x-auto rounded-lg bg-code p-3 font-mono text-xs leading-5 text-fg">{example}</pre>}
                    </dd>
                  </div>
                ))}
            </dl>
          </div>
        ))}
      </section>

      {picked.length > 0 && (
        <section aria-labelledby="made" className="space-y-6">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 id="made" className="font-display text-3xl font-bold uppercase">
              Made with it
            </h2>
            <Link href="/components?tech=WASP" className="inline-flex min-h-9 items-center text-sm text-muted transition-colors hover:text-fg">
              See every component that uses WASP <span aria-hidden="true">→</span>
            </Link>
          </div>
          <CardGrid items={picked} />
        </section>
      )}
      <Footer />
    </main>
  )
}
