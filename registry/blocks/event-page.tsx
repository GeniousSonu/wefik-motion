'use client'

import { useState } from 'react'
import { CircularText } from '@/components/ui/circular-text'
import { GravityText } from '@/components/ui/gravity-text'
import { SplitFlap } from '@/components/ui/split-flap'
import { TextTicker } from '@/components/ui/text-ticker'
import { useWasp } from '@/hooks/wefik/use-wasp'
import { cn } from '@/lib/utils'
import { enter, spring, timeline } from '@/lib/wefik/wasp'
import { onScroll } from '@/lib/wefik/wasp-scroll'

export interface FairSession {
  /** Start and end as "10:30". */
  start: string
  end: string
  title: string
  who: string
  room: string
}
export interface FairTicket {
  name: string
  price: string
  text: string
}
export interface EventPageProps {
  name?: string
  date?: string
  place?: string
  text?: string
  sessions?: FairSession[]
  tickets?: FairTicket[]
  /** Short phrases for the running band. */
  makers?: string[]
  /** Where the ticket buttons lead. */
  href?: string
}

const defaultSessions: FairSession[] = [
  { start: '10:00', end: '11:00', title: 'Cut your first lino', who: 'Rosa Imbert', room: 'Bench' },
  { start: '10:30', end: '11:15', title: 'Why old type is chipped', who: 'Henrik Voss', room: 'Hall' },
  { start: '11:30', end: '12:30', title: 'Ink from oak galls', who: 'Maud Oyelaran', room: 'Bench' },
  { start: '12:00', end: '12:45', title: 'A newspaper for one street', who: 'The Elm Row Press', room: 'Hall' },
  { start: '14:00', end: '15:30', title: 'Fold, stitch, trim: a book in ninety minutes', who: 'Yusuf Lind', room: 'Bench' },
  { start: '14:30', end: '15:15', title: 'Posters that got us in trouble', who: 'Three printers, one chair', room: 'Hall' },
  { start: '16:00', end: '17:00', title: 'Everyone pulls the last print', who: 'All of us', room: 'Yard' },
]
const defaultTickets: FairTicket[] = [
  { name: 'Door', price: '€8', text: 'The fair, the talks and the yard. Under twelves come free.' },
  { name: 'Bench', price: '€34', text: 'Everything above, a seat at two workshops, and what you make.' },
]
const defaultMakers = ['Linocut', 'Letterpress', 'Riso', 'Marbling', 'Small press', 'Woodblock', 'Zines', 'Bookbinding']

const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3))
/** Two sessions cannot both be seen if one starts before the other has ended. */
export const clash = (a: FairSession, b: FairSession) => minutes(a.start) < minutes(b.end) && minutes(b.start) < minutes(a.end)

const ink = 'border-[3px] border-[#141210]'

