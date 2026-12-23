'use client'

import { ProfileCard, type ProfileCardProps } from '@/components/ui/profile-card'

const people = [
  {
    name: 'Mara Okafor',
    role: 'Product designer',
    initials: 'MO',
    color: '#b45309',
    bio: 'Mara shapes how people move through complex workflows. She spent three years at a healthcare startup before moving to tooling. Her work has shipped to over 400,000 weekly users.',
    links: [
      { label: 'Portfolio', href: '#' },
      { label: 'Dribbble', href: '#' },
    ],
    stats: [
      { value: '48', label: 'Shipped' },
      { value: '3.2k', label: 'Followers' },
      { value: '12', label: 'Patents' },
    ],
  },
  {
    name: 'Jonah Reeves',
    role: 'Staff backend engineer',
    initials: 'JR',
    color: '#0369a1',
    bio: 'Jonah owns the data platform, runs incident response, and writes almost all the internal tooling nobody sees but everyone relies on. He also maintains a bonsai collection.',
    links: [
      { label: 'GitHub', href: '#' },
    ],
    stats: [
      { value: '7yr', label: 'Tenure' },
      { value: '1.4k', label: 'PRs' },
      { value: '24×7', label: 'On call' },
    ],
  },
  {
    name: 'Sol Vega',
    role: 'Growth marketer',
    initials: 'SV',
    color: '#9f1239',
    bio: 'Sol runs experiments across search, social, and content. She joined from an agency where she managed spend for a dozen B2B clients simultaneously. Numbers are her love language.',
    links: [
      { label: 'LinkedIn', href: '#' },
    ],
    stats: [
      { value: '230%', label: 'Pipeline YoY' },
      { value: '41', label: 'Experiments' },
      { value: '14', label: 'Markets' },
    ],
  },
]

type Props = Partial<ProfileCardProps>

function Avatar({ initials, color }: { initials: string; color: string }) {
  return (
    <div
      className="w-full h-full flex items-center justify-center font-bold text-white text-base"
      style={{ background: color }}
      aria-hidden="true"
    >
      {initials}
    </div>
  )
}

export default function ProfileCardDemo({ defaultOpen, ...props }: Props) {
  return (
    <div className="w-full max-w-xs mx-auto space-y-4 p-6">
      {people.map((p, i) => (
        <ProfileCard
          key={p.name}
          {...props}
          name={p.name}
          role={p.role}
          bio={p.bio}
          links={p.links}
          stats={p.stats}
          defaultOpen={i === 0 ? (defaultOpen ?? false) : false}
          avatar={<Avatar initials={p.initials} color={p.color} />}
        />
      ))}
    </div>
  )
}
