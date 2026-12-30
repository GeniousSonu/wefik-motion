if (process.env.NODE_ENV !== 'production') {
  // require() waits for nothing, so it is there before anything moves.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('@/lib/wefik/wasp-time').timeMachine()
}
