'use client'

import { IsometricStack, type StackLayer } from '@/components/ui/isometric-stack'
import { LineReveal } from '@/components/ui/line-reveal'
import { useWasp } from '@/hooks/wefik/use-wasp'
import { animate, responsive, timeline } from '@/lib/wefik/wasp'
import { onScroll } from '@/lib/wefik/wasp-scroll'

export interface StudioProject {
  title: string
  place: string
  year: string
  text: string
  image: string
  alt: string
}
export interface StudioPageProps {
  name?: string
  /** One sentence, set large over the first picture. */
  statement?: string
  /** The opening picture. */
  cover: { image: string; alt: string }
  /** Four to eight read best. */
  projects: StudioProject[]
  about?: string
  /** How a building goes up, from the top down. */
  method?: StackLayer[]
  people?: { name: string; role: string }[]
  email?: string
  address?: string
}

const defaultMethod: StackLayer[] = [
  { title: 'Roof', text: 'Turf or slate, whichever is nearer.' },
  { title: 'Timber', text: 'Green oak, cut in winter and pegged by hand.' },
  { title: 'Stone', text: 'Lifted from the site itself wherever there is enough.' },
  { title: 'Ground', text: 'We spend the first month here, and draw nothing.' },
]
const defaultPeople = [
  { name: 'Ailsa Renwick', role: 'Architect' },
  { name: 'Tomos Pugh', role: 'Mason' },
  { name: 'Ines Duarte', role: 'Architect' },
  { name: 'Callum Orr', role: 'Joiner' },
]

