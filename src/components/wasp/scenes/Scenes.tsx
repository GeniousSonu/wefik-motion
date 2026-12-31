import Link from 'next/link'
import { CopyButton } from '@/components/docs/CopyButton'
import { InstallCommand } from '@/components/docs/InstallCommand'
import { segmentedItem, segmentedList } from '@/components/docs/segmented-styles'
import { tileCss, tileHtml } from '@/components/wasp/samples'
import { presetPages } from '@/lib/preset-pages'
import { siteUrl } from '@/lib/seo'
import { forCopiedFiles, waspResults, waspSizes } from '@/lib/wasp-package'
import { motion, type MotionName } from '@/lib/wefik/wasp-motion'
import { presets } from '@/lib/wefik/wasp-presets'
import { generate } from '@/wasp-tools/generate'
import { Later } from './Later'

const title = 'font-display text-4xl leading-none font-extrabold uppercase md:text-6xl'
const button = 'min-h-11 rounded-lg border border-border bg-surface px-4 text-sm font-medium transition-colors hover:border-muted md:min-h-9'

export function OneClock() {
  return (
    <Later scene="dots" id="clock" data-scene="One clock" aria-labelledby="clock-title" className="px-4 py-24 md:px-8 md:py-32">
      <div className="mx-auto max-w-[90rem] space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <h2 id="clock-title" className={title}>
            <span data-count>500</span> dots, one loop
          </h2>
          <p className="max-w-sm text-sm text-pretty text-muted">Every dot is an animation of its own, and one frame loop runs them all. Press anywhere to start the wave from there.</p>
        </div>
        <canvas aria-hidden="true" className="block h-[60svh] min-h-72 w-full cursor-pointer rounded-2xl bg-[#0a0a0a]" />
        <dl className="grid grid-cols-3 gap-3 border-t border-border pt-4">
          {[
            ['running', 'Animations running'],
            ['loops', 'Frame loops'],
            ['time', 'Between frames'],
          ].map(([name, label]) => (
            <div key={name}>
              <dt className="text-xs text-muted md:text-sm">{label}</dt>
              <dd data-out={name} className="font-display text-3xl font-extrabold tabular-nums md:text-6xl">
                –
              </dd>
            </div>
          ))}
        </dl>
        <p className="max-w-xl text-sm text-pretty text-muted">Scroll on until the dots have left the screen and watch the first number. Nobody can see them, so they stop.</p>
      </div>
    </Later>
  )
}

const about: Record<MotionName, string> = {
  fluid: 'The everyday one',
  glide: 'Travels far',
  snap: 'Menus and toggles',
  spring: 'Passes its mark by a hair',
  elastic: 'Swings before it rests',
  cinematic: 'Whole scenes',
  pop: 'Small rewards',
  reveal: 'Masks and text',
  flow: 'Never quite stops',
  precision: 'Even in the middle',
}
const curveOf = (name: MotionName) => Array.from({ length: 41 }, (_, at) => `${at ? 'L' : 'M'}${at} ${(20 - motion[name].ease(at / 40) * 20).toFixed(2)}`).join('')

export function TenFeels() {
  return (
    <Later scene="feels" id="feels" data-scene="Ten feels" aria-labelledby="feels-title" className="mx-auto max-w-6xl overflow-x-clip px-4 py-24 md:px-8 md:py-32">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
        <h2 id="feels-title" className={title}>
          Ten feels
        </h2>
        <button type="button" data-race className={button}>
          Race them all
        </button>
      </div>
      <ol className="mt-8 divide-y divide-border border-y border-border">
        {(Object.keys(motion) as MotionName[]).map((name) => (
          <li key={name} data-lane={name} className="flex items-center gap-3 md:gap-6">
            <button type="button" data-run className="group flex min-h-13 min-w-0 grow cursor-pointer items-center gap-3 text-left md:gap-6">
              <span className="w-18 shrink-0 md:w-52">
                <span className="sr-only">Run </span>
                <span className="block text-sm font-medium capitalize">{name}</span>
                <span className="hidden text-xs text-muted md:block">{about[name]}</span>
              </span>
              <span aria-hidden="true" className="relative h-6 min-w-0 grow pr-10 sm:pr-14">
                <span className="absolute top-1/2 right-10 left-0 sm:right-14 h-px bg-border" />
                <span data-runner className="wasp-runner relative block h-6">
                  <span className="block size-6 rounded-full" />
                </span>
              </span>
              <span aria-hidden="true" className="hidden w-12 shrink-0 text-right font-mono text-xs text-muted tabular-nums sm:block">
                {motion[name].duration} s
              </span>
              <svg aria-hidden="true" viewBox="0 0 40 20" className="h-5 w-10 shrink-0 overflow-visible" fill="none">
                <path data-curve d={curveOf(name)} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
            <CopyButton text={`animate('.card', { y: [40, 0] }, motion.${name})`} label={`Copy the code for ${name}`} className="size-9" />
          </li>
        ))}
      </ol>
    </Later>
  )
}

