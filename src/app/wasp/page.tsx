import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import Link from 'next/link'
import { CodeBlock } from '@/components/docs/CodeBlock'
import { InstallCommand } from '@/components/docs/InstallCommand'
import { Footer } from '@/components/home/Footer'
import { WaspMark } from '@/components/wasp/brand/Mark'
import { mark } from '@/components/wasp/brand/paths'
import { Stage, type CallName } from '@/components/wasp/home/Calls'
import { HeroMark } from '@/components/wasp/home/HeroMark'
import { OpenTimeMachine } from '@/components/wasp/home/OpenTimeMachine'
import { jsonLd, pageMetadata, siteUrl } from '@/lib/seo'
import { onNpm, waspResults, waspSizes } from '@/lib/wasp-package'
import { presets } from '@/lib/wefik/wasp-presets'
import waspPackage from '../../../packages/wasp/package.json'

const description = 'WEFIK WASP is a free JavaScript animation engine: timelines, scroll, springs, drag, SVG and layout changes with no dependencies. For React, Next.js, Vue and plain HTML.'

export const metadata = pageMetadata({ title: 'WEFIK WASP: JavaScript animation engine', description, path: '/wasp', picture: 'wasp' })

const source = readFileSync(join(process.cwd(), 'src/components/wasp/home/calls.ts'), 'utf8')
/** The inside of one function of calls.ts, as it is written there. */
const codeOf = (name: CallName) =>
  source
    .split(`export function ${name}(`)[1]
    .split('\n}')[0]
    .split('\n')
    .slice(1)
    .map((line) => line.slice(2))
    .join('\n')

