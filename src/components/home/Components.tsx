import { catalog } from '@/catalog/index'
import { SectionHead } from './SectionHead'
import { Showcase } from './Showcase'

// One wide card for the biggest picture, then three narrow ones.
const featured = ['aurora-background', 'magnetic-button', 'liquid-metal-button', 'push-button']

export function Components() {
  const items = featured.map((name) => catalog.find((item) => item.name === name)!)

  return (
    <section aria-label="Components" className="space-y-10 py-20">
      <SectionHead eyebrow="Components" lead="Everything that moves," tail="ready to install.">
        Each component is its own install. Pick the ones you need, and only what they depend on comes with them.
      </SectionHead>
      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {items.map((item, index) => (
          <Showcase
            key={item.name}
            name={item.name}
            title={item.title}
            description={item.description}
            defaults={Object.fromEntries(item.controls.map((control) => [control.prop, control.default]))}
            className={index === 0 ? 'sm:col-span-3 lg:col-span-2' : ''}
          />
        ))}
      </div>
    </section>
  )
}
