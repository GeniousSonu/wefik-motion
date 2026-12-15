'use client'

import { Component } from 'react'

export class PreviewBoundary extends Component<{ children: React.ReactNode; onCrash?: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onCrash?.()
  }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <p role="alert" className="text-sm">
        This preview crashed with these settings. Change a control or press Reset.
      </p>
    )
  }
}
