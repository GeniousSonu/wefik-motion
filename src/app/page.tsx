import { catalog } from '@/catalog/index'
import { navigation } from '@/catalog/navigation'
import { CardGrid } from '@/components/docs/CardGrid'
import { Closing } from '@/components/home/Closing'
import { Components } from '@/components/home/Components'
import { Facts } from '@/components/home/Facts'
import { Footer } from '@/components/home/Footer'
import { Hero } from '@/components/home/Hero'
import { LiveDemo } from '@/components/home/LiveDemo'
import { SectionHead } from '@/components/home/SectionHead'
import { Strip } from '@/components/home/Strip'

const words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty']
const count = words[catalog.length] ?? String(catalog.length)

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl px-4 md:px-8">
      <Hero />
      <Strip />
      <Components />
      <LiveDemo />
      <section aria-label="All components" className="space-y-10 py-20">
        <SectionHead eyebrow="Library" lead="All" tail={`${count}.`}>
          Every component, live. Open one to see its settings, its code and how to install it.
        </SectionHead>
        <CardGrid items={catalog} />
      </section>
      <Facts />
      <Closing />
      <Footer groups={navigation} />
    </main>
  )
}
