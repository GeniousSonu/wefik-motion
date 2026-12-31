import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { InstallCommand } from '@/components/docs/InstallCommand'
import { Footer } from '@/components/home/Footer'
import { notes } from '@/components/wasp/preset-notes'
import { PresetBench } from '@/components/wasp/Studio'
import { presetPage } from '@/lib/preset-pages'
import { breadcrumbs, jsonLd, pageMetadata, siteUrl } from '@/lib/seo'
import { presets, type Preset, type PresetName } from '@/lib/wefik/wasp-presets'

export const dynamicParams = false
const names = Object.keys(presets) as PresetName[]
export const generateStaticParams = () => names.map((slug) => ({ slug }))

type Props = { params: Promise<{ slug: string }> }
const find = async ({ params }: Props) => {
  const { slug } = await params
  return names.find((name) => name === slug)
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const name = await find(props)
  if (!name) return {}
  const { heading, description, href } = presetPage(name)
  return pageMetadata({ title: heading, description, path: href, picture: `wasp-preset-${name}` })
}

export default async function PresetPage(props: Props) {
  const name = await find(props)
  if (!name) notFound()
  const preset: Preset = presets[name]
  const { heading, description, href } = presetPage(name)
  const near = names.filter((each) => each !== name && presets[each].group === preset.group)
  return (
    <main className="mx-auto max-w-6xl space-y-10 px-4 py-8 md:px-8 min-[137.5rem]:max-w-[96rem]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({ '@graph': [{ '@type': 'SoftwareSourceCode', name: heading, description, url: siteUrl() + href, programmingLanguage: 'TypeScript', license: 'https://opensource.org/license/mit' }, breadcrumbs([['WASP', '/wasp'], [preset.title, href]])] })}
      />
      <header>
        <nav aria-label="Breadcrumb" className="mb-3 text-sm text-muted">
          <Link href="/wasp/showcase#presets" className="inline-flex min-h-8 items-center transition-colors hover:text-fg">
            WASP presets
          </Link>
        </nav>
        <h1 className="font-display text-5xl leading-none font-extrabold text-balance uppercase md:text-6xl">{preset.title}</h1>
        <p className="mt-3 max-w-2xl text-lg text-pretty text-muted">{preset.text}</p>
      </header>
      <PresetBench name={name} />
      <section aria-labelledby="use" className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          <h2 id="use" className="font-display text-3xl font-bold uppercase">
            Use it
          </h2>
          <p className="leading-7 text-pretty text-muted">This adds all thirty presets to your project as files you own, together with the parts of the engine they need.</p>
        </div>
        <InstallCommand name="wasp-presets" base={siteUrl()} />
      </section>
      <dl className="grid gap-x-10 gap-y-6 md:grid-cols-3">
        {[
          ['It needs', preset.needs ?? 'Any element. It works on one, or on several with a short wait between them.'],
          ['On a phone', notes[preset.on].touch],
          ['With reduced motion', notes[preset.on].less],
        ].map(([term, text]) => (
          <div key={term}>
            <dt className="font-medium">{term}</dt>
            <dd className="mt-2 leading-7 text-pretty text-muted">{text}</dd>
          </div>
        ))}
      </dl>
      <nav aria-label={`More ${preset.group} presets`} className="space-y-3">
        <p className="font-medium">More like this</p>
        <ul className="flex flex-wrap gap-2">
          {near.map((each) => (
            <li key={each}>
              <Link href={presetPage(each).href} className="inline-flex min-h-9 items-center rounded-lg border border-border bg-surface px-3 text-sm transition-colors hover:border-muted">
                {presets[each].title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <Footer />
    </main>
  )
}