const panels = [
  { name: 'Trigger', picture: 'storm-valley', text: 'Something starts when it comes into view.', code: "onScroll({ trigger: '.card', animation })" },
  { name: 'Scrub', picture: 'golden-terraces', text: 'The scrollbar becomes the playhead.', code: "onScroll({ trigger: '.card', scrub: true, animation })" },
  { name: 'Pin', picture: 'dune-road', text: 'A scene holds still until it has played.', code: "onScroll({ trigger: '.scene', pin: true, scrub: true, animation })" },
  { name: 'Depth', picture: 'heather-mist', text: 'What is near moves more than what is far.', code: "line.to('.far', { x: ['9%', '-9%'] }, { at: 0 })" },
]

export function ScrollStory() {
  return (
    <Later scene="story" id="scroll" data-scene="Scroll" aria-labelledby="scroll-title" className="wasp-story relative bg-raised">
      <div className="wasp-story-hold flex flex-col gap-4 overflow-hidden pt-20 pb-24">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3 px-4 md:px-8">
          <h2 id="scroll-title" className={title}>
            Down goes sideways
          </h2>
          <div role="group" aria-label="Wheel scrolling" className={`${segmentedList} bg-bg! pointer-coarse:hidden motion-reduce:hidden`}>
            <button type="button" data-smooth="off" aria-pressed="true" className={`${segmentedItem} aria-pressed:bg-raised!`}>
              Native
            </button>
            <button type="button" data-smooth="on" aria-pressed="false" className={`${segmentedItem} aria-pressed:bg-raised!`}>
              Smooth
            </button>
          </div>
        </div>
        <div data-preview className="wasp-story-view min-h-0 grow" tabIndex={-1}>
          <div data-track className="flex h-full" style={{ width: `${panels.length * 100}%` }}>
            {panels.map(({ name, picture, text, code }) => (
              <article key={name} className="relative grid h-full min-h-80 min-w-0 flex-1 place-items-center overflow-hidden px-4 md:px-8">
                <div className="absolute inset-x-4 inset-y-0 overflow-hidden rounded-2xl md:inset-x-[16%]">
                  <div data-far aria-hidden="true" className="absolute inset-y-0 -inset-x-[30%] bg-cover bg-center" style={{ backgroundImage: `url(/images/landscapes/${picture}.webp)` }} />
                </div>
                <h3 data-near className="wasp-story-word pointer-events-none relative self-center font-display leading-none font-extrabold text-white uppercase">
                  {name}
                </h3>
                <div className="absolute bottom-3 left-7 max-w-[calc(100%-3.5rem)] space-y-1 rounded-xl bg-bg p-4 md:left-[18%] md:max-w-lg">
                  <p className="font-medium">{text}</p>
                  <code className="block font-mono text-xs break-words text-muted">{code}</code>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </Later>
  )
}

const cards = [
  ['Misty chapel', 'misty-chapel'],
  ['Farm hills', 'farm-hills'],
  ['Green ridges', 'green-ridges'],
  ['Dry valley', 'dry-valley'],
  ['Stormy fields', 'stormy-fields'],
]
const sliders = [
  { name: 'stiffness', text: 'How hard it pulls', min: 40, max: 500, value: 170 },
  { name: 'damping', text: 'How soon it rests', min: 4, max: 40, value: 14 },
]

export function CardStack() {
  return (
    <Later scene="stack" id="touch" data-scene="Touch" aria-labelledby="touch-title" className="overflow-x-clip px-4 py-24 md:px-8 md:py-32">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
        <div className="order-2 space-y-6 lg:order-1">
          <h2 id="touch-title" className={title}>
            Flick a card
          </h2>
          <p className="max-w-md text-pretty text-muted">Drag it a little and it comes back. Throw it and it goes to the bottom of the pile. The sliders change the spring even while a card is in the air.</p>
          <div className="max-w-md space-y-4">
            {sliders.map(({ name, text, min, max, value }) => (
              <label key={name} className="block text-sm">
                <span className="flex justify-between gap-4">
                  <span>
                    <span className="font-medium capitalize">{name}</span> <span className="text-muted">{text}</span>
                  </span>
                  <span data-value={name} className="font-mono tabular-nums">
                    {value}
                  </span>
                </span>
                <input type="range" name={name} aria-label={name} min={min} max={max} defaultValue={value} className="mt-1 h-8 w-full cursor-pointer" />
              </label>
            ))}
          </div>
          <code data-code className="block font-mono text-sm">{`{ stiffness: ${sliders[0].value}, damping: ${sliders[1].value} }`}</code>
          <div className="flex gap-2">
            <button type="button" data-throw="-1" className={button}>
              Throw left
            </button>
            <button type="button" data-throw="1" className={button}>
              Throw right
            </button>
          </div>
        </div>
        <div className="order-1 grid h-96 place-items-center *:[grid-area:1/1] md:h-[30rem] lg:order-2">
          {cards.map(([name, picture], index) => (
            <div key={name} data-card className="wasp-card select-none" style={{ zIndex: cards.length - index }}>
              <div style={{ transform: `translate3d(0, ${index * 24}px, 0) rotate(${Math.min(index, 1) * (index % 2 ? 5 : -5)}deg) scale(${1 - index * 0.05})` }} className="flex h-80 w-60 flex-col justify-end rounded-2xl border-4 border-white bg-cover bg-center p-3 shadow-xl md:h-96 md:w-72">
                <span className="absolute inset-0 -z-10 rounded-xl bg-cover bg-center" style={{ backgroundImage: `url(/images/landscapes/${picture}.webp)` }} />
                <span className="self-start rounded-md bg-white px-2.5 py-1 text-sm font-medium text-[#0a0a0a]">{name}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Later>
  )
}

const tiles = [...cards, ['Dune road', 'dune-road'], ['Heather mist', 'heather-mist'], ['Storm valley', 'storm-valley']]

export function FlowScene() {
  return (
    <Later scene="flow" id="flow" data-scene="Flow" aria-labelledby="flow-title" className="mx-auto max-w-6xl overflow-x-clip px-4 py-24 md:px-8 md:py-32">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
        <h2 id="flow-title" className={title}>
          Move anything
        </h2>
        <p className="max-w-sm text-sm text-pretty text-muted">WASP Flow is one call around any change to the layout. Press a picture. Then press everything else, as fast as you like: whatever is moving goes on from where it is.</p>
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Layout" className={segmentedList}>
          {['Grid', 'List', 'Groups'].map((name) => (
            <button key={name} type="button" data-layout-to={name.toLowerCase()} aria-pressed={name === 'Grid'} className={segmentedItem}>
              {name}
            </button>
          ))}
        </div>
        <button type="button" data-do="shuffle" className={button}>
          Shuffle
        </button>
        <button type="button" data-do="remove" className={button}>
          Take one away
        </button>
        <button type="button" data-do="add" disabled className={`${button} disabled:opacity-50`}>
          Put one back
        </button>
      </div>
      <div data-board data-layout="grid" className="wasp-board mt-6">
        <ul>
          {tiles.map(([name, picture]) => (
            <li key={name} data-tile>
              <button type="button" aria-pressed="false">
                <span className="sr-only">Enlarge </span>
                <span className="wasp-board-frame">
                  {/* eslint-disable-next-line @next/next/no-img-element -- the scene changes its size, and it is already small */}
                  <img src={`/images/landscapes/${picture}.webp`} alt="" loading="lazy" />
                </span>
                <span className="wasp-board-name">{name}</span>
              </button>
            </li>
          ))}
        </ul>
        <ul hidden />
      </div>
      <div className="mt-6 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3 border-t border-border pt-4">
        <code data-code className="block font-mono text-sm break-words">
          {'flow(() => list.append(first))'}
        </code>
        <p className="text-sm text-muted">
          {waspSizes['+ flow']} kB more than the core.{' '}
          <Link href="/docs/wasp/flow" className="text-fg underline underline-offset-4">
            How to use it
          </Link>
        </p>
      </div>
    </Later>
  )
}

export function BudgetScene() {
  return (
    <Later scene="budget" id="budget" data-scene="Budget" aria-labelledby="budget-title" className="mx-auto max-w-6xl px-4 py-24 md:px-8 md:py-32">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
        <h2 id="budget-title" className={title}>
          Looks can wait
        </h2>
        <p className="max-w-sm text-sm text-pretty text-muted">Stress this page until it stutters. WASP Budget notices the late frames and rests the specks, which are only for looks. The bar is not, so it plays on.</p>
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2">
        <button type="button" data-stress aria-pressed="false" className={`${button} disabled:opacity-50`}>
          Stress this page
        </button>
        <button type="button" role="switch" data-guard aria-checked="true" className="wasp-switch min-h-11 text-sm font-medium disabled:opacity-50 md:min-h-9">
          <span aria-hidden="true" />
          Budget
        </button>
      </div>
      <div data-stage data-level="full" aria-hidden="true" className="wasp-specks mt-6">
        <div>
          <div data-bar />
        </div>
      </div>
      <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-border pt-4">
        {[
          ['rate', 'Frames a second'],
          ['level', 'Specks'],
          ['work', 'Extra work a frame'],
        ].map(([name, label]) => (
          <div key={name} className="min-w-0">
            <dt className="text-xs text-muted md:text-sm">{label}</dt>
            <dd data-out={name} className="font-display text-2xl font-extrabold tabular-nums md:text-5xl">
              –
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-6 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3 border-t border-border pt-4">
        <code className="block font-mono text-sm break-words">{'animate(specks, drift, { repeat: Infinity, decorative: true })'}</code>
        <p className="text-sm text-muted">
          {waspSizes['+ budget']} kB more than the core.{' '}
          <Link href="/docs/wasp/budget" className="text-fg underline underline-offset-4">
            How to use it
          </Link>
        </p>
      </div>
    </Later>
  )
}

const groups = [...new Set(Object.values(presets).map(({ group }) => group))]

export function PresetWall() {
  return (
    <Later scene="wall" id="presets" data-scene="Presets" aria-labelledby="presets-title" className="mx-auto max-w-[90rem] px-4 py-24 md:px-8 md:py-32">
      <style dangerouslySetInnerHTML={{ __html: tileCss }} />
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <h2 id="presets-title" className={title}>
          Thirty presets
        </h2>
        <div role="group" aria-label="Show" className={`${segmentedList} flex! flex-wrap`}>
          {['All', ...groups].map((group) => (
            <button key={group} type="button" data-group={group} aria-pressed={group === 'All'} className={segmentedItem}>
              {group}
            </button>
          ))}
        </div>
      </div>
      <ul className="mt-8 grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-4">
        {presetPages.map(({ name, title: label, href }) => (
          <li key={name} data-tile={name} className="min-w-0 overflow-hidden rounded-2xl border border-border">
            {/* The samples are ours and fixed at build time. */}
            <div data-stage data-preview data-wasp-native role="group" aria-label={`${label}, live`} tabIndex={presets[name].on === 'scroll' ? 0 : undefined} className={`wasp-tile no-scrollbar relative h-60 bg-surface ${presets[name].on === 'scroll' ? 'overflow-y-auto' : 'overflow-hidden'}`} dangerouslySetInnerHTML={{ __html: presets[name].on === 'scroll' ? `<div data-wasp-page>${tileHtml(name)}</div>` : tileHtml(name) }} />
            <div className="flex items-center gap-1 border-t border-border py-1 pr-1 pl-4">
              <Link href={href} className="flex min-h-9 min-w-0 grow items-center text-sm font-medium underline-offset-4 hover:underline">
                {label}
              </Link>
              <button type="button" data-replay aria-label={`Replay ${label}`} className="h-9 rounded-md px-2 text-sm text-muted transition-colors hover:bg-raised hover:text-fg">
                Replay
              </button>
              <CopyButton text={forCopiedFiles(generate({ preset: name, framework: 'js', selector: '.card' }).code)} label={`Copy the code for ${label}`} className="size-9" />
            </div>
          </li>
        ))}
      </ul>
    </Later>
  )
}

const names = ['WASP', 'Motion mini', 'Lenis', 'GSAP', 'Motion']
const heaviest = Math.max(...Object.values(waspResults.gzipKb).flatMap((job) => Object.values(job)))
const missing = [
  ['GSAP', 'Morphs between shapes of any kind, a visual developer tool with a timeline, and well over a decade of answers to every question. It also spends less time in script than WASP does.'],
  ['Motion', 'Layout animation that notices a change by itself, where WASP Flow needs a call around it, and exit animation tied to React.'],
  ['Lenis', 'Endless scrolling, sideways wheels, and years of use on sites of every kind.'],
]

export function Weight() {
  return (
    <section id="weight" data-scene="Weight" aria-labelledby="weight-title" className="mx-auto max-w-6xl space-y-10 px-4 min-[137.5rem]:max-w-[96rem] py-24 md:px-8 md:py-32">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
        <h2 id="weight-title" className={title}>
          What it weighs
        </h2>
        <p className="max-w-sm text-sm text-pretty text-muted">Kilobytes a visitor downloads for the same job, minified and compressed. Built and weighed on {waspResults.measured}.</p>
      </div>
      <div className="space-y-8">
        {Object.entries(waspResults.gzipKb).map(([job, sizes]) => (
          <div key={job} className="space-y-2">
            <h3 className="font-medium">{job}</h3>
            <dl className="space-y-2">
            {names.flatMap((name) => {
              const size = (sizes as Record<string, number>)[name]
              return size === undefined ? [] : [
                <div key={name} className="grid grid-cols-[6rem_minmax(0,1fr)_3.5rem] items-center gap-3 text-sm">
                  <dt className={name === 'WASP' ? 'font-medium' : 'text-muted'}>{name}</dt>
                  <dd aria-hidden="true" className="h-5">
                    <span className={`block h-full rounded-sm ${name === 'WASP' ? 'bg-fg' : 'bg-border'}`} style={{ width: `${(size / heaviest) * 100}%` }} />
                  </dd>
                  <dd className="text-right font-mono tabular-nums">{size.toFixed(1)}</dd>
                </div>,
              ]
            })}
            </dl>
          </div>
        ))}
      </div>
      <p className="max-w-3xl text-sm leading-6 text-pretty text-muted">
        Versions: {Object.entries(waspResults.versions).map((each) => each.join(' ')).join(', ')}. The imports are named under <a href="#measured" className="text-fg underline underline-offset-4">Measured</a>, with frame times. Motion’s mini animate is smaller than WASP: it hands CSS properties straight to the browser.
      </p>
      <div>
        <h3 className="text-lg font-medium">What they do and WASP does not</h3>
        <dl className="mt-4 grid gap-6 md:grid-cols-3">
          {missing.map(([name, text]) => (
            <div key={name} className="border-t border-border pt-3">
              <dt className="font-medium">{name}</dt>
              <dd className="mt-1 text-sm leading-6 text-pretty text-muted">{text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

export function Ending() {
  return (
    <Later scene="ending" id="ending" data-scene="Ending" aria-labelledby="ending-title" className="px-4 py-32 md:px-8 md:py-48">
      <div className="mx-auto max-w-3xl space-y-8 text-center">
        <h2 id="ending-title" className="font-display text-6xl leading-none font-extrabold uppercase md:text-8xl">
          Now play it back
        </h2>
        <button type="button" data-rewind className="min-h-12 rounded-lg bg-fg px-6 font-medium text-bg transition-opacity hover:opacity-85">
          Rewind the page
        </button>
        <div className="text-left">
          <InstallCommand name="use-wasp" base={siteUrl()} />
        </div>
      </div>
    </Later>
  )
}
