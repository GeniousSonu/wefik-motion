import { publishReleases } from './releases'
import { resolveBaseUrl } from './to-registry'

publishReleases('releases', 'public/r/v', resolveBaseUrl(process.env))
