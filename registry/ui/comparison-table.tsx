'use client'

import { cn } from '@/lib/utils'

const css = `
.wefik-ctable { overflow: auto; border-radius: 16px; border: 1px solid color-mix(in srgb, currentColor 10%, transparent); }
.wefik-ctable table { border-collapse: collapse; min-width: 100%; table-layout: fixed; }
.wefik-ctable th, .wefik-ctable td { padding: 12px 16px; text-align: left; vertical-align: middle; border-bottom: 1px solid color-mix(in srgb, currentColor 8%, transparent); }
.wefik-ctable thead th { font-size: 0.8125rem; font-weight: 700; letter-spacing: 0.03em; text-transform: uppercase; opacity: 0.75; position: sticky; top: 0; background: var(--ct-head, #fff); z-index: 2; }
.dark .wefik-ctable thead th { --ct-head: #111113; }
/* Featured column */
.wefik-ctable th[data-featured="true"], .wefik-ctable td[data-featured="true"] { background: color-mix(in srgb, currentColor 5%, transparent); }
/* Sticky first column */
.wefik-ctable td:first-child, .wefik-ctable th:first-child { position: sticky; left: 0; background: var(--ct-head, #fff); z-index: 1; font-weight: 500; }
.dark .wefik-ctable td:first-child, .dark .wefik-ctable th:first-child { --ct-head: #111113; }
/* Row highlight on hover */
.wefik-ctable tbody tr { transition: background 0.12s; }
.wefik-ctable tbody tr:hover { background: color-mix(in srgb, currentColor 4%, transparent); }
.wefik-ctable tbody tr:last-child td { border-bottom: none; }
/* Check/cross icons */
.wefik-ct-check { color: #16a34a; }
.dark .wefik-ct-check { color: #4ade80; }
.wefik-ct-cross { opacity: 0.3; }
/* Collapse rows on mobile */
@media (max-width: 540px) {
  .wefik-ctable table { table-layout: auto; }
  .wefik-ctable th:not(:first-child):not([data-featured="true"]),
  .wefik-ctable td:not(:first-child):not([data-featured="true"]) { display: none; }
}
`

export type ComparisonColumn = {
  key: string
  label: string
  featured?: boolean
}

export type ComparisonRow = {
  feature: string
  /** Map of column key → true (check), false (cross), or a string label. */
  values: Record<string, boolean | string>
  group?: string
}

export type ComparisonTableProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  columns: ComparisonColumn[]
  rows: ComparisonRow[]
}

const Check = () => (
  <svg className="wefik-ct-check" width="18" height="18" viewBox="0 0 18 18" fill="none" aria-label="Included">
    <circle cx="9" cy="9" r="8" fill="currentColor" fillOpacity=".12" />
    <path d="M5.5 9l2.5 2.5 4.5-5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const Cross = () => (
  <svg className="wefik-ct-cross" width="18" height="18" viewBox="0 0 18 18" fill="none" aria-label="Not included">
    <circle cx="9" cy="9" r="8" stroke="currentColor" strokeOpacity=".2" />
    <path d="M6.5 6.5l5 5M11.5 6.5l-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
)

/** A feature comparison with a sticky header and first column, row highlight, and mobile-collapsible columns. */
export function ComparisonTable({ columns, rows, className, style, ...props }: ComparisonTableProps) {
  return (
    <>
      <style href="wefik-comparison-table" precedence="default">{css}</style>
      <div {...props} data-slot="comparison-table" className={cn('wefik-ctable', className)} style={style}>
        <table>
          <thead>
            <tr>
              <th scope="col">Feature</th>
              {columns.map((col) => (
                <th key={col.key} scope="col" data-featured={col.featured || undefined}>
                  {col.featured ? (
                    <span className="font-black">{col.label}</span>
                  ) : col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, ri) => (
              <tr key={ri}>
                <td>{row.feature}</td>
                {columns.map((col) => {
                  const val = row.values[col.key]
                  return (
                    <td key={col.key} data-featured={col.featured || undefined}>
                      {val === true ? <Check /> : val === false ? <Cross /> : <span>{val}</span>}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
