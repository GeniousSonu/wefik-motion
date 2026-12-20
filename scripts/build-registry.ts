import { writeFileSync } from 'node:fs'
import { blocks } from '../catalog-blocks/index'
import { catalog, sharedItems } from '../catalog/index'
import { resolveBaseUrl, toRegistry } from './to-registry'

const baseUrl = resolveBaseUrl(process.env)
writeFileSync('registry.json', `${JSON.stringify(toRegistry(catalog, sharedItems, baseUrl, blocks), null, 2)}\n`)
console.log(`registry.json written for ${baseUrl}`)
