import { landingNavigation } from '@/catalog/navigation'
import { DocsShell } from '@/components/docs/DocsShell'

export default function LandingPagesLayout({ children }: { children: React.ReactNode }) {
  return <DocsShell groups={landingNavigation}>{children}</DocsShell>
}
