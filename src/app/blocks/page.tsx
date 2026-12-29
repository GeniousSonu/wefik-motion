import Link from 'next/link'
import { BlockCard } from '@/components/docs/BlockCard'
import { ListData } from '@/components/docs/ListData'
import { listing, PageIntro } from '@/components/docs/PageIntro'
import { pageMetadata } from '@/lib/seo'
import { blockHref, blocks } from '../../../catalog-blocks/index'

const text = 'Whole page sections you can add with one command: first screens, pricing, questions, footers and a few that are a small world of their own.'

export const metadata = pageMetadata({ title: 'Animated React page sections', description: text, path: '/blocks' })

export default function Page() {
  const items = blocks.filter((block) => block.kind !== 'landing').map((block) => ({ ...block, href: blockHref(block) }))
  return (
    <main className={listing}>
      <ListData name="Animated React page sections" trail={[['Blocks', '/blocks']]} items={items} />
      <PageIntro title="Animated React page sections">
        {text} Or start from a{' '}
        <Link href="/landing-pages" className="text-fg underline underline-offset-4">
          finished page
        </Link>
        .
      </PageIntro>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((block) => (
          <BlockCard key={block.name} name={block.name} href={block.href} title={block.title} description={block.description} />
        ))}
      </div>
    </main>
  )
}
