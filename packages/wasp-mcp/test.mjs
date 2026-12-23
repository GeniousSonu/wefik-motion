// Drives the built server as a client would, over stdio and over HTTP. Run after the build: node test.mjs
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtempSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client'
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio'

// Another file can be named, such as the single one the website hands out: node test.mjs ../../public/wasp/wasp-mcp.mjs
const server = resolve(process.argv[2] ?? join(import.meta.dirname, 'dist/index.js'))
const copied = Boolean(process.argv[2])
const root = mkdtempSync(join(tmpdir(), 'wasp-mcp-'))
const outside = mkdtempSync(join(tmpdir(), 'wasp-out-'))
writeFileSync(join(outside, 'secret.js'), 'const secret = 1')
symlinkSync(join(outside, 'secret.js'), join(root, 'link.js'))
writeFileSync(join(root, '.env'), 'KEY=1')
writeFileSync(join(root, 'package.json'), '{"dependencies":{"react":"19","gsap":"3"}}')
writeFileSync(join(root, 'a.js'), "import gsap from 'gsap'\ngsap.to('.a', { x: 100, duration: 1 })\n")

async function tryAll(transport, files) {
  const client = new Client({ name: 'test', version: '1.0.0' })
  await client.connect(transport)
  const call = async (name, args = {}) => {
    const result = await client.callTool({ name, arguments: args }).catch((error) => ({ isError: true, content: [{ text: error.message }] }))
    return { text: result.content[0].text, failed: Boolean(result.isError) }
  }
  const { tools } = await client.listTools()
  assert.equal(tools.length, 8)
  assert.ok(tools.every((tool) => tool.annotations.readOnlyHint))
  assert.equal((await client.listResources()).resources.length, 8)
  assert.equal((await client.listPrompts()).prompts.length, 7)
  for (const { uri } of (await client.listResources()).resources) assert.ok((await client.readResource({ uri })).contents[0].text.length > 100, uri)
  assert.match((await client.getPrompt({ name: 'premium_hero', arguments: { about: 'a bakery' } })).messages[0].content.text, /a bakery/)
  assert.match((await call('wasp_search', { query: 'pin a section while scrolling' })).text, /onScroll/)
  assert.equal(JSON.parse((await call('wasp_presets')).text).length, 30)
  assert.match((await call('wasp_get_example', { name: 'timeline' })).text, /timeline\(/)
  assert.match((await call('wasp_generate', { preset: 'rise-up', framework: 'next' })).text, /'use client'/)
  assert.match((await call('wasp_validate', { code: "import { nope } from '@wefik/wasp'" })).text, /nothing called "nope"/)
  assert.match((await call('wasp_optimize', { code: "animate('.a', { width: [0, 1] })" })).text, /scaleX/)
  assert.match((await call('wasp_migrate', { code: "gsap.to('.a', { x: 1 })" })).text, /\+animate\('.a'/)
  if (copied) {
    // Nothing may send people to a package they cannot install.
    const answers = [await call('wasp_generate', { preset: 'rise-up', framework: 'react' }), await call('wasp_get_example', { name: 'onScroll' }), await call('wasp_migrate', { code: "gsap.to('.a', { x: 1 })" }), await call('wasp_search', { query: 'install' })]
    for (const { text } of answers) assert.ok(!/@wefik\/wasp|npm install/.test(text), text)
    assert.match(answers[0].text, /from '@\/lib\/wefik\/wasp-presets'[\s\S]*from '@\/hooks\/wefik\/use-wasp'/)
    for (const { uri } of (await client.listResources()).resources) assert.doesNotMatch((await client.readResource({ uri })).contents[0].text, /@wefik\/wasp|npm install/, uri)
    assert.match((await call('wasp_validate', { code: "import { nope } from '@/lib/wefik/wasp'" })).text, /nothing called "nope"/)
  }
  if (files) {
    assert.match((await call('wasp_migrate', { file: 'a.js' })).text, /--- a\/a\.js/)
    const found = await call('wasp_analyze')
    assert.match(found.text, /"gsap"/)
    assert.ok(!found.text.includes(root), 'the full path must not be sent')
    for (const file of ['link.js', '../x.js', join(outside, 'secret.js'), '.env', 'package.json']) assert.ok((await call('wasp_validate', { file })).failed, file)
  } else {
    assert.ok((await call('wasp_analyze')).failed)
    assert.ok((await call('wasp_validate', { file: 'a.js' })).failed)
  }
  await client.close()
}

await tryAll(new StdioClientTransport({ command: process.execPath, args: [server, '--root', root] }), true)
console.log('stdio: ok')

const http = spawn(process.execPath, [server, '--http', '--port', '0'], { stdio: ['ignore', 'ignore', 'pipe'] })
try {
  const url = await new Promise((done, fail) => {
    http.stderr.on('data', (line) => done(/http\S+/.exec(String(line))[0]))
    http.on('exit', () => fail(new Error('the server stopped')))
  })
  await tryAll(new StreamableHTTPClientTransport(new URL(url)), false)
  const foreign = await fetch(url, { method: 'POST', headers: { origin: 'https://example.com', 'content-type': 'application/json', accept: 'application/json, text/event-stream' }, body: '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' })
  assert.equal(foreign.status, 403)
  console.log('http: ok')
} finally {
  http.kill()
}
