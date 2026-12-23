'use client'

import { BentoGrid, type BentoGridProps } from '@/components/ui/bento-grid'

const statIcon = (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
  </svg>
)

const shieldIcon = (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
    <path d="M11 2L3 6v5c0 5 3.5 9.74 8 11 4.5-1.26 8-6 8-11V6z" />
  </svg>
)

const globeIcon = (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
    <circle cx="11" cy="11" r="9" /><path d="M2 11h18M11 2a15 15 0 0 1 0 18M11 2a15 15 0 0 0 0 18" />
  </svg>
)

const Cell = ({ icon, title, body, className }: { icon?: React.ReactNode; title: string; body?: string; className?: string }) => (
  <div className={`h-full p-6 flex flex-col gap-3 ${className ?? ''}`}>
    {icon && <div className="opacity-50">{icon}</div>}
    <div className="font-bold text-base leading-tight">{title}</div>
    {body && <div className="text-sm leading-relaxed opacity-75">{body}</div>}
  </div>
)

const sparkData = [42, 68, 55, 80, 73, 94, 88, 102, 97, 115]
const W = 240; const H = 60; const pad = 4
const min = Math.min(...sparkData); const max = Math.max(...sparkData); const range = max - min
const pts = sparkData.map((v, i) => `${pad + (i / (sparkData.length - 1)) * (W - pad * 2)},${H - pad - ((v - min) / range) * (H - pad * 2)}`).join('L')

export default function BentoGridDemo(props: Partial<BentoGridProps>) {
  return (
    <div className="w-full max-w-3xl mx-auto p-6">
      <BentoGrid
        {...props}
        items={[
          {
            colSpan: 8, rowSpan: 2,
            children: (
              <div className="h-full flex flex-col p-6">
                <div className="opacity-45 mb-auto">{statIcon}</div>
                <div className="mt-6">
                  <div className="text-xs font-semibold uppercase tracking-widest opacity-75 mb-2">Monthly revenue</div>
                  <div className="text-4xl font-black tracking-tight">$148,200</div>
                  <div className="text-sm text-green-800 dark:text-green-400 font-semibold mt-1">+18.4% vs last month</div>
                </div>
                <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 w-full opacity-60" preserveAspectRatio="none" aria-hidden="true">
                  <path d={`M${pts}`} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            ),
          },
          {
            colSpan: 4,
            children: <Cell icon={shieldIcon} title="Zero-trust auth" body="Verified at every request." />,
          },
          {
            colSpan: 4,
            children: <Cell icon={globeIcon} title="Global edge" body="< 20 ms p99 worldwide." />,
          },
          {
            colSpan: 4,
            children: (
              <div className="h-full p-6 flex flex-col justify-between">
                <div className="text-sm font-semibold opacity-75">Uptime this quarter</div>
                <div className="text-5xl font-black tracking-tighter">99.99<span className="text-2xl">%</span></div>
              </div>
            ),
          },
          {
            colSpan: 4,
            children: <Cell title="Audit logs" body="Immutable record of every change and access event." />,
          },
          {
            colSpan: 4,
            children: <Cell title="One-click rollback" body="Any deployment, any time." />,
          },
        ]}
      />
    </div>
  )
}
