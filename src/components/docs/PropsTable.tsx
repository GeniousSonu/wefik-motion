import type { PropDoc } from '@/catalog/types'
import { Words } from './Words'

export function PropsTable({ props }: { props: PropDoc[] }) {
  return (
    <div tabIndex={0} role="region" aria-label="Props" className="overflow-x-auto rounded-md border border-border">
      <table className="w-full text-left text-sm [&_td]:border-r [&_td]:border-border [&_td:last-child]:border-r-0 [&_th]:border-r [&_th]:border-border [&_thead_th:last-child]:border-r-0">
        <thead className="bg-surface">
          <tr>
            {['Prop', 'Type', 'Default', 'Description'].map((heading) => (
              <th key={heading} scope="col" className="px-4 py-2.5 font-medium">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {props.map((prop) => (
            <tr key={prop.name} className="border-t border-border">
              <th scope="row" className="px-4 py-2.5 font-mono font-medium">{prop.name}</th>
              <td className="px-4 py-2.5 font-mono text-muted">{prop.type}</td>
              <td className="px-4 py-2.5 font-mono text-muted">{prop.default ?? '—'}</td>
              <td className="px-4 py-2.5 text-muted"><Words>{prop.description}</Words></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
