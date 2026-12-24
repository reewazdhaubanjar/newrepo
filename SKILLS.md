# Skills & Resources

Curated learning links used to build **Motioncraft**. Fetched and distilled from
the sources below. Each entry includes what it taught us and how it shows up in
the code.

> Framer Motion has been renamed to **Motion** (`npm install motion`, import from
> `"motion/react"`). The docs still call it Framer Motion in places — both refer
> to the same library.

---

## Animation library (the skill we're learning)

### 1. Motion docs — https://motion.dev/docs
The canonical reference. Key takeaways used in this repo:

- **The `motion` component** is the foundation. Prefix any HTML/SVG tag with
  `motion.` to unlock `animate`, `initial`, `whileHover`, `exit`, etc.
  ```tsx
  import { motion } from "motion/react";
  <motion.div animate={{ x: 100 }} transition={{ type: "spring" }} />;
  ```
- **Spring physics** are the default for physical properties (`x`, `scale`);
  tweens are the default for visual props (`opacity`). Override with
  `transition={{ type: "spring", stiffness, damping, mass }}`.
- **Hardware acceleration** via the Web Animations API + `ScrollTimeline` → 120fps.
- **Performance Doctor** note: animate `scaleX`/`scaleY`, not `width`/`height`;
  read layout inside `frame.read()` to avoid layout thrashing. (We follow both.)

### 2. Framer Motion overview — https://www.framer.com/motion/
The product landing page. The four pillars we implement:

- **Layout animations** — `layout` / `layoutId` animate size, position & order.
- **Gesture animations** — `whileHover`, `whileTap`, `whileDrag`, `drag`.
- **Scroll animations** — `useScroll` + `scrollYProgress`.
- **Spring animations** — `useSpring` tracks a `MotionValue` with velocity.

### 3. Video tutorials — https://www.youtube.com/results?search_query=framer+motion+react+tutorial
Long-form walkthroughs. Common patterns we adopt: custom spring cursor,
staggered `whileInView` reveals, and `AnimatePresence` route/tab transitions.

---

## Design inspiration (the look we're aiming for)

| # | Site | What to steal |
|---|------|---------------|
| 1 | [Dribbble](https://dribbble.com/) | Micro-interactions, playful hover states |
| 2 | [Behance](https://www.behance.net/) | Editorial grids, project case-study layout |
| 3 | [Figma Community](https://www.figma.com/community) | Component systems, variants & states |
| 4 | [Awwwards](https://www.awwwards.com/) | Bold type, immersive scroll storytelling |
| 5 | [Mobbin](https://mobbin.com/) | Real-product UI patterns & flows |
| 6 | [UIverse](https://uiverse.io/) | Copy-paste buttons/cards/loaders (CSS + React) |
| 7 | [Land-book](https://land-book.com/) | Landing-page structure & hero composition |
| 8 | [Godly](https://godly.website/) | Dark, high-contrast, motion-led minimalism |
| 9 | [UI8](https://ui8.net/) | Premium component kits & visual polish |
| 10 | [Framer Marketplace](https://www.framer.com/marketplace/) | Production-ready sections & templates |

Aesthetic direction chosen for Motioncraft: **dark, high-contrast, big
typography, motion-led** — directly inspired by Godly (#8) and Awwwards (#4).

---

## How the skills map to the code

| Skill (from resource) | Where it lives in the app |
|-----------------------|---------------------------|
| Spring physics | `CustomCursor`, hero entrance, card hover |
| `useScroll` + `scrollYProgress` | Top progress bar, parallax hero |
| `whileInView` + `staggerChildren` | Section reveals |
| `drag` + `dragSnapToOrigin` | Gesture playground cards |
| `AnimatePresence` | Tab switcher, gallery modal |
| `layoutId` shared layout | Gallery expand-to-detail |
| `useSpring` on `MotionValue` | Custom cursor follow |
| Theme switch | `layout` animated background pill |
