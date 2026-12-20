import { backgroundNavigation } from '@/catalog/navigation'
import { DocsShell } from '@/components/docs/DocsShell'

export default function BackgroundsLayout({ children }: { children: React.ReactNode }) {
  return <DocsShell groups={backgroundNavigation}>{children}</DocsShell>
}
