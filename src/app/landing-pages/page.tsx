import { BlockCard } from '@/components/docs/BlockCard'
import { ListData } from '@/components/docs/ListData'
import { listing, PageIntro } from '@/components/docs/PageIntro'
import { pageMetadata } from '@/lib/seo'
import { blockHref, blocks } from '../../../catalog-blocks/index'

const text = 'Finished pages put together from the parts in this library. Install one, swap in your own words and pictures, and ship it.'

export const metadata = pageMetadata({ title: 'Animated React landing pages', description: text, path: '/landing-pages' })

export default function Page() {
  const items = blocks.filter((block) => block.kind === 'landing').map((block) => ({ ...block, href: blockHref(block) }))
  return (
    <main className={listing}>
      <ListData name="Animated React landing pages" trail={[['Landing pages', '/landing-pages']]} items={items} />
      <PageIntro title="Animated React landing pages">{text}</PageIntro>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((block) => (
          <BlockCard key={block.name} name={block.name} href={block.href} title={block.title} description={block.description} />
        ))}
      </div>
    </main>
  )
}
