---
updated: 2026-12-23
---
You will connect a coding agent to WASP, so that it looks functions up in place of guessing them. Asked for "a calm invitation", it can come back with this:

::example agent-card as components/invitation.tsx

## 1. Get the server

It is one file, and needs Node.js 20 or newer. Save it in your project:

```bash
curl -o wasp-mcp.mjs %SITE%/wasp/wasp-mcp.mjs
```

## 2. Connect your agent

**Claude Code**

```bash
claude mcp add --transport stdio wasp -- node ./wasp-mcp.mjs
```

**Cursor** reads `.cursor/mcp.json`, and Claude Code also reads the same thing from `.mcp.json`:

```json title=".cursor/mcp.json"
{
  "mcpServers": {
    "wasp": { "command": "node", "args": ["./wasp-mcp.mjs"] }
  }
}
```

**VS Code** names the list `servers`:

```json title=".vscode/mcp.json"
{
  "servers": {
    "wasp": { "command": "node", "args": ["./wasp-mcp.mjs"] }
  }
}
```

Agents change how they are set up. If one of these does not work, follow the agent's own documentation.

## 3. Try it

Ask: "Which WASP functions can pin a section while I scroll?" The agent should call `wasp_search` and answer with `onScroll`.

## What it may do

It reads, and that is all. It never writes a file, never runs your code and never uses the network. A change comes back as a diff, and your agent asks you in its usual way.

It reads script and markup files in the folder it is started in. Hidden files, `node_modules` and paths that lead outside are refused.

## Tools

| Tool | What it does |
| --- | --- |
| `wasp_search` | Finds functions, presets and guides by what they do |
| `wasp_presets` | Lists the thirty presets with their options |
| `wasp_get_example` | A checked example of one function |
| `wasp_generate` | Code for a preset in HTML, JavaScript, React, Next.js or Astro |
| `wasp_analyze` | How the project animates now, and what could be better |
| `wasp_validate` | Mistakes in code that uses WASP |
| `wasp_optimize` | Work the browser could be spared |
| `wasp_migrate` | A diff that carries GSAP or Lenis code over |

## Without the server

Any assistant that can read a page can use [llms.txt](/llms.txt), a plain list of everything here. Add `.md` to the address of a guide to get it as Markdown, or press **Copy page as Markdown** at its top.
