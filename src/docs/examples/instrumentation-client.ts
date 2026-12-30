if (process.env.NODE_ENV !== 'production') {
  // Not an import: it has to be there before anything moves.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('@/lib/wefik/wasp-time').timeMachine()
}
