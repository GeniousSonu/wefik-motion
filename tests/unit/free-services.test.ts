import { existsSync, readFileSync } from 'node:fs'

const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
// The list of services is kept privately and is not in the repository, so a fresh clone (or CI) has no copy.
const doc = existsSync('FREE_SERVICES.md') ? readFileSync('FREE_SERVICES.md', 'utf8') : null

// Open-source licences only; anything else needs the owner's approval first.
const allowed = ['MIT', 'Apache-2.0', 'ISC', 'BSD-2-Clause', 'BSD-3-Clause', 'MPL-2.0']

test.each(Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }))('%s has an open-source licence', (name) => {
  const { license } = JSON.parse(readFileSync(`node_modules/${name}/package.json`, 'utf8'))
  expect(allowed).toContain(license)
  if (doc) expect(doc).toContain(`| ${name} | ${license} |`)
})

test('every GitHub Action used by CI is listed (when the private list is present)', () => {
  const workflow = readFileSync('.github/workflows/ci.yml', 'utf8')
  const actions = [...workflow.matchAll(/uses: ([^@\s]+)@/g)].map((match) => match[1])
  expect(actions.length).toBeGreaterThan(0)
  if (doc) for (const action of actions) expect(doc).toContain(`| ${action} |`)
})
