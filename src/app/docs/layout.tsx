import { docsNavigation } from '@/catalog/navigation'
import { DocsShell } from '@/components/docs/DocsShell'

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return <DocsShell groups={docsNavigation}>{children}</DocsShell>
}
