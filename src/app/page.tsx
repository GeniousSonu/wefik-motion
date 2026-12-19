import { Closing } from '@/components/home/Closing'
import { Footer } from '@/components/home/Footer'
import { Grid } from '@/components/home/Grid'
import { Hero } from '@/components/home/Hero'
import { Kinds } from '@/components/home/Kinds'
import { LiveDemo } from '@/components/home/LiveDemo'
import { Showcase } from '@/components/home/Showcase'
import { resolveBaseUrl } from '../../scripts/to-registry'

// What installing Magnetic Button puts in a project: the component, then what it depends on.
const files = ['components/ui/magnetic-button.tsx', 'lib/utils.ts', 'hooks/wefik/use-motion-safe.ts', 'hooks/wefik/use-fine-pointer.ts', 'lib/wefik/springs.ts']

export default function HomePage() {
  const command = `npx shadcn@latest add ${resolveBaseUrl(process.env)}/r/magnetic-button.json`

  return (
    <main className="mx-auto max-w-6xl px-4 md:px-8">
      <Hero />
      <Kinds />
      <Showcase command={command} files={files} />
      <LiveDemo />
      <Grid />
      <Closing />
      <Footer />
    </main>
  )
}
