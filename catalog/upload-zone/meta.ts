import type { ComponentMeta } from '../types'

export const uploadZone: ComponentMeta = {
  name: 'upload-zone',
  title: 'Upload Zone',
  description: 'A drag-and-drop dropzone with per-file progress bars, keyboard access, and a remove button for each file.',
  category: 'micro',
  addedIn: '0.4.0',
  tags: ['upload', 'dropzone', 'drag and drop', 'file', 'progress', 'input'],
  about: {
    use: 'Use for any file-upload surface. The component handles drag, click-to-browse, and keyboard activation. Pass an `onFiles` callback to start your upload logic and call the provided `setProgress` function as bytes land to update each row\'s progress bar. The component is intentionally upload-agnostic ; it does not make fetch calls.',
    how: 'The zone is a real button that opens the file picker, and it also takes files that are dropped on it. Every file gets an id and a row of its own, so two with the same name are kept apart. You are handed the files with their ids and send them however you like; calling setProgress with an id moves that bar, or shows your error text. Files over the limit are listed with a note and never passed on.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/upload-zone.tsx', type: 'registry:ui' }],
  props: [
    { name: 'onFiles', type: '(files: { id: string; file: File }[], setProgress: (id: string, pct: number, error?: string) => void) => void', description: 'Called with the files that were picked or dropped, each with an id. Pass that id to setProgress as the upload goes on, with a text if it failed.' },
    { name: 'accept', type: 'string', description: 'MIME types or extensions, e.g. `"image/*,.pdf"`. Passed to the hidden input.' },
    { name: 'multiple', type: 'boolean', default: 'true', description: 'Allow multiple files.' },
    { name: 'maxSize', type: 'number', description: 'Maximum file size in bytes. Files that exceed it are silently skipped.' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Disable the zone.' },
    { name: 'label', type: 'string', default: "'Drop files here or click to browse'", description: 'Primary label text.' },
    { name: 'hint', type: 'string', description: 'Secondary hint, e.g. "PNG or JPG up to 10 MB".' },
  ],
  controls: [
    { type: 'boolean', prop: 'disabled', label: 'Disabled', default: false },
    { type: 'text', prop: 'hint', label: 'Hint', default: 'PNG, JPG or PDF up to 10 MB' },
  ],
  usage: `'use client'
import { UploadZone } from '@/components/ui/upload-zone'

export function Example() {
  return (
    <UploadZone
      accept="image/*,.pdf"
      hint="PNG, JPG or PDF up to 10 MB"
      maxSize={10 * 1024 * 1024}
      onFiles={(files, setProgress) => {
        for (const { id, file } of files) {
          const request = new XMLHttpRequest()
          request.upload.onprogress = ({ loaded, total }) => setProgress(id, Math.round((loaded / total) * 100))
          request.onload = () => setProgress(id, 100, request.status < 300 ? undefined : 'Not saved')
          request.onerror = () => setProgress(id, 0, 'No connection')
          request.open('POST', '/api/upload')
          request.send(file)
        }
      }}
    />
  )
}`,
  related: ['skeleton-swap', 'progress-steps', 'toast-stack'],
}