/** A page for a one-day fair, with a programme visitors can plan their day from. */
export function EventPage({ name = 'Inkwell', date = 'Sat 17 May', place = 'Old Tram Depot', text = 'A one-day fair for people who make things with ink, paper and more patience than sense.', sessions = defaultSessions, tickets = defaultTickets, makers = defaultMakers, href = '#tickets' }: EventPageProps) {
  const [room, setRoom] = useState('All')
  const [mine, setMine] = useState<string[]>([])
  const rooms = ['All', ...new Set(sessions.map((session) => session.room))]
  const plan = sessions.filter((session) => mine.includes(session.title))
  const root = useWasp<HTMLDivElement>(() => {
    timeline()
      .to('[data-letter]', { y: ['105%', '0%'], rotate: [8, 0] }, { ease: spring({ stiffness: 150, damping: 15 }), stagger: 0.06 })
      .to('[data-stamp]', { scale: [2.4, 1], rotate: [-60, 0], opacity: [0, 1] }, { duration: 0.45, ease: 'in', at: 0.7 })
      .to('[data-hero]', { y: [0, 5, 0] }, { duration: 0.16, ease: 'linear' })
      .to('[data-intro] > *', { opacity: [0, 1], y: [24, 0] }, { stagger: 0.08, at: 0.55 })
    onScroll({ trigger: '[data-tickets]', once: true, animation: enter('[data-tickets] > *', { y: [80, 0], rotate: [4, 0], opacity: [0, 1] }, { ease: spring({ stiffness: 130, damping: 14 }), stagger: 0.12 }) })
  })

  return (
    <div ref={root} className="overflow-x-clip bg-[#ffd60a] text-[#141210] selection:bg-[#141210] selection:text-[#ffd60a]">
      <header className="flex items-center justify-between px-5 py-5 text-lg font-bold md:px-8">
        <a href="#top">{name}</a>
        <nav aria-label="Page" className="flex gap-6">
          <a href="#programme" className="py-1 decoration-[3px] underline-offset-4 hover:underline">Programme</a>
          <a href="#tickets" className="py-1 decoration-[3px] underline-offset-4 hover:underline">Tickets</a>
        </nav>
      </header>
      <main id="top">
        <section data-hero aria-label={name} className="relative px-5 pb-10 md:px-8">
          <h1 aria-label={name} className="flex overflow-hidden text-[clamp(3.75rem,22.5vw,26rem)] leading-[0.95] font-black tracking-[-0.07em] uppercase">
            {[...name].map((letter, index) => (
              <span key={index} data-letter aria-hidden="true" className="inline-block">{letter}</span>
            ))}
          </h1>
          <div className="mt-6 grid items-end gap-10 md:grid-cols-[1fr_auto]">
            <div data-intro className="space-y-6">
              <p className="max-w-2xl text-2xl leading-snug font-semibold text-pretty md:text-4xl">{text}</p>
              <p className="flex flex-wrap gap-x-4 gap-y-2 text-[clamp(1.1rem,3.6vw,2.25rem)]">
                <SplitFlap text={date} length={10} cardColor="#141210" textColor="#ffd60a" />
                <SplitFlap text={place} length={14} cardColor="#141210" textColor="#ffd60a" />
              </p>
              <a href={href} className="inline-flex h-14 items-center bg-[#141210] px-8 text-lg font-bold text-[#ffd60a] transition-transform hover:-translate-y-1 motion-reduce:transition-none">Get a ticket</a>
            </div>
            <div data-stamp className="justify-self-end">
              <CircularText text="Bring an apron · Bring an apron · " size={210} fontSize={19} className="rounded-full bg-[#e8304a] font-bold text-[#141210]">
                <span className="-rotate-12 text-center text-2xl leading-none font-black uppercase">Ten till<br />six</span>
              </CircularText>
            </div>
          </div>
        </section>

        <div className="overflow-hidden py-8">
          <TextTicker items={makers} separator="✶" speed={90} className="-mx-4 -rotate-2 bg-[#141210] py-4 text-3xl font-black text-[#ffd60a] uppercase md:text-5xl" />
        </div>

        <section id="programme" className="grid gap-10 px-5 py-20 md:px-8 lg:grid-cols-[1fr_22rem]">
          <div>
            <h2 className="text-5xl font-black tracking-tight md:text-7xl">Plan your day</h2>
            <div role="group" aria-label="Room" className="mt-8 flex flex-wrap gap-2">
              {rooms.map((each) => (
                <button key={each} type="button" aria-pressed={room === each} onClick={() => setRoom(each)} className={cn(ink, 'h-11 px-5 font-bold transition-colors hover:bg-[#141210]/10 aria-pressed:bg-[#141210] aria-pressed:text-[#ffd60a]')}>
                  {each}
                </button>
              ))}
            </div>
            <ul className="mt-8 border-t-[3px] border-[#141210]">
              {sessions.filter((session) => room === 'All' || session.room === room).map((session) => {
                const chosen = mine.includes(session.title)
                const against = !chosen && plan.find((other) => clash(other, session))
                return (
                  <li key={session.title} className={cn('grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 border-b-[3px] border-[#141210] py-5 transition-colors sm:grid-cols-[7.5rem_1fr_auto]', chosen && 'bg-[#e8304a]')}>
                    <p className="font-bold tabular-nums sm:pl-3">{session.start} to {session.end}</p>
                    <div className="max-sm:order-last max-sm:col-span-2">
                      <h3 className="text-2xl leading-tight font-bold text-balance">{session.title}</h3>
                      <p>{session.who}, {session.room}{against && <span className="font-bold">. Clashes with {against.title}</span>}</p>
                    </div>
                    <button type="button" aria-pressed={chosen} aria-label={`${chosen ? 'Drop' : 'Add'} ${session.title}`} onClick={() => setMine((current) => (chosen ? current.filter((title) => title !== session.title) : [...current, session.title]))} className={cn(ink, 'mr-3 grid size-11 place-items-center rounded-full text-2xl leading-none font-bold transition-transform hover:scale-110 motion-reduce:transition-none', chosen && 'rotate-45 bg-[#141210] text-[#ffd60a]')}>
                      +
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
          <aside aria-label="Your day" className={cn(ink, 'self-start bg-[#fff7d1] p-6 lg:sticky lg:top-6')}>
            <h3 className="text-2xl font-black">Your day</h3>
            <div aria-live="polite">
              {plan.length ? (
                <ol className="mt-4 space-y-3">
                  {plan.map((session) => (
                    <li key={session.title} className="flex gap-3">
                      <span className="font-bold tabular-nums">{session.start}</span>
                      {session.title}
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-4">Nothing yet. Press a plus and it lands here, clashes and all.</p>
              )}
            </div>
          </aside>
        </section>

        <section id="tickets" className="px-5 py-20 md:px-8">
          <h2 className="text-5xl font-black tracking-tight md:text-7xl">Two kinds of ticket</h2>
          <div data-tickets className="mt-10 grid gap-6 md:grid-cols-2">
            {tickets.map((ticket, index) => (
              <a key={ticket.name} href={href} className={cn(ink, 'group block p-8 transition-[translate,box-shadow] duration-200 hover:-translate-1 hover:shadow-[8px_8px_0_#141210] focus-visible:-translate-1 focus-visible:shadow-[8px_8px_0_#141210] motion-reduce:transition-none', index % 2 ? 'bg-[#e8304a]' : 'bg-[#fff7d1]')}>
                <span className="flex items-baseline justify-between text-4xl font-black md:text-6xl">
                  {ticket.name} <span>{ticket.price}</span>
                </span>
                <span className="mt-6 block max-w-sm text-lg leading-snug font-semibold">{ticket.text}</span>
              </a>
            ))}
          </div>
        </section>
      </main>
      <footer className="border-t-[3px] border-[#141210]">
        <GravityText text="Wash your hands before you touch the prints" className="h-[26rem] px-5 pt-16 text-[clamp(2.25rem,7vw,6rem)] font-black" />
        <p className="flex flex-wrap justify-between gap-4 border-t-[3px] border-[#141210] px-5 py-6 font-bold md:px-8">
          {name}, {place}
          <a href="#top" className="underline decoration-[3px] underline-offset-4">Back to the top</a>
        </p>
      </footer>
    </div>
  )
}
