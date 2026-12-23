/** A unified diff of two texts, for people and agents to look over before anything is written. */
export function diff(before: string, after: string, file: string): string {
  const [a, b] = [before.split('\n'), after.split('\n')]
  // The longest run of lines both have in common, counted from the end so the walk below goes forwards.
  // ponytail: O(n*m) memory; files are capped at 5000 lines by the caller.
  const table = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1))
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) table[i][j] = a[i] === b[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1])
  const lines: { mark: ' ' | '-' | '+'; text: string; a: number; b: number }[] = []
  let [i, j] = [0, 0]
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) lines.push({ mark: ' ', text: a[i], a: i++, b: j++ })
    else if (i < a.length && (j >= b.length || table[i + 1][j] >= table[i][j + 1])) lines.push({ mark: '-', text: a[i], a: i++, b: j })
    else lines.push({ mark: '+', text: b[j], a: i, b: j++ })
  }
  const near = lines.map((_, index) => lines.slice(Math.max(0, index - 3), index + 4).some(({ mark }) => mark !== ' '))
  const out: string[] = []
  for (let start = 0; start < lines.length; start++) {
    if (!near[start]) continue
    let end = start
    while (near[end + 1]) end++
    const hunk = lines.slice(start, end + 1)
    const count = (skip: string) => hunk.filter(({ mark }) => mark !== skip).length
    out.push(`@@ -${hunk[0].a + 1},${count('+')} +${hunk[0].b + 1},${count('-')} @@`, ...hunk.map(({ mark, text }) => mark + text))
    start = end
  }
  return out.length ? [`--- a/${file}`, `+++ b/${file}`, ...out].join('\n') : ''
}
