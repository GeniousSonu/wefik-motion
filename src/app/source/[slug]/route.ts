import { catalog } from '@/catalog/index'
import { highlightFile } from '@/components/docs/CodeBlock'
import { manualInstall } from '@/lib/source'
import { blocks } from '../../../../catalog-blocks/index'

export const dynamic = 'force-static'
export const dynamicParams = false

export const generateStaticParams = () => [...catalog, ...blocks].map((item) => ({ slug: item.name }))

/** The files of one component, highlighted at build time, for the Manual tab. */
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const item = [...catalog, ...blocks].find((entry) => entry.name === slug)
  if (!item) return new Response(null, { status: 404 })
  const { files } = await manualInstall(item)
  return Response.json(await Promise.all(files.map((file) => highlightFile(file.destination, file.source))))
}
