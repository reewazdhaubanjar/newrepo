# Skills & References — zaweerAI

Design and engineering references distilled for the zaweerAI build. The goal:
an established-product feel (Linear / Notion / Raycast / Vercel / Perplexity /
Arc) without copying any of them.

## Design principles applied

- **Restraint first.** One charcoal scale, one muted violet accent, hairline
  borders. No glow blobs, no glassmorphism, no gradient text, no oversized
  display type (hero is 56px max, sentence case headlines).
- **Typography carries hierarchy.** Inter Variable; medium weights; muted
  secondary text; comfortable 65ch-ish measure for prose and chat answers.
- **Every element earns its place.** No decorative cards-in-cards, no fake
  stats, no buttons that don't do something real.
- **Motion is feedback, not decoration.** 200–300ms ease-out transitions:
  view change, sidebar open/collapse, message entrances, button taps.

## Inspiration (what we took from each)

| Reference | Borrowed principle |
|---|---|
| Linear | Density with calm: small text, tight rows, keyboard-friendly |
| Notion | Editorial whitespace; content first, chrome second |
| Raycast | Instant, predictable interactions; honest empty states |
| Vercel | Monochrome confidence; borders instead of shadows |
| Perplexity | Answer-first chat layout (no oversized bubbles) |
| Arc | Tasteful sidebar as home base |

## Motion (Framer Motion) patterns used

Source: https://motion.dev/docs and https://www.framer.com/motion/

| Pattern | API | Where |
|---|---|---|
| View transitions | `AnimatePresence` + `motion.div` fade/slide | `App.tsx` landing ↔ chat |
| Sidebar collapse | animated `width` on `motion.aside` | `ChatApp.tsx` |
| Mobile drawer | `x` transform + backdrop fade | `ChatApp.tsx` |
| Message entrances | small `opacity/y` on mount | `ChatApp.tsx` MessageRow |
| Button feedback | `whileTap` scale | composer, hero, suggestions |
| Disclosure animations | height auto animation | FAQ accordion, mobile nav |

Deliberately avoided: parallax, marquees, magnetic hover, scroll-jacking —
they fight the "serious tool" brief.

## nspiration archive (original brief)

The earlier Motioncraft showcase used Dribbble, Behance, Figma Community,
Awwwards, Mobbin, UIverse, Land-book, Godly, UI8 and the Framer Marketplace
for a bold, motion-led look. zaheerAI's brief superseded that direction with
the restrained product aesthetic above; the links remain useful references
for exploratory design work.
