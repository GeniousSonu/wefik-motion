'use client'

import { SwipeDeck, type SwipeDeckProps } from '@/components/ui/swipe-deck'

const roles = [
  { title: 'Senior product designer', team: 'Growth', level: 'Senior', remote: true, years: '4–6 yrs', note: 'Own the end-to-end experience for our growth funnel, from onboarding to first value moment.' },
  { title: 'Staff backend engineer', team: 'Platform', level: 'Staff', remote: false, years: '7+ yrs', note: 'Lead the architecture of our data pipeline and mentor three junior engineers.' },
  { title: 'Growth marketer', team: 'Marketing', level: 'Mid', remote: true, years: '2–4 yrs', note: 'Run paid and organic experiments across search, social, and content channels.' },
  { title: 'Site reliability engineer', team: 'Infra', level: 'Senior', remote: true, years: '5+ yrs', note: 'Own uptime, incident response, and the internal deployment platform.' },
  { title: 'iOS engineer', team: 'Mobile', level: 'Mid', remote: false, years: '3–5 yrs', note: 'Build the native iOS app from scratch alongside an existing Android team.' },
]

const badge = (text: string) => (
  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-neutral-100 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300">{text}</span>
)

const cards = roles.map((r) => (
  <div key={r.title} className="h-full rounded-2xl bg-white dark:bg-neutral-800 shadow-xl flex flex-col p-6 select-none">
    <div className="flex gap-2 flex-wrap mb-4">
      {badge(r.level)}{badge(r.team)}{badge(r.remote ? 'Remote' : 'On-site')}{badge(r.years)}
    </div>
    <div className="text-xl font-bold tracking-tight leading-tight mb-3">{r.title}</div>
    <p className="text-sm leading-relaxed opacity-75 flex-1">{r.note}</p>
    <div className="mt-4 text-xs opacity-75">← skip · keep →</div>
  </div>
))

export default function SwipeDeckDemo(props: Partial<SwipeDeckProps>) {
  return (
    <div className="w-full max-w-sm mx-auto p-6">
      <SwipeDeck key={JSON.stringify(props)} items={cards} {...props} />
    </div>
  )
}
