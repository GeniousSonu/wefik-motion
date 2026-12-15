import type { Metadata } from 'next'
import { parseChangelog } from '@/lib/changelog'
import { readSource } from '@/lib/source'

export const metadata: Metadata = { title: 'Changelog' }

export default async function Changelog() {
  const releases = parseChangelog(await readSource('CHANGELOG.md'))
  return (
    <>
      <h1>Changelog</h1>
      {releases.map((release) => (
        <section key={release.title} className="space-y-2">
          <h2>{release.title}</h2>
          <ul>
            {release.entries.map((entry) => (
              <li key={entry}>{entry}</li>
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
