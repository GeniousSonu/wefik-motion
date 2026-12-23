import results from '../../benchmarks/results.json'
import sizes from '../../packages/wasp/sizes.json'

/** Whether `npm install @wefik/wasp` works yet. Turn it on once the first version is out, and the site says so everywhere. */
export const onNpm = false

export const waspSizes = sizes
export const waspResults = results

/** The same code for people who copied the files into their project and did not install the package. */
export { toCopied as forCopiedFiles } from '@/wasp-tools/files'
