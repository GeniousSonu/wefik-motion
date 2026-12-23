#!/usr/bin/env node
import { createServer as createHttp } from 'node:http'
import { parseArgs } from 'node:util'
import { hostHeaderValidation, originValidation, toNodeHandler } from '@modelcontextprotocol/node'
import { createMcpHandler } from '@modelcontextprotocol/server'
import { serveStdio } from '@modelcontextprotocol/server/stdio'
import { createServer } from './server.js'

// Set when the single file on the website is made: see packages/wasp/build.mjs.
const copiedFrom = process.env.WASP_COPIED_FROM

const { values } = parseArgs({ options: { root: { type: 'string' }, http: { type: 'boolean' }, port: { type: 'string', default: '7331' }, host: { type: 'string', default: '127.0.0.1' }, allow: { type: 'string', multiple: true, default: [] }, help: { type: 'boolean', short: 'h' } } })

if (values.help) {
  console.log(`WASP MCP server

  wasp-mcp                       Speak over stdio, reading only the folder it is started in
  wasp-mcp --root <folder>       Read only this folder
  wasp-mcp --http                Speak Streamable HTTP at http://127.0.0.1:7331/mcp, reading no files
      --port <number>            Another port
      --host <address>           Another address, such as 0.0.0.0 behind a proxy
      --allow <hostname>         Accept requests for this host name. May be repeated
`)
} else if (values.http) {
  // Over HTTP others may be able to call it, so files are only read when a folder is named.
  const handle = toNodeHandler(createMcpHandler(() => createServer({ root: values.root, copiedFrom })))
  // Refusing other host names and origins keeps web pages from reaching a server on this machine.
  const names = ['localhost', '127.0.0.1', '[::1]', ...values.allow]
  const [host, origin] = [hostHeaderValidation(names), originValidation(names)]
  const http = createHttp((request, response) => {
    if (!host(request, response) || !origin(request, response)) return
    if (new URL(request.url ?? '/', 'http://localhost').pathname !== '/mcp') return void response.writeHead(404).end('The server is at /mcp')
    void handle(request, response)
  })
  http.listen(Number(values.port), values.host, () => {
    const address = http.address()
    console.error(`WASP MCP server at http://${values.host}:${typeof address === 'object' ? address?.port : values.port}/mcp`)
  })
} else serveStdio(() => createServer({ root: values.root ?? process.cwd(), copiedFrom }))
