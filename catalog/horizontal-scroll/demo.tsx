'use client'

import { HorizontalScroll, type HorizontalScrollProps } from '@/components/ui/horizontal-scroll'

const projects = [
  { title: 'Heather Mist', year: '2024', img: '/images/landscapes/heather-mist.webp', tag: 'Landscape' },
  { title: 'Green Ridges', year: '2023', img: '/images/landscapes/green-ridges.webp', tag: 'Aerial' },
  { title: 'Dark Ridge', year: '2024', img: '/images/mountains/dark-ridge.webp', tag: 'Mountains' },
  { title: 'Alpine Dusk', year: '2023', img: '/images/mountains/alpine-dusk.webp', tag: 'Golden hour' },
  { title: 'Storm Valley', year: '2024', img: '/images/landscapes/storm-valley.webp', tag: 'Drama' },
  { title: 'Rolling Meadows', year: '2023', img: '/images/landscapes/rolling-meadows.webp', tag: 'Rural' },
]

export default function HorizontalScrollDemo(props: HorizontalScrollProps) {
  return (
    <div className="w-full">
      <HorizontalScroll {...props} scrollHeight={props.scrollHeight ?? 2000}>
        {projects.map(({ title, year, img, tag }) => (
          <div key={title} className="relative h-[460px] w-80 shrink-0 overflow-hidden rounded-2xl">
            <img src={img} alt={title} className="h-full w-full object-cover" />
            <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/60 to-transparent p-5">
              <span className="mb-1 text-xs font-medium uppercase tracking-widest text-white/60">{tag} · {year}</span>
              <h3 className="font-[family-name:var(--font-instrument-serif)] text-xl font-normal text-white">{title}</h3>
            </div>
          </div>
        ))}
      </HorizontalScroll>
    </div>
  )
}
