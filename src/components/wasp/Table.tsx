export function Table({ caption, head, rows }: { caption: string; head: string[]; rows: string[][] }) {
  return (
    <div className="min-w-0 space-y-2">
      <p className="text-sm font-medium">{caption}</p>
      <div tabIndex={0} role="region" aria-label={caption} className="scroll-hint overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-surface">
              {head.map((cell) => (
                <th key={cell} scope="col" className="px-4 py-2.5 font-medium whitespace-nowrap">
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map(([first, ...rest]) => (
              <tr key={first}>
                <th scope="row" className="min-w-40 px-4 py-2.5 font-normal">
                  {first}
                </th>
                {rest.map((cell, index) => (
                  <td key={index} className="px-4 py-2.5 text-muted tabular-nums">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
