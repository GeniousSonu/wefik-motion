'use client'

import { SmoothAccordion, SmoothAccordionItem, type SmoothAccordionProps } from '@/components/ui/smooth-accordion'

type Props = Pick<SmoothAccordionProps, 'mode' | 'headingLevel'>

const FAQ = [
  {
    value: 'q1',
    title: 'What is included in the free plan?',
    body: 'The free plan includes up to 3 projects, 5 collaborators, and 1 GB of asset storage. Exports are unlimited, and all core features are available without a time limit.',
  },
  {
    value: 'q2',
    title: 'How does billing work for teams?',
    body: 'Billing is per seat, charged monthly. You can add or remove seats at any time and the invoice is prorated automatically. Annual billing saves 20% compared to monthly.',
  },
  {
    value: 'q3',
    title: 'Can I export all my data?',
    body: 'Yes. All plans support CSV and JSON export from the settings page. For large exports, we batch them and send a download link to your email within a few minutes.',
  },
  {
    value: 'q4',
    title: 'Is there a self-hosted option?',
    body: 'Self-hosting is available on the Enterprise plan. We provide a Docker Compose file and Helm chart, with support for PostgreSQL and S3-compatible storage.',
  },
]

export default function SmoothAccordionDemo({ mode = 'single', headingLevel = 3 }: Props) {
  return (
    <div className="w-full max-w-xl p-6">
      <SmoothAccordion mode={mode} headingLevel={headingLevel as 2 | 3 | 4}>
        {FAQ.map(({ value, title, body }) => (
          <SmoothAccordionItem key={value} value={value} title={title}>
            {body}
          </SmoothAccordionItem>
        ))}
      </SmoothAccordion>
    </div>
  )
}
