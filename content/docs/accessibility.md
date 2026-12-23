---
updated: 2026-12-23
---
You will add a switch that keeps a page still, for people who want it:

::example motion-switch as components/motion-switch.tsx

## What is done for you

- **Reduced motion.** When someone asks their system for less movement, components show their finished state. Loops rest. Nothing stays hidden.
- **Keyboard.** Everything that can be clicked can be focused, and shows it.
- **Touch.** Effects that follow a mouse also follow a finger, or stay out of the way. Swiping up and down still scrolls the page.
- **Screen readers.** Split and scrambled text is read as one whole sentence.

## What is left to you

- Write labels that make sense on their own. "Read the bread guide" is better than "More".
- Do not let movement be the only way to learn something. Say it in words too.
- Keep contrast at 4.5 to 1 or better for text. Check it over a moving background as well.
- Let people pause anything that moves by itself for more than five seconds beside text.
- Never flash anything more than three times a second.

## Movement that carries meaning

A few movements are the message, such as a countdown. Mark those `essential: true` in WASP and they play for everyone. Use it rarely.

## Test it yourself

In Chrome, open the developer tools, press Ctrl Shift P (⌘ Shift P on a Mac), and choose **Emulate CSS prefers-reduced-motion**. Then put the mouse away and use the page with Tab, Enter and the arrow keys.
