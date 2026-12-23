'use client'

import { StatCard, type StatCardProps } from '@/components/ui/stat-card'

const stats = [
  {
    label: 'Monthly revenue',
    value: 148200,
    prefix: '$',
    delta: '+18.4%, up on last month',
    data: [82, 94, 88, 103, 97, 115, 109, 128, 133, 141, 148],
    sparkColor: '#3b82f6',
  },
  {
    label: 'Active users',
    value: 24810,
    delta: '+6.2%, up week on week',
    data: [160, 180, 172, 196, 188, 210, 204, 220, 215, 240, 248],
    sparkColor: '#10b981',
  },
  {
    label: 'Average order',
    value: 64,
    prefix: '$',
    delta: '-1.9%, down on last month',
    data: [71, 70, 72, 69, 70, 68, 67, 68, 66, 65, 64],
    sparkColor: '#f59e0b',
  },
]

type Props = Partial<StatCardProps>

export default function StatCardDemo(props: Props) {
  return (
    <div className="w-full max-w-3xl mx-auto p-6 grid gap-4 grid-cols-1 @sm:grid-cols-2 @md:grid-cols-3 @container">
      {/* The controls change the first card. */}
      {stats.map((s, i) => (
        <StatCard key={s.label} {...s} {...(i === 0 && { ...props, prefix: props.prefix || s.prefix })} duration={props.duration} />
      ))}
    </div>
  )
}
