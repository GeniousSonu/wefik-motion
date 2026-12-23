'use client'

import { TimelineList, type TimelineListProps } from '@/components/ui/timeline-list'

const events = [
  {
    date: 'Dec 2021',
    title: 'Founded',
    body: 'Three ex-engineers from different companies met at a conference and started sketching on napkins. By the end of the week they had a prototype.',
  },
  {
    date: 'Mar 2022',
    title: 'Pre-seed round',
    body: 'Raised £450 K from two angel investors to hire the first full-time engineer and move out of the spare bedroom.',
  },
  {
    date: 'Sep 2022',
    title: 'Private beta',
    body: 'Onboarded 40 design teams. Collected 800 pieces of feedback and threw half the product away.',
  },
  {
    date: 'Jan 2023',
    title: 'Public launch',
    body: '10,000 sign-ups in the first week. The database melted on day two. Fixed in four hours.',
  },
  {
    date: 'Jun 2023',
    title: 'Series A, $8 M',
    body: 'Led by Drift Ventures with participation from Quiet Capital. Hired 12 people over six months.',
  },
  {
    date: 'Nov 2023',
    title: 'API v2',
    body: 'Complete rewrite of the REST layer with an OpenAPI spec and official SDKs for Node.js, Python, and Ruby.',
  },
  {
    date: 'Apr 2024',
    title: '1 M components served',
    body: 'The platform crossed one million active components. Average render time: 12 ms.',
  },
  {
    date: 'Dec 2024',
    title: 'Enterprise tier',
    body: 'SSO, audit logs, and a dedicated SLA. First five enterprise customers signed within the launch week.',
  },
]

export default function TimelineListDemo(props: Partial<TimelineListProps>) {
  return (
    <div className="w-full max-w-2xl mx-auto px-6 py-12">
      <TimelineList {...props} items={events} />
    </div>
  )
}
