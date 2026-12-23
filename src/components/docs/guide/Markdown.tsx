import Link from 'next/link'
import type { Token, Tokens } from 'marked'
import { CodeBlock } from '../CodeBlock'
import { Command } from '../Command'
import { LiveExample } from './LiveExample'
import { LiveHtml } from './LiveHtml'

const attribute = (info: string, name: string) => new RegExp(`${name}="([^"]*)"`).exec(info)?.[1]

function Inline({ tokens }: { tokens: Token[] }) {
  return tokens.map((token, index) => {
    switch (token.type) {
      case 'strong':
        return (
          <strong key={index} className="font-semibold text-fg">
            <Inline tokens={(token as Tokens.Strong).tokens} />
          </strong>
        )
      case 'em':
        return (
          <em key={index}>
            <Inline tokens={(token as Tokens.Em).tokens} />
          </em>
        )
      case 'codespan':
        return (
          <code key={index} className="rounded bg-raised px-1.5 py-0.5 font-mono text-[0.85em] break-words text-fg">
            {(token as Tokens.Codespan).text}
          </code>
        )
      case 'link':
        return (
          <Link key={index} href={(token as Tokens.Link).href} className="text-fg underline underline-offset-4 transition-colors hover:text-accent">
            <Inline tokens={(token as Tokens.Link).tokens} />
          </Link>
        )
      case 'br':
        return <br key={index} />
      default:
        return 'tokens' in token && token.tokens ? <Inline key={index} tokens={token.tokens} /> : (token as Tokens.Text).text
    }
  })
}

function Heading({ token }: { token: Tokens.Heading & { id?: string } }) {
  const Tag = token.depth === 2 ? 'h2' : token.depth === 3 ? 'h3' : 'h4'
  const size = token.depth === 2 ? 'pt-8 font-display text-3xl font-bold uppercase' : token.depth === 3 ? 'pt-4 text-lg font-semibold' : 'pt-2 font-medium'
  return (
    <Tag id={token.id} className={`group/heading break-words ${size}`}>
      <a href={`#${token.id}`} className="rounded">
        <Inline tokens={token.tokens} />
        <span aria-hidden="true" className="ml-2 text-muted opacity-0 transition-opacity group-focus-within/heading:opacity-100 group-hover/heading:opacity-100">
          #
        </span>
      </a>
    </Tag>
  )
}

function Code({ token }: { token: Tokens.Code }) {
  const info = token.lang ?? ''
  const name = attribute(info, 'live')
  if (info.startsWith('bash') && /^(npx|npm) [^\n]*$/.test(token.text)) return <Command command={token.text} />
  const block = <CodeBlock title={attribute(info, 'title') ?? 'Terminal'} code={token.text} plain={/ plain$/.test(info) || /^(ts|js)\b/.test(info)} />
  if (/ frame$/.test(info))
    return (
      <div className="space-y-3">
        <LiveHtml code={token.text} title={attribute(info, 'title')!} />
        {block}
      </div>
    )
  if (!name) return block
  return (
    <div className="space-y-3">
      <LiveExample name={name} />
      {block}
    </div>
  )
}

function Table({ token, label }: { token: Tokens.Table; label: string }) {
  return (
    <div tabIndex={0} role="region" aria-label={label} className="overflow-x-auto rounded-md border border-border">
      <table className="w-full text-left text-sm">
        <thead className="bg-surface">
          <tr className="border-b border-border">
            {token.header.map((cell, index) => (
              <th key={index} scope="col" className="px-4 py-2.5 font-medium whitespace-nowrap">
                <Inline tokens={cell.tokens} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {token.rows.map((row, index) => (
            <tr key={index} className="align-top">
              {row.map((cell, at) => (
                <td key={at} className="min-w-28 px-4 py-2.5 leading-6 text-muted">
                  <Inline tokens={cell.tokens} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** A guide's Markdown as elements. Every part has classes of its own, so nothing here can reach into a live example. */
export function Markdown({ tokens }: { tokens: Token[] }) {
  // A table is named after the heading above it.
  let section = 'Table'
  return tokens.map((token, index) => {
    switch (token.type) {
      case 'heading':
        section = (token as Tokens.Heading).text.replaceAll('`', '')
        return <Heading key={index} token={token as Tokens.Heading} />
      case 'paragraph':
        return (
          <p key={index} className="leading-7 text-pretty break-words text-muted">
            <Inline tokens={(token as Tokens.Paragraph).tokens} />
          </p>
        )
      case 'list': {
        const { ordered, items } = token as Tokens.List
        const List = ordered ? 'ol' : 'ul'
        return (
          <List key={index} className={`space-y-2 pl-5 leading-7 break-words text-muted marker:text-muted ${ordered ? 'list-decimal' : 'list-disc'}`}>
            {items.map((item, at) => (
              <li key={at}>
                <Inline tokens={item.tokens} />
              </li>
            ))}
          </List>
        )
      }
      case 'blockquote':
        return (
          <aside key={index} className="space-y-3 rounded-md border border-border bg-surface px-5 py-4 text-sm">
            <Markdown tokens={(token as Tokens.Blockquote).tokens} />
          </aside>
        )
      case 'code':
        return <Code key={index} token={token as Tokens.Code} />
      case 'table':
        return <Table key={index} token={token as Tokens.Table} label={section} />
      default:
        return null
    }
  })
}
