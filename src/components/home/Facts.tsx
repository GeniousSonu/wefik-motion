import { catalog } from '@/catalog/index'
import { SectionHead } from './SectionHead'

export function Facts() {
  const facts = [
    [String(catalog.length), 'Components', 'Each one installs on its own, with only the packages it needs.'],
    ['2', 'Frameworks checked', 'Our install checks run in a fresh Next.js and Vite app.'],
    ['1', 'Command to install', "One command copies a component's source into your project. Nothing stays hidden behind a package."],
  ]

  return (
    <section aria-label="Facts" className="space-y-10 py-20">
      <SectionHead eyebrow="Principles" lead="Built" tail="to be owned.">
        You get the source, not a black box. Read it, change it, and keep it, because it lives in your repository.
      </SectionHead>
      <dl className="reveal grid gap-px overflow-hidden rounded-3xl border border-border bg-border md:grid-cols-3">
        {facts.map(([number, title, text]) => (
          <div key={title} className="space-y-2 bg-surface p-8">
            <dt className="sr-only">{title}</dt>
            <dd aria-hidden="true" className="font-display text-7xl font-extrabold">
              {number}
            </dd>
            <dd className="font-semibold">{title}</dd>
            <dd className="text-sm text-muted">{text}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
