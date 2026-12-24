# Motioncraft

A hands-on showcase of **Motion for React** (formerly Framer Motion), built
from the curated skills and resources catalogued in
[`SKILLS.md`](./SKILLS.md) — 10 design-inspiration sites and 3 Framer Motion
learning resources, fetched and distilled into a working app.

## Run it

```bash
npm install
npm run dev      # start the dev server
npm run build    # typecheck + production build
```

## Patterns demonstrated

| Pattern | API | Try it |
|---------|-----|--------|
| Custom cursor | `useSpring` on a `MotionValue` | Move your pointer / hover links |
| Scroll progress bar | `useScroll` + `useSpring` | Scroll the page |
| Hero parallax | `useScroll` (target) + `useTransform` | Scroll away from the top |
| Word reveals | variants + `staggerChildren` | Load / scroll to a section |
| Draggable cards | `drag`, `dragConstraints`, `whileDrag` | Playground section |
| Spring lab | spring `transition` + live sliders | Playground section |
| Tabs | `layoutId` pill + `AnimatePresence` | Playground section |
| Gallery expand | shared `layoutId` + exit animations | Gallery section (Esc closes) |
| Resource cards | `whileInView` stagger, `whileHover` | Resources section |

## Structure

```
src/
  main.tsx        entry point
  App.tsx         all sections & Motion patterns
  index.css       design system (dark, Godly/Awwwards-inspired)
SKILLS.md         the fetched resources, annotated
```

Design direction: dark, high-contrast, motion-led — inspired by Godly and
Awwwards from the inspiration list.
