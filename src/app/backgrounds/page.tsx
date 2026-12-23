import { componentHref } from '@/catalog/href'
import { catalog } from '@/catalog/index'
import { CardGrid } from '@/components/docs/CardGrid'
import { ListData } from '@/components/docs/ListData'
import { listing, PageIntro } from '@/components/docs/PageIntro'
import { factsOf } from '@/lib/tech'
import { categoryCopy, pageMetadata } from '@/lib/seo'

const { title, text } = categoryCopy.backgrounds

export const metadata = pageMetadata({ title, description: text, path: '/backgrounds', picture: 'category-backgrounds' })

export default function BackgroundsPage() {
  const all = catalog.filter((item) => item.category === 'backgrounds')
  // Split by what they cost, which is the first thing to decide.
  const heavy = all.filter((item) => factsOf(item).tech.includes('WebGL'))
  const light = all.filter((item) => !heavy.includes(item))
  return (
    <main className={`${listing} space-y-12`}>
      <ListData name={title} trail={[['Backgrounds', '/backgrounds']]} items={all.map((item) => ({ title: item.title, href: componentHref(item) }))} />
      <PageIntro title="Backgrounds">{text}</PageIntro>
      {[
        { id: 'light', label: 'Light', note: 'CSS, SVG or a small canvas. Safe to use several on one page.', items: light },
        { id: 'shaders', label: 'Shaders', note: 'Drawn on the graphics card. Best kept to one a screen.', items: heavy },
      ].map((group) => (
        <section key={group.id} aria-labelledby={group.id} className="space-y-4">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h2 id={group.id} className="font-display text-2xl font-bold uppercase">
              {group.label}
            </h2>
            <p className="text-sm text-muted">{group.note}</p>
          </div>
          <CardGrid items={group.items} />
        </section>
      ))}
    </main>
  )
}
