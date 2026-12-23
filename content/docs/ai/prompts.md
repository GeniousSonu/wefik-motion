---
updated: 2026-12-23
---
You will ask for movement in words an agent can act on. This card came from the first prompt below:

::example agent-card as components/invitation.tsx

## Say how it should feel

"Make it pop" can mean anything. Name the feeling, the length, the order and what must not happen:

```text title="Prompt"
Animate the invitation card in components/invitation.tsx with WASP.
Calm and unhurried: about two seconds in all, small distances, no bounce.
The card comes first, then the line, then the words.
Look functions up with wasp_search and check the result with wasp_validate.
Show me the diff before you change the file.
```

## Words that work

| You want | Say |
| --- | --- |
| Calm | Long, soft, small distances, one thing at a time |
| Confident | Quick start, long landing, no overshoot |
| Playful | A spring that overshoots once |
| Precise | Even speed, short, everything lined up |

## Prompts to copy

**Add a component and make it yours**

```text title="Prompt"
Read %SITE%/llms.txt and find a card for customer numbers.
Install it with its shadcn command and put it in the dashboard page.
Use our own text colour and spacing. Do not change the installed file.
```

**Tell a story by scrolling**

```text title="Prompt"
Build a section with three steps: mix, rest, bake.
Pin it with onScroll and scrub one timeline with a label for each step.
On screens under 768 px, and with reduced motion, show the steps one under another without the pin.
```

**Find out why it stutters**

```text title="Prompt"
Run wasp_analyze on src, then wasp_optimize on the files it names.
Fix what animates layout first. Say what each change saves, and give no numbers you have not measured.
```

**Move away from GSAP**

```text title="Prompt"
Convert src/hero.js from GSAP with wasp_migrate.
Go through everything it lists as left over. If something has no equal in WASP, leave it in GSAP and say so.
```

## Check the answer

Ask for the diff, read it, and look at the page yourself. Then try it with reduced motion switched on and with the keyboard. An agent cannot see that something feels wrong.
