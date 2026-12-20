import { blockNavigation } from '@/catalog/navigation'
import { DocsShell } from '@/components/docs/DocsShell'

export default function BlocksLayout({ children }: { children: React.ReactNode }) {
  return <DocsShell groups={blockNavigation}>{children}</DocsShell>
}
