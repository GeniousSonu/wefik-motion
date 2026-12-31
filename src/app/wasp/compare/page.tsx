import Link from 'next/link'
import { Footer } from '@/components/home/Footer'
import { Weight } from '@/components/wasp/scenes/Scenes'
import { Table } from '@/components/wasp/Table'
import { breadcrumbs, jsonLd, pageMetadata, siteUrl } from '@/lib/seo'
import { onNpm, waspResults } from '@/lib/wasp-package'
import { compatibility } from '@/wasp-tools/reference'

const path = '/wasp/compare'
const description = 'WASP, GSAP, Motion and Lenis side by side: download size, frame times, licence, reduced motion and features, with the method and where WASP is behind.'

export const metadata = pageMetadata({ title: 'WASP vs GSAP, Motion and Lenis, measured', description, path, picture: 'wasp-compare' })

type Row = { count: number; name: string; scriptMs: number; allMs: number; slowFrames: number }
const names = (rows: Row[]) => [...new Set(rows.map(({ name }) => name))]
const byCount = (rows: Row[], what: 'scriptMs' | 'allMs' | 'slowFrames' = 'scriptMs') => [...new Set(rows.map(({ count }) => count))].map((count) => [String(count), ...names(rows).map((name) => rows.find((row) => row.count === count && row.name === name)![what]).map((value) => (what === 'slowFrames' ? String(Math.round(value * 100)) : value.toFixed(2)))])

/** Read from each project's own pages on the day below. Where a page did not say, neither do we. */
const checked = '31 December 2026'
const features = [
  ['Licence', 'MIT', 'Its own: free, with limits on tools that compete with Webflow', 'MIT', 'MIT'],
  ['How it arrives', onNpm ? 'Source files you own, or npm' : 'Source files you own', 'npm or a script tag', 'npm or a script tag', 'npm or a script tag'],
  ['Reduced motion', 'On from the start, for every animation', 'You add it, with matchMedia', 'You turn it on, with MotionConfig', 'On from the start, for its scrolling'],
  ['Timelines', 'Yes', 'Yes', 'Yes', 'Not its job'],
  ['Scroll', 'Triggers, scrubbing, pinning, smooth scrolling', 'ScrollTrigger and ScrollSmoother', 'Scroll-linked animation', 'Smooth scrolling'],
  ['Layout changes', 'flow() around the change', 'Flip plugin', 'Notices them by itself', 'Not its job'],
  ['Made for', 'React, or any framework through scope()', 'Any framework, with a React hook', 'React, Vue and plain JavaScript', 'React, Vue, Framer and plain JavaScript'],
  ['Late frames', 'Budget rests decorative motion', '–', '–', '–'],
  ['Developer tool', 'Time Machine, for the whole page', 'GSDevTools, for its timelines', 'Motion Studio, a visual editor', '–'],
]
const sources = [
  ['GSAP licence', 'https://gsap.com/community/standard-license/'],
  ['GSAP matchMedia', 'https://gsap.com/docs/v3/GSAP/gsap.matchMedia()/'],
  ['Motion', 'https://motion.dev/docs'],
  ['Motion accessibility', 'https://motion.dev/docs/react-accessibility'],
  ['Lenis', 'https://github.com/darkroomengineering/lenis'],
]
const link = 'text-fg underline underline-offset-4'

export default function ComparePage() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ '@graph': [{ '@type': 'TechArticle', headline: 'WASP compared with GSAP, Motion and Lenis', description, url: siteUrl() + path }, breadcrumbs([['WASP', '/wasp'], ['Compare', path]])] })} />
      <header className="mx-auto max-w-6xl px-4 pt-16 min-[137.5rem]:max-w-[96rem] md:px-8 md:pt-24">
        <h1 className="max-w-4xl font-display text-5xl leading-none font-extrabold text-balance uppercase md:text-7xl">WASP beside GSAP, Motion and Lenis</h1>
        <p className="mt-6 max-w-2xl text-lg text-pretty text-muted">WASP is lighter for the same job, asks for less motion when your visitor does, and lets you rewind a page. GSAP spends less time in script and has more plugins. Here is all of it, measured.</p>
      </header>
      <Weight />
      <div className="mx-auto max-w-6xl space-y-24 px-4 pb-24 min-[137.5rem]:max-w-[96rem] md:px-8">
        <section id="features" aria-labelledby="features-title" className="space-y-6">
          <h2 id="features-title" className="font-display text-3xl font-bold uppercase">
            What each one does
          </h2>
          <Table caption="Features and terms" head={['Subject', 'WASP', 'GSAP', 'Motion', 'Lenis']} rows={features} />
          <p className="max-w-3xl text-sm leading-6 text-pretty text-muted">
            Checked on {checked}. A dash means that we found nothing of the kind on the pages we read:{' '}
            {sources.map(([name, href], index) => (
              <span key={href}>
                {index > 0 && ', '}
                <a href={href} className={link}>
                  {name}
                </a>
              </span>
            ))}
            .
          </p>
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
            Imports: animate, timeline, stagger and onScroll from WASP; gsap and ScrollTrigger; animate, stagger and scroll from motion; animate from motion/mini; the default export of lenis. Measured on {waspResults.measured} in {waspResults.machine.browser} on {waspResults.machine.processor}, slowed down {waspResults.machine.slowedDown} times to stand in for a phone. Each figure is the middle of {waspResults.machine.runs} runs. Versions: {Object.entries(waspResults.versions).map((each) => each.join(' ')).join(', ')}.
          </p>
        </section>

        <section id="browsers" aria-labelledby="browsers-title" className="space-y-6">
          <h2 id="browsers-title" className="font-display text-3xl font-bold uppercase">
            Browsers
          </h2>
          <Table caption="First version with full support, and what happens in older ones" head={['Part', 'Chrome, Edge', 'Safari', 'Firefox', 'Without it']} rows={compatibility.map(({ part, chrome, safari, firefox, without }) => [part, chrome, safari, firefox, without])} />
        </section>

        <section aria-labelledby="move" className="space-y-4">
          <h2 id="move" className="font-display text-3xl font-bold uppercase">
            Moving over
          </h2>
          <p className="max-w-2xl leading-7 text-pretty text-muted">
            The guide lists{' '}
            <Link href="/docs/wasp/migrate" className={link}>
              what each GSAP and Lenis call becomes
            </Link>
            , and what to leave where it is. Both can run on one page while you do it.
          </p>
        </section>
        <Footer />
      </div>
    </main>
  )
}
