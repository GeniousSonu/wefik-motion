export function parseChangelog(markdown: string) {
  return markdown
    .split(/^## /m)
    .slice(1)
    .map((block) => {
      const [title, ...lines] = block.split(/\r?\n/)
      return { title: title.trim(), entries: lines.filter((line) => line.startsWith('- ')).map((line) => line.slice(2)) }
    })
}
