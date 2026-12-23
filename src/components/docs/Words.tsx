/** A sentence from the catalog. What it puts in backticks is a name from the code, and is shown as one. */
export function Words({ children }: { children: string }) {
  return children.split('`').map((part, index) =>
    index % 2 ? (
      <code key={index} className="font-mono text-[0.9em] [overflow-wrap:anywhere] text-fg">
        {part}
      </code>
    ) : (
      part
    ),
  )
}
