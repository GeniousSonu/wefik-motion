import { catalog } from '@/catalog/index'
import { Icon } from '@/components/docs/icons'

const names = (hidden: boolean) => (
  <ul aria-label={hidden ? undefined : 'Components'} aria-hidden={hidden || undefined} className="flex shrink-0 items-center gap-3 pr-3">
    {catalog.map((item) => (
      <li key={item.name} className="flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-sm whitespace-nowrap text-muted">
        <Icon name={item.category} className="size-4" />
        {item.title}
      </li>
    ))}
  </ul>
)

/** The names slide past slowly; the second copy exists only to make the loop seamless. */
export function Strip() {
  return (
    <section aria-label="Component names" className="space-y-5 py-10">
      <p className="text-center text-sm text-muted">{catalog.length} components, each one a single install</p>
      <div data-loop className="marquee">
        <div className="marquee-track">
          {names(false)}
          {names(true)}
        </div>
      </div>
    </section>
  )
}
