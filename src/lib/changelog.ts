const entriesIn = (lines: string[]) => lines.filter((line) => line.startsWith('- ')).map((line) => line.slice(2))

/** Releases, each split at its "###" headings. Entries before the first heading have no title. */
export function parseChangelog(markdown: string) {
  return markdown
    .split(/^## /m)
    .slice(1)
    .map((release) => {
      const [head, ...groups] = release.split(/^### /m)
      const [title, ...loose] = head.split(/\r?\n/)
      const parts = [
        { title: '', entries: entriesIn(loose) },
        ...groups.map((group) => {
          const [name, ...lines] = group.split(/\r?\n/)
          return { title: name.trim(), entries: entriesIn(lines) }
        }),
      ]
      return { title: title.trim(), groups: parts.filter((part) => part.entries.length) }
    })
}
