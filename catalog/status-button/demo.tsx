'use client'

import { StatusButton, type StatusButtonProps } from '@/components/ui/status-button'

export default function StatusButtonDemo({ outcome = 'success', ...props }: StatusButtonProps & { outcome?: 'success' | 'error' }) {
  return <StatusButton {...props} action={() => new Promise<void>((resolve, reject) => setTimeout(() => (outcome === 'success' ? resolve() : reject(new Error('Refused'))), 1400))} />
}
