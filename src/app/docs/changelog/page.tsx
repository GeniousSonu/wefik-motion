import { guideMetadata } from '@/lib/guide-metadata'
import { parseChangelog } from '@/lib/changelog'
import { readSource } from '@/lib/source'

export const metadata = guideMetadata('changelog')

export default async function Changelog() {
  const releases = parseChangelog(await readSource('CHANGELOG.md'))
  return (
    <>
      <h1>Changelog</h1>
      {releases.map((release) => (
        <section key={release.title} className="space-y-2">
          <h2>{release.title}</h2>
          {release.groups.map((group) => (
            <div key={group.title} className="space-y-2 pb-3">
              {group.title && <h3 className="pt-2 font-medium">{group.title}</h3>}
              <ul className="space-y-1.5">
                {group.entries.map((entry) => (
                  <li key={entry}>{entry}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}
    </>
  )
}