/** A portfolio led by its pictures: one that opens to the edges, then a row that travels sideways as you scroll down. */
export function StudioPage({ name = 'Cairn', statement = 'We build houses that look as though the hill had the idea first', cover, projects, about = 'Cairn is four people in an old wool store. Two of us draw, two of us build, and nobody is allowed to do only one of those for long.', method = defaultMethod, people = defaultPeople, email = 'hello@cairn.example', address = 'The Wool Store, Quay Street' }: StudioPageProps) {
  const root = useWasp<HTMLDivElement>((page) => {
    onScroll({
      trigger: '[data-cover]',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.2,
      animation: timeline({ autoplay: false })
        .to('[data-frame]', { clipPath: ['inset(16% 24% 16% 24% round 6px)', 'inset(0% 0% 0% 0% round 0px)'] }, { duration: 1, ease: 'inOutSine' })
        .to('[data-frame] img', { scale: [1.25, 1] }, { duration: 1, ease: 'inOutSine', at: 0 })
        .to('[data-word]', { y: ['0vh', '-60vh'], opacity: [1, 0] }, { duration: 0.6, ease: 'in', at: 0 })
        .to('[data-statement]', { opacity: [0, 1], y: [50, 0] }, { duration: 0.4, ease: 'out', at: 0.7 }),
    })
    // Sideways travel needs a mouse wheel and some width. On a phone the row is an ordinary column.
    responsive({
      '(min-width: 900px) and (prefers-reduced-motion: no-preference)': () => {
        const [track, row] = [page.querySelector<HTMLElement>('[data-track]')!, page.querySelector<HTMLElement>('[data-row]')!]
        const distance = () => Math.max(row.scrollWidth - innerWidth, 0)
        track.style.height = `calc(100vh + ${distance()}px)`
        row.dataset.across = ''
        onScroll({ trigger: track, start: 'top top', end: 'bottom bottom', scrub: 0.15, animation: animate(row, { x: [0, -distance()] }, { ease: 'linear', autoplay: false }) })
        return () => {
          track.style.height = ''
          delete row.dataset.across
        }
      },
    })
  })

  return (
    <div ref={root} className="bg-[#f1eee7] font-serif text-[#23211d] selection:bg-[#23211d] selection:text-[#f1eee7]">
      <header className="absolute inset-x-0 top-0 z-20 flex items-baseline justify-between px-5 py-6 md:px-10">
        <a href="#top" className="text-xl">{name}</a>
        <nav aria-label="Page" className="flex gap-6">
          {[['#work', 'Work'], ['#method', 'Method'], ['#contact', 'Contact']].map(([href, label]) => (
            <a key={href} href={href} className="py-1 underline-offset-4 hover:underline">{label}</a>
          ))}
        </nav>
      </header>
      <main id="top">
        <section data-cover aria-label={name} className="relative h-[220vh]">
          <div className="sticky top-0 grid h-screen place-items-center overflow-hidden">
            <div data-frame className="absolute inset-0 overflow-hidden">
              <img src={cover.image} alt={cover.alt} className="size-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
              <p data-statement className="absolute inset-x-5 bottom-10 max-w-4xl text-4xl leading-[1.05] text-balance text-white md:inset-x-10 md:bottom-14 md:text-7xl">{statement}</p>
            </div>
            <h1 data-word className="relative text-[clamp(5rem,19vw,20rem)] leading-none tracking-[-0.05em] text-[#f1eee7]">{name}</h1>
          </div>
        </section>

        <section className="grid gap-12 px-5 py-28 md:grid-cols-[2fr_1fr] md:px-10 md:py-40">
          <LineReveal className="max-w-4xl text-3xl leading-[1.15] md:text-5xl">{about}</LineReveal>
          <ul className="self-end">
            {people.map((person) => (
              <li key={person.name} className="flex justify-between gap-6 border-t border-current/30 py-3 text-lg">
                {person.name} <span className="opacity-75">{person.role}</span>
              </li>
            ))}
          </ul>
        </section>

        <section id="work" aria-label="Work" data-track className="relative">
          <div className="overflow-hidden min-[900px]:sticky min-[900px]:top-0 min-[900px]:motion-safe:h-screen">
            <ol data-row className="group/row flex flex-col gap-16 px-5 data-across:h-full data-across:w-max data-across:flex-row data-across:items-center data-across:gap-[6vw] data-across:px-[10vw] min-[900px]:px-10">
              {projects.map((project, index) => (
                <li key={project.title} className="group-data-across/row:odd:-translate-y-[4vh] group-data-across/row:even:translate-y-[4vh]">
                  <figure className="group-data-across/row:w-[min(46vw,44rem)]">
                    <img src={project.image} alt={project.alt} loading={index > 1 ? 'lazy' : undefined} className="aspect-[4/3] w-full object-cover group-data-across/row:max-h-[58vh]" />
                    <figcaption className="mt-4 grid grid-cols-[1fr_auto] gap-x-6">
                      <h2 className="text-3xl leading-tight">{project.title}</h2>
                      <span className="pt-2">{project.year}</span>
                      <p className="mt-1 max-w-md leading-relaxed opacity-85">{project.text}</p>
                      <span className="mt-1">{project.place}</span>
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="method" className="px-5 py-28 md:px-10 md:py-40">
          <h2 className="text-4xl leading-tight md:text-6xl">Built from the bottom, explained from the top</h2>
          <IsometricStack layers={method} size={260} spread={58} lift={44} accent="#d9713f" plate="#fbfaf6" defaultPicked={2} className="mx-auto mt-16 max-w-4xl font-sans [&_button]:text-base" />
        </section>
      </main>
      <footer id="contact" className="bg-[#23211d] px-5 py-24 text-[#f1eee7] md:px-10 md:py-32">
        <p className="max-w-xl text-xl leading-relaxed">We take on three houses a year. If you have a piece of ground and some patience, tell us about it.</p>
        <a href={`mailto:${email}`} className="mt-8 inline-block text-[clamp(2rem,7.5vw,7rem)] leading-tight tracking-tight break-all underline decoration-1 underline-offset-[0.12em] transition-opacity hover:opacity-75">{email}</a>
        <p className="mt-16 flex flex-wrap justify-between gap-4">
          {address}
          <a href="#top" className="underline underline-offset-4">Back to the top</a>
        </p>
      </footer>
    </div>
  )
}
