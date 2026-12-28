import { CopyButton } from '@/components/docs/CopyButton'
import { segmentedItem, segmentedList } from '@/components/docs/segmented-styles'
import { motion, type MotionName } from '@/lib/wefik/wasp-motion'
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
