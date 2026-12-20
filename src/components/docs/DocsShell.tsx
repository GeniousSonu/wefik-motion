import { navigation, type NavGroup } from '@/catalog/navigation'
import { Sidebar } from './Sidebar'

export function DocsShell({ children, groups = navigation }: { children: React.ReactNode; groups?: NavGroup[] }) {
  return (
    <div className="flex flex-col md:flex-row md:items-start">
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:top-20 focus:left-4 focus:z-50 focus:rounded-md focus:bg-raised focus:px-3 focus:py-2 focus:text-sm">
        Skip to content
      </a>
      <Sidebar groups={groups} />
      <div id="content" className="w-full min-w-0 flex-1">
        {children}
      </div>
    </div>
  )
}
