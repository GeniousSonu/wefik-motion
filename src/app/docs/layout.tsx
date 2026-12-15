import { DocsShell } from '@/components/docs/DocsShell'

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <DocsShell>
      <main className="mx-auto max-w-3xl space-y-5 px-4 py-10 md:px-10 [&_h1]:font-display [&_h1]:text-5xl [&_h1]:font-extrabold [&_h1]:uppercase [&_h2]:pt-4 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:uppercase [&_li]:ml-5 [&_li]:list-disc [&_li]:text-muted [&_p]:leading-7 [&_p]:text-muted">
        {children}
      </main>
    </DocsShell>
  )
}
