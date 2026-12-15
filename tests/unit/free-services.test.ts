import { readFileSync } from 'node:fs'

const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
const doc = readFileSync('FREE_SERVICES.md', 'utf8')

// Open-source licences only; anything else needs the owner's approval first.
const allowed = ['MIT', 'Apache-2.0', 'ISC', 'BSD-2-Clause', 'BSD-3-Clause', 'MPL-2.0']

test.each(Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }))('%s is listed with an open-source licence', (name) => {
  const { license } = JSON.parse(readFileSync(`node_modules/${name}/package.json`, 'utf8'))
  expect(allowed).toContain(license)
  expect(doc).toContain(`| ${name} | ${license} |`)
})

test('every GitHub Action used by CI is listed', () => {
  const workflow = readFileSync('.github/workflows/ci.yml', 'utf8')
  for (const [, action] of workflow.matchAll(/uses: ([^@\s]+)@/g)) expect(doc).toContain(`| ${action} |`)
})
