# WASP MCP server

Gives coding agents the [WASP](../wasp) animation engine: its functions, thirty presets, checked examples, and tools that find mistakes, slow spots and GSAP code that can be carried over.

## What it may do

It reads. It never writes a file, never runs code and never uses the network. Changes come back as text and as a diff, for your agent to apply with its own approval step.

Over stdio it reads only script and markup files in the folder it is started in, or the one given with `--root`. Links and paths that lead out of it are refused, and so are hidden files. Over HTTP it reads no files unless you name a folder.

## Setting it up

**Claude Code**

```bash
claude mcp add --transport stdio wasp -- npx -y @wefik/wasp-mcp
```

or in `.mcp.json` at the root of a project:

```json
{ "mcpServers": { "wasp": { "command": "npx", "args": ["-y", "@wefik/wasp-mcp"] } } }
```

**Cursor**: the same JSON in `.cursor/mcp.json`, or in `~/.cursor/mcp.json` for every project.

**Antigravity**: the same JSON in `.agents/mcp_config.json` in the workspace, or in `~/.gemini/config/mcp_config.json`. A remote server uses `serverUrl` in place of `command`.

**VS Code**: in `.vscode/mcp.json`, with `servers` in place of `mcpServers`.

**Grok**: the API only reaches servers over the network. Run this one with `--http` behind a public HTTPS address, then pass it as a tool: `{ "type": "mcp", "server_url": "https://…/mcp", "server_label": "wasp" }`. In the Grok command line: `grok mcp add --transport http wasp https://…/mcp`.

Clients change how they are set up. If one of these does not work, their own documentation is right.

## Over HTTP

```bash
npx @wefik/wasp-mcp --http --port 7331
```

It listens on this machine only, at `http://127.0.0.1:7331/mcp`, and refuses requests from other sites. To put it behind a proxy use `--host 0.0.0.0 --allow mcp.example.com`. It has no sign-in of its own, so add one in the proxy if the address is public.

## Tools

| Tool | What it does |
| --- | --- |
| `wasp_search` | Finds functions, presets and guides by what they do |
| `wasp_presets` | Lists the thirty presets with their options |
| `wasp_get_example` | A checked example of one function |
| `wasp_generate` | Code for a preset in HTML, TypeScript, React, Next.js, Vue, Svelte or Astro |
| `wasp_analyze` | How the project animates now, and what could be better |
| `wasp_validate` | Mistakes in code that uses WASP |
| `wasp_optimize` | Work the browser could be spared |
| `wasp_migrate` | A diff that carries GSAP or Lenis code over |

It also has eight resources (`wasp://api`, `presets`, `easing`, `frameworks`, `compatibility`, `examples`, `performance`, `accessibility`) and seven prompts, from animating a hero to respecting reduced motion.

## License

MIT
