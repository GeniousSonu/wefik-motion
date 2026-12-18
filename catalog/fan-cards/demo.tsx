'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { FanCards, type FanCardsProps } from '@/components/ui/fan-cards'

const line = { stroke: '#161616', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
const skin = '#f4f4f4'

// Simple original line portraits, drawn for this demo.
function Face({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 140 140" aria-hidden="true" fill="none">
      {children}
    </svg>
  )
}

const faces = [
  <Face key="sara">
    <path d="M30 70c-8-28 12-48 40-48s46 18 40 46c-4 20-16 34-40 34S34 90 30 70Z" fill="#fff" {...line} />
    <path d="M48 66q6-5 12 0M80 66q6-5 12 0M62 92q8 6 16 0" {...line} />
    <path d="M30 60c4 24 10 40 24 52M110 60c-4 24-10 40-24 52" {...line} />
  </Face>,
  <Face key="mia">
    <circle cx="70" cy="74" r="38" fill={skin} {...line} />
    <path d="M32 60c-6-22 10-38 26-36 8-10 26-10 34 0 18-2 30 16 18 38-6-16-20-22-38-22-20 0-34 8-40 20Z" fill="#fff" {...line} />
    <circle cx="55" cy="74" r="3" fill="#161616" />
    <circle cx="85" cy="74" r="3" fill="#161616" />
    <path d="M60 92q10 8 20 0" {...line} />
  </Face>,
  <Face key="alex">
    <path d="M26 74c-8-30 6-54 44-54s52 24 44 54c-2 16-10 24-14 24H40c-4 0-12-8-14-24Z" fill="#fff" {...line} />
    <path d="M44 60h52v34c0 22-12 36-26 36S44 116 44 94Z" fill={skin} {...line} />
    <path d="M44 86c0 30 12 42 26 42s26-12 26-42c-8 8-16 10-26 10s-18-2-26-10Z" fill="#161616" />
    <path d="M54 70q6 5 12 0M76 70q6 5 12 0" {...line} />
  </Face>,
  <Face key="jordan">
    <circle cx="70" cy="76" r="36" fill={skin} {...line} />
    <path d="M32 80c-4-34 16-56 38-56s42 22 38 56c-2-22-12-34-38-34S34 58 32 80Z" fill="#fff" {...line} />
    <path d="M52 76h12M78 76h12M62 96q8 5 16 0" {...line} />
  </Face>,
  <Face key="ingrid">
    <path d="M24 70c-6-24 10-46 30-46 8-8 26-8 32 0 20 0 36 22 30 46-6 22-14 20-14 20H38s-8 2-14-20Z" fill="#fff" {...line} />
    <circle cx="70" cy="80" r="30" fill={skin} {...line} />
    <circle cx="58" cy="76" r="6" {...line} strokeWidth={2.4} />
    <circle cx="82" cy="76" r="6" {...line} strokeWidth={2.4} />
    <path d="M62 94q8 5 16 0" {...line} />
  </Face>,
]

const items: FanCardsProps['items'] = [
  { name: 'Sara Novak', role: 'Growth', bio: 'Data-driven and curious in equal measure. Sara finds the levers that move the needle.', avatar: faces[0] },
  { name: 'Mia Chen', role: 'Head of Design', bio: 'Mia turns complex problems into intuitive interfaces. Every pixel has a reason.', avatar: faces[1] },
  { name: 'Alex Rivera', role: 'Founder & CEO', bio: 'Obsessed with craft and product quality. Alex shapes the vision and makes sure everything ships with intent.', avatar: faces[2] },
  { name: 'Jordan Osei', role: 'Lead Engineer', bio: 'Jordan architects systems at scale. Calm under pressure, sharp on delivery.', avatar: faces[3] },
  { name: 'Ingrid Larsen', role: 'Operations', bio: 'The heartbeat of the team. Ingrid keeps things running so everyone else can focus.', avatar: faces[4] },
]

export default function FanCardsDemo(props: Omit<FanCardsProps, 'items'>) {
  const frame = useRef<HTMLDivElement>(null)
  const fan = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState({ scale: 1, width: 0 })

  // A short preview cannot hold the whole fan, so it is shrunk to fit its height, and given more width to match. The full page keeps it at full size.
  useLayoutEffect(() => {
    const measure = () => {
      if (!frame.current || !fan.current) return
      const scale = Math.min(1, (frame.current.clientHeight - 16) / fan.current.offsetHeight)
      setFit({ scale, width: frame.current.clientWidth / scale })
    }
    measure()
    const observer = new ResizeObserver(measure)
    if (frame.current) observer.observe(frame.current)
    if (fan.current) observer.observe(fan.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={frame} className="relative h-full w-full overflow-hidden">
      <div ref={fan} className="absolute top-1/2 left-1/2" style={{ width: fit.width || '100%', translate: '-50% -50%', scale: fit.scale, transformOrigin: 'center' }}>
        <FanCards {...props} items={items} />
      </div>
    </div>
  )
}
