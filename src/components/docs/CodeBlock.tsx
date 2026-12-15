import { codeToHtml } from 'shiki'
import { CopyButton } from './CopyButton'

export async function CodeBlock({ code, title }: { code: string; title: string }) {
  const html = await codeToHtml(code, {
    lang: 'tsx',
    themes: { light: 'github-light-default', dark: 'github-dark-default' },
    defaultColor: false,
  })

  return (
    <figure className="overflow-hidden rounded-md border border-border bg-code shadow-sm">
      <figcaption className="flex items-center justify-between gap-4 border-b border-border bg-surface py-1.5 pr-2 pl-4">
        <span className="flex min-w-0 items-center gap-2 font-mono text-xs text-muted">
          <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-accent" />
          <span className="truncate">{title}</span>
        </span>
        <CopyButton text={code} label={`Copy ${title}`} />
      </figcaption>
      <div className="max-h-96 overflow-auto text-sm leading-6 [&_pre]:overflow-x-auto [&_pre]:p-4" dangerouslySetInnerHTML={{ __html: html }} />
    </figure>
  )
}
