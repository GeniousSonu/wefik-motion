'use client'

import { useState } from 'react'
import { BlurText } from '@/components/ui/blur-text'
import { DeviceMockup } from '@/components/ui/device-mockup'
import { LetterButton } from '@/components/ui/letter-button'
import { LineReveal } from '@/components/ui/line-reveal'
import { RollingNumber } from '@/components/ui/rolling-number'
import { useWasp } from '@/hooks/wefik/use-wasp'
import { cn } from '@/lib/utils'
import { enter } from '@/lib/wefik/wasp'
import { onScroll } from '@/lib/wefik/wasp-scroll'

export interface TidePlace {
  name: string
  /** Minutes after midnight of the first high water. */
  high: number
  /** Metres at high and at low water. */
  range: [high: number, low: number]
}
export interface TideMoment {
  /** Hour of the day, 0 to 24. */
  hour: number
  title: string
  text: string
}

const CYCLE = 745 // Minutes from one high water to the next.
/** Height of the water, as a smooth wave between the two levels. */
export const tideAt = ({ high, range: [top, low] }: TidePlace, minutes: number) => low + ((top - low) * (1 + Math.cos(((minutes - high) / CYCLE) * Math.PI * 2))) / 2
const clock = (minutes: number) => `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}:${String(Math.round(minutes % 60)).padStart(2, '0')}`

const defaultPlaces: TidePlace[] = [
  { name: 'Mevagissey', high: 386, range: [5.1, 0.9] },
  { name: 'Staithes', high: 262, range: [5.4, 0.8] },
  { name: 'Portree', high: 415, range: [4.7, 1.2] },
  { name: 'Tenby', high: 438, range: [7.9, 1.1] },
]
const defaultDay: TideMoment[] = [
  { hour: 6.4, title: 'The water is in', text: 'Deep enough to swim off the steps. Tern tells you how long that lasts, in hours and not in tables.' },
  { hour: 10, title: 'It starts to leave', text: 'The slip is still wet. If the boat needs to come out, this is your half hour.' },
  { hour: 12.7, title: 'The beach comes back', text: 'Half a mile of sand that was not there at breakfast. Tern has already worked out when you need to turn round.' },
  { hour: 18.8, title: 'And in again', text: 'Your phone taps you once, twenty minutes before the causeway floods. Then it leaves you alone.' },
]

/** The whole day as one line, in a box `width` by `height`. */
function wave(place: TidePlace, width: number, height: number) {
  const [top, low] = place.range
  return Array.from({ length: 97 }, (_, step) => `${step ? 'L' : 'M'}${((step / 96) * width).toFixed(1)} ${(height - ((tideAt(place, step * 15) - low) / (top - low)) * height).toFixed(1)}`).join('')
}

function TideScreen({ place }: { place: TidePlace }) {
  const [minutes, setMinutes] = useState(522)
  const [top, low] = place.range
  const level = (tideAt(place, minutes) - low) / (top - low)
  const rising = tideAt(place, minutes + 5) > tideAt(place, minutes)
  return (
    <div className="relative flex size-full flex-col justify-between overflow-hidden bg-[#dfeae5] px-[8cqi] pt-[19cqi] pb-[10cqi] text-[#10221f]">
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 bg-[#1d6b62] transition-[height] duration-700 ease-out motion-reduce:transition-none" style={{ height: `${24 + level * 48}%` }}>
        <svg viewBox="0 0 200 12" preserveAspectRatio="none" className="absolute bottom-full h-3 w-full fill-[#1d6b62]"><path d="M0 12V6q25-10 50 0t50 0 50 0 50 0v6z" /></svg>
      </div>
      <div className="relative">
        <p className="text-[7cqi] font-medium">{place.name}</p>
        <RollingNumber value={tideAt(place, minutes)} format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }} className="text-[30cqi] leading-none font-medium tracking-tighter" />
        <p className="text-[6cqi]">metres and {rising ? 'rising' : 'falling'}</p>
      </div>
      <label className="relative block text-[6cqi] text-white">
        <span className="flex justify-between">
          Time <output>{clock(minutes)}</output>
        </span>
        <input type="range" min={0} max={1439} step={5} value={minutes} onChange={(event) => setMinutes(Number(event.target.value))} className="h-8 w-full cursor-ew-resize accent-[#f2542d]" />
      </label>
    </div>
  )
}