const calls: { name: CallName; title: string; text: string; action?: string; label: string; stage: React.ReactNode }[] = [
  {
    name: 'tween',
    title: 'Move it',
    text: 'One call for elements, numbers and CSS variables. The default curve is called sting.',
    action: 'Replay',
    label: 'A row of bars growing one after another',
    stage: (
      <div className="flex h-full items-end justify-center gap-2 px-6 pt-8 pb-16">
        {[38, 62, 45, 80, 58, 96, 70, 88, 52].map((height, index) => (
          <span key={index} className="bar w-full max-w-6 origin-bottom rounded-t-md bg-[var(--wasp-lit2)]" style={{ height: `${height}%` }} />
        ))}
      </div>
    ),
  },
  {
    name: 'sequence',
    title: 'Line it up',
    text: 'Steps overlap by saying when. The whole line plays, scrubs and reverses as one.',
    action: 'Replay',
    label: 'A ticket arrives and is stamped',
    stage: (
      <div className="grid h-full place-items-center pb-8">
        <div className="ticket relative flex w-60 items-center justify-between rounded-xl bg-[var(--wasp-ink)] p-5 text-bg">
          <span>
            <span className="block text-sm opacity-70">Admit one</span>
            <span className="font-display text-3xl font-extrabold uppercase">Row W</span>
          </span>
          <span className="stamp grid size-16 -rotate-12 place-items-center rounded-full border-3 border-current font-display text-lg font-extrabold text-emerald-400 uppercase dark:text-emerald-700">Paid</span>
        </div>
      </div>
    ),
  },
  {
    name: 'scrub',
    title: 'Tie it to the scroll',
    text: 'Play when something is reached, or let the scrollbar be the playhead.',
    label: 'A box to scroll, with a line that fills as you go',
    stage: (
      <div tabIndex={0} role="region" aria-label="Scroll here" className="relative h-full overflow-y-auto">
        <div className="sticky top-0 h-1.5 bg-border">
          <span className="fill block h-full origin-left bg-[var(--wasp-lit2)]" />
        </div>
        <div className="story space-y-5 px-6 py-8 font-display text-3xl leading-none font-extrabold uppercase">
          {['Scroll in here.', 'The line above keeps up.', 'Go back and it goes back.', 'Stop and it stops.', 'That is all of it.'].map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </div>
    ),
  },
  {
    name: 'shuffle',
    title: 'Change the layout',
    text: 'Reorder, filter or resize inside flow(), and everything glides to its new place.',
    action: 'Move the first to the end',
    label: 'Tiles that change places',
    stage: (
      <ul className="list grid h-full grid-cols-4 content-center gap-2 px-6 pb-12">
        {['W', 'E', 'F', 'I', 'K', '1', '2', '3'].map((letter, index) => (
          <li key={letter} className={`grid h-14 place-items-center rounded-lg font-display text-xl font-extrabold ${index % 3 ? 'bg-raised' : 'bg-[var(--wasp-lit2)] text-white dark:text-black'}`}>
            {letter}
          </li>
        ))}
      </ul>
    ),
  },
  {
    name: 'flick',
    title: 'Hand it over',
    text: 'Drag, throw and let go. Springs carry on with the speed your hand gave them.',
    label: 'A disc to drag',
    stage: (
      <div className="grid h-full place-items-center">
        <div role="group" aria-label="Disc. Drag it, or press the arrow keys." className="puck grid size-24 cursor-grab touch-none place-items-center rounded-full bg-[var(--wasp-ink)] text-sm font-medium text-bg select-none">
          Throw me
        </div>
      </div>
    ),
  },
  {
    name: 'trace',
    title: 'Draw it',
    text: 'Lines draw themselves, things travel along paths, and shapes turn into others.',
    action: 'Replay',
    label: 'The outline of the logo being drawn',
    stage: (
      <svg aria-hidden="true" viewBox="0 0 256 256" className="mx-auto h-full py-3" fill="none" stroke="var(--wasp-lit2)" strokeWidth="2.5" strokeLinejoin="round">
        {mark.peak.map((d) => (
          <path key={d} className="edge" d={d} />
        ))}
        {[...mark.blade, mark.head, mark.antenna, ...mark.bands].flatMap((d) => [<path key={d} className="edge" d={d} />, <path key={`${d}r`} className="edge" d={d} transform="matrix(-1 0 0 1 256 0)" />])}
      </svg>
    ),
  },
]

const own = [
  { name: 'Time Machine', text: 'Hold a page while you build it, turn back its last six seconds, press an element and copy the code that moves it.', guide: '/docs/wasp/time-machine' },
  { name: 'Budget', text: 'When frames come late, decorative motion steps aside by itself, and what matters plays on.', guide: '/docs/wasp/budget', scene: '/wasp/showcase#budget' },
  { name: 'Flow', text: 'Wrap any change to the layout in one call. Interrupt it halfway and it goes on from where things are.', guide: '/docs/wasp/flow', scene: '/wasp/showcase#flow' },
]

const job = 'Tween, timeline and scroll triggers'
const weights = Object.entries(waspResults.gzipKb[job]).sort(([, a], [, b]) => a - b)
const heaviest = Math.max(...weights.map(([, size]) => size))

const questions: [string, React.ReactNode][] = [
  ['Is it free?', 'Yes, for any project, paid ones too. The code is under the MIT licence.'],
  [
    'Is it a GSAP alternative?',
    <>
      For most page animation, yes: tweens, timelines, scroll triggers, pinning and dragging are all here. GSAP has more plugins and spends less time in script.{' '}
      <Link href="/wasp/compare" className="text-fg underline underline-offset-4">
        See them side by side
      </Link>
      .
    </>,
  ],
  ['Which frameworks does it work with?', 'React and Next.js have a hook that cleans up after itself. Everything else, from Vue to a plain HTML page, uses the same engine through scope().'],
  ['What about people who want less motion?', 'They get the finished picture at once. WASP follows the system setting from the first line you write, and you mark the few movements that must stay.'],
  ['Is it the Wasp web framework?', 'No. WEFIK WASP is an animation engine by WEFIK. Wasp, at wasp.sh, is a separate full-stack framework by other people.'],
  ['Can I install it from npm?', onNpm ? 'Yes: npm install @wefik/wasp. You can also copy the source into your project.' : 'Not yet. The command above copies the source into your project, so you can read it and change it.'],
]

const title = 'font-display text-4xl leading-none font-extrabold text-balance uppercase md:text-6xl'
const link = 'inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-4 md:min-h-9'
const wide = 'mx-auto max-w-6xl px-4 md:px-8 min-[137.5rem]:max-w-[96rem]'

export default function WaspPage() {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          '@type': ['SoftwareSourceCode', 'SoftwareApplication'],
          name: 'WEFIK WASP',
          alternateName: ['WASP', 'WEFIK Smooth Animation Programme'],
          description,
          url: `${siteUrl()}/wasp`,
          image: `${siteUrl()}/og/wasp`,
          version: waspPackage.version,
          softwareVersion: waspPackage.version,
          applicationCategory: 'DeveloperApplication',
          operatingSystem: 'Any',
          programmingLanguage: 'TypeScript',
          license: 'https://opensource.org/license/mit',
          isAccessibleForFree: true,
          offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
          author: { '@type': 'Organization', name: 'WEFIK', url: 'https://wefik.in' },
          disambiguatingDescription: 'A web animation engine. Not related to the Wasp full-stack web framework.',
        })}
      />

      <section aria-label="Introduction" className={`${wide} grid items-center gap-10 pt-8 pb-20 lg:min-h-[calc(100svh-7.5rem)] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:pb-12`}>
        <div className="min-w-0 max-lg:order-2">
          <h1>
            <span className="block text-lg font-medium text-muted">WEFIK WASP, the web animation engine</span>
            <span className="mt-4 block font-display text-6xl leading-[0.9] font-extrabold uppercase sm:text-7xl xl:text-8xl">
              Sharp start.
              <br />
              Soft landing.
            </span>
          </h1>
          <p className="mt-6 max-w-lg text-lg text-pretty text-muted">Timelines, scroll, springs, drag, SVG and layout changes for React and any other page. No dependencies, and the code is yours.</p>
          <div className="mt-8 max-w-xl">
            <InstallCommand name="use-wasp" base={siteUrl()} />
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/wasp/showcase" className="inline-flex min-h-11 items-center rounded-lg bg-fg px-5 text-sm font-medium text-bg transition-opacity hover:opacity-85">
              See the showcase
            </Link>
            <Link href="/docs/wasp/quick-start" className="inline-flex min-h-11 items-center rounded-lg border border-border bg-surface px-5 text-sm font-medium transition-colors hover:border-muted">
              Read the quick start
            </Link>
          </div>
        </div>
        <HeroMark />
      </section>

      <section aria-label="In numbers" className="border-y border-border">
        <dl className={`${wide} grid grid-cols-2 gap-y-8 py-10 md:grid-cols-4`}>
          {[
            [`${waspSizes.core.toFixed(1)} kB`, 'The core, compressed'],
            ['0', 'Dependencies'],
            [String(Object.keys(presets).length), 'Finished presets'],
            ['MIT', 'Licence'],
          ].map(([value, label]) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="mt-1 text-sm text-muted">{label}</dt>
              <dd className="font-display text-4xl font-extrabold md:text-5xl">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="calls" className={`${wide} py-24 md:py-32`}>
        <h2 id="calls" className={title}>
          Six calls, most of a website
        </h2>
        <p className="mt-4 max-w-xl text-pretty text-muted">The code under each one is the code that moves it, read from the same file.</p>
        <ul className="mt-12 grid gap-x-8 gap-y-14 lg:grid-cols-2">
          {calls.map(({ name, title: heading, text, stage, ...rest }) => (
            <li key={name} className="min-w-0 space-y-4">
              <Stage name={name} {...rest}>
                {stage}
              </Stage>
              <h3 className="text-xl font-medium">{heading}</h3>
              <p className="text-pretty text-muted">{text}</p>
              <CodeBlock title={`${name}.js`} code={codeOf(name)} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="own" className="bg-surface">
        <div className={`${wide} py-24 md:py-32`}>
          <h2 id="own" className={`${title} max-w-3xl`}>
            It looks after the page, too
          </h2>
          <ul className="mt-12 divide-y divide-border border-y border-border">
            {own.map(({ name, text, guide, scene }) => (
              <li key={name} className="grid gap-x-10 gap-y-3 py-8 md:grid-cols-[14rem_minmax(0,1fr)_auto] md:items-center">
                <h3 className="font-display text-3xl font-extrabold uppercase">{name}</h3>
                <p className="max-w-xl text-pretty text-muted">{text}</p>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                  {scene ? (
                    <Link href={scene} className={link}>
                      Try it<span className="sr-only"> in the showcase: {name}</span>
                    </Link>
                  ) : (
                    <OpenTimeMachine />
                  )}
                  <Link href={guide} className={link}>
                    Guide<span className="sr-only"> to {name}</span>
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="light" className={`${wide} grid gap-12 py-24 md:py-32 lg:grid-cols-2`}>
        <div>
          <h2 id="light" className={title}>
            Less to download
          </h2>
          <p className="mt-6 max-w-md text-pretty text-muted">Kilobytes for one job: a tween, a timeline and scroll triggers. GSAP answers with less time in script, and Motion’s mini version is smaller for a tween alone. We measured that as well.</p>
          <Link href="/wasp/compare" className={`${link} mt-4`}>
            Read the whole comparison
          </Link>
        </div>
        <dl className="space-y-6 self-center">
          {weights.map(([name, size]) => (
            <div key={name} className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-2">
              <dt className={name === 'WASP' ? 'font-medium' : 'text-muted'}>{name}</dt>
              <dd className="font-mono text-sm tabular-nums">{size.toFixed(1)} kB</dd>
              <dd aria-hidden="true" className={`col-span-2 h-8 rounded-md ${name === 'WASP' ? 'wasp-call bg-[var(--wasp-lit2)]' : 'bg-border'}`} style={{ width: `${(size / heaviest) * 100}%` }} />
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="ways" className="border-t border-border">
        <div className={`${wide} grid gap-10 py-24 md:grid-cols-3 md:py-32`}>
          <h2 id="ways" className={`${title} md:col-span-3`}>
            Start where you like
          </h2>
          {[
            ['With a slider', 'Pick one of thirty presets in the Studio, tune it by eye and copy the code for your framework.', '/wasp/studio', 'Open the Studio'],
            ['With your coding agent', 'The MCP server gives it the reference and checks what it writes. It cannot change a file by itself.', '/docs/ai/mcp', 'Set up the server'],
            ['With what you have', 'A guide shows what each GSAP and Lenis call becomes. Both can run side by side while you move.', '/docs/wasp/migrate', 'Move from GSAP or Lenis'],
          ].map(([heading, text, href, action]) => (
            <div key={href}>
              <h3 className="text-xl font-medium">{heading}</h3>
              <p className="mt-2 text-pretty text-muted">{text}</p>
              <Link href={href} className={`${link} mt-3`}>
                {action}
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="questions" className="border-t border-border">
        <div className={`${wide} grid gap-10 py-24 md:py-32 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]`}>
          <h2 id="questions" className={title}>
            Questions
          </h2>
          <dl className="divide-y divide-border border-y border-border">
            {questions.map(([question, answer]) => (
              <div key={question} className="py-6">
                <dt className="text-lg font-medium">{question}</dt>
                <dd className="mt-2 max-w-2xl leading-7 text-pretty text-muted">{answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-labelledby="go" className={`${wide} pt-8 pb-24 text-center md:pb-32`}>
        <WaspMark className="mx-auto size-40" />
        <h2 id="go" className={`${title} mt-6`}>
          Give your page a sting
        </h2>
        <div className="mx-auto mt-8 max-w-xl text-left">
          <InstallCommand name="use-wasp" base={siteUrl()} />
        </div>
      </section>
      <div className={`${wide} pb-24`}>
        <Footer />
      </div>
    </main>
  )
}