function Day({ place, moments }: { place: TidePlace; moments: TideMoment[] }) {
  const [now, setNow] = useState(0)
  const root = useWasp<HTMLElement>(
    (section) => {
      const boat = section.querySelector<SVGGElement>('[data-boat]')!
      const place_ = place
      const [top, low] = place_.range
      onScroll({
        trigger: section,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: ({ progress }) => {
          const hour = moments[0].hour + (moments[moments.length - 1].hour - moments[0].hour) * progress
          const slope = tideAt(place_, hour * 60 + 10) - tideAt(place_, hour * 60 - 10)
          boat.setAttribute('transform', `translate(${(hour / 24) * 1200} ${220 - ((tideAt(place_, hour * 60) - low) / (top - low)) * 220}) rotate(${-slope * 26})`)
          setNow(moments.reduce((best, moment, index) => (Math.abs(moment.hour - hour) < Math.abs(moments[best].hour - hour) ? index : best), 0))
        },
      })
    },
    [place, moments],
  )
  return (
    <section ref={root} id="day" aria-label="A day with the tide" className="relative bg-[#10221f] text-[#e9f1ed]" style={{ height: `${moments.length * 85}vh` }}>
      <div className="sticky top-0 flex h-screen flex-col justify-between overflow-hidden pt-24">
        <div className="mx-auto grid w-full max-w-6xl px-5 md:px-10">
          {moments.map((moment, index) => (
            <div key={moment.title} aria-hidden={index !== now} className={cn('max-w-xl transition-[opacity,translate] duration-500 [grid-area:1/1] motion-reduce:transition-none', index === now ? '' : index < now ? '-translate-y-6 opacity-0' : 'translate-y-6 opacity-0')}>
              <p className="text-lg text-[#ff9a7c]">{clock(moment.hour * 60)}</p>
              <h2 className="mt-2 text-5xl leading-[0.95] font-medium tracking-tight md:text-7xl">{moment.title}</h2>
              <p className="mt-5 text-lg leading-relaxed text-pretty">{moment.text}</p>
            </div>
          ))}
        </div>
        <svg viewBox="0 -60 1200 360" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className="h-[52vh] w-full">
          <path d={`${wave(place, 1200, 220)}V300H0Z`} fill="#1d6b62" />
          <g data-boat>
            <path d="M-26-8H26L17 6H-17Z" fill="#f2542d" />
            <path d="M-2-12V-52L20-14Z" fill="#e9f1ed" />
          </g>
        </svg>
      </div>
    </section>
  )
}

export interface LaunchPageProps {
  name?: string
  headline?: string
  text?: string
  places?: TidePlace[]
  day?: TideMoment[]
  /** Price of a year, in euros. */
  price?: number
  /** Where the download buttons lead. */
  href?: string
}

/** A product page for a small phone app, told as one day of the thing it measures. */
export function LaunchPage({ name = 'Tern', headline = 'Know when the sea comes back', text = 'A tide clock for people who swim, sail, dig for cockles or just like to walk home dry.', places = defaultPlaces, day = defaultDay, price = 12, href = '#price' }: LaunchPageProps) {
  const [picked, setPicked] = useState(0)
  const place = places[picked]
  const list = useWasp<HTMLUListElement>((element) => {
    onScroll({ trigger: element, once: true, animation: enter('li', 'rise', { stagger: 0.07 }) })
  })
  return (
    <div className="bg-[#eef3ee] text-[#10221f] selection:bg-[#f2542d] selection:text-white">
      <header className="absolute inset-x-0 top-0 z-20 mx-auto flex max-w-6xl items-center justify-between px-5 py-6 md:px-10">
        <a href="#top" className="text-2xl font-semibold tracking-tight">{name}</a>
        <nav aria-label="Page" className="flex items-center gap-6 text-sm font-medium">
          <a href="#day" className="py-2 underline-offset-4 hover:underline max-sm:hidden">The day</a>
          <a href="#places" className="py-2 underline-offset-4 hover:underline max-sm:hidden">Places</a>
          <a href="#price" className="py-2 underline-offset-4 hover:underline">Price</a>
        </nav>
      </header>
      <main id="top">
        <section aria-label={name} className="relative overflow-hidden">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-32 pb-28 md:grid-cols-[1.35fr_1fr] md:px-10 md:pt-36 md:pb-40">
            <div>
              <BlurText as="h1" text={headline} className="text-[clamp(3.25rem,9vw,7rem)] leading-[0.9] font-medium tracking-[-0.045em] text-balance" />
              <p className="mt-8 max-w-md text-xl leading-snug text-pretty">{text}</p>
              <LetterButton onClick={() => (location.href = href)} hoverLabel="Mind the causeway" size="lg" className="mt-9 bg-[#f2542d] text-[#10221f] dark:bg-[#f2542d] dark:text-[#10221f]">
                {`Get ${name}`}
              </LetterButton>
            </div>
            <DeviceMockup device="phone" turn={-14} className="mx-auto w-60 max-w-none md:w-68">
              <TideScreen place={place} />
            </DeviceMockup>
          </div>
          <svg viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-x-0 bottom-0 h-16 w-full fill-[#10221f] md:h-24">
            <path d="M0 90V52c180-46 320-46 480-14s320 42 500 6 300-40 460-6v52z" />
          </svg>
        </section>
        <Day place={{ name: '', high: 384, range: [5, 1] }} moments={day} />
        <section id="places" className="mx-auto max-w-6xl px-5 py-28 md:px-10 md:py-40">
          <LineReveal as="h2" className="max-w-3xl text-4xl leading-[1.02] font-medium tracking-tight md:text-6xl">Every harbour keeps its own time. Pick yours.</LineReveal>
          <ul ref={list} className="mt-14 border-t border-current">
            {places.map((each, index) => (
              <li key={each.name} className="border-b border-current/25">
                <button type="button" aria-pressed={index === picked} onClick={() => setPicked(index)} className="group grid w-full grid-cols-[1fr_auto] items-center gap-x-6 gap-y-3 py-5 text-left md:grid-cols-[16rem_1fr_auto]">
                  <span className="text-2xl font-medium tracking-tight transition-[translate] duration-300 group-hover:translate-x-2 group-aria-pressed:translate-x-2 md:text-3xl">{each.name}</span>
                  <svg viewBox="-2 -4 604 48" preserveAspectRatio="none" aria-hidden="true" className="order-last h-10 w-full fill-none stroke-current opacity-40 transition-[opacity,stroke] group-aria-pressed:stroke-[#c93a16] group-aria-pressed:opacity-100 max-md:col-span-2 md:order-none">
                    <path d={wave(each, 600, 40)} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
                  </svg>
                  <span className="text-right tabular-nums">
                    High {clock(each.high)}
                    <span className="block opacity-75">{each.range[0].toFixed(1)} m</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm">Sample times for this page. Do not steer by them.</p>
        </section>
        <section id="price" className="bg-[#f2542d] px-5 py-28 text-center text-[#10221f] md:py-36">
          <h2 className="text-xl font-medium">One price, once a year</h2>
          <RollingNumber value={price} format={{ style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }} className="mt-4 text-[clamp(7rem,24vw,17rem)] leading-none font-medium tracking-[-0.06em]" />
          <p className="mx-auto mt-6 max-w-md text-lg text-pretty">All coasts, no adverts, works without a signal. If you never go near the sea that year, write to us and have it back.</p>
          <a href={href} className="mt-9 inline-flex h-13 items-center rounded-full bg-[#10221f] px-8 font-medium text-white transition-opacity hover:opacity-85">{`Get ${name}`}</a>
        </section>
      </main>
      <footer className="flex flex-wrap justify-between gap-4 bg-[#10221f] px-5 py-10 text-sm text-[#e9f1ed] md:px-10">
        <p>{name}, made by three people and a dog in a net loft.</p>
        <a href="#top" className="underline underline-offset-4">Back to high water</a>
      </footer>
    </div>
  )
}
