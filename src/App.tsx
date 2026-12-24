import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type Variants,
} from "motion/react";

/* ------------------------------------------------------------------ */
/*  Shared variants                                                    */
/* ------------------------------------------------------------------ */

const staggerParent: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.06 } },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: "easeOut" } },
};

const wordReveal: Variants = {
  hidden: { y: "118%" },
  show: { y: "0%", transition: { duration: 0.9, ease: "easeOut" } },
};

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */

const skills = [
  {
    icon: "Sp",
    grad: "linear-gradient(135deg,#8b7cff,#5b4bd6)",
    title: "Spring physics",
    body: "Physical properties like x and scale spring by default, carrying real velocity with stiffness, damping and mass — try the Spring Lab below.",
    api: "transition type: spring",
  },
  {
    icon: "Sc",
    grad: "linear-gradient(135deg,#38e1c1,#0b7d8c)",
    title: "Scroll animations",
    body: "Link any MotionValue to scroll progress with useScroll — see the progress bar at the very top of this page, and the hero parallax.",
    api: "useScroll + useTransform",
  },
  {
    icon: "Ge",
    grad: "linear-gradient(135deg,#ff7ac6,#c22e8b)",
    title: "Gestures",
    body: "Hover, tap and drag recognisers that feel native on touch and pointer alike. Grab the cards in the playground and throw them.",
    api: "drag · whileHover · whileTap",
  },
  {
    icon: "La",
    grad: "linear-gradient(135deg,#ffb454,#d67c1e)",
    title: "Layout animations",
    body: "The layout engine detects size, position and reorder changes and animates between them with transforms — watch the tab pill and gallery.",
    api: "layout · layoutId",
  },
  {
    icon: "Ex",
    grad: "linear-gradient(135deg,#5ec9ff,#1e6fd6)",
    title: "Exit animations",
    body: "AnimatePresence keeps a component mounted until its exit animation finishes, so tabs and modals leave as gracefully as they arrived.",
    api: "AnimatePresence",
  },
  {
    icon: "Cs",
    grad: "linear-gradient(135deg,#b8ff5e,#4da31e)",
    title: "Custom cursor",
    body: "A MotionValue fed by pointer position, smoothed with useSpring so the ring trails with physical lag and grows over interactive elements.",
    api: "useSpring(MotionValue)",
  },
];

const tabs = [
  {
    id: "springs",
    label: "Springs",
    title: "Physics, not keyframes",
    body: "Springs follow their target with real momentum. Interrupt them mid-flight and they carry their velocity into the new target — which is why spring UI feels alive instead of canned.",
    code: 'transition={{ type: "spring", stiffness: 200, damping: 18 }}',
  },
  {
    id: "scroll",
    label: "Scroll",
    title: "Scroll-linked, on the compositor",
    body: "useScroll turns scroll position into a MotionValue. Feed it to transforms and Motion runs on the browser's own animation engine for smooth, hardware-accelerated effects.",
    code: "const { scrollYProgress } = useScroll()",
  },
  {
    id: "layout",
    label: "Layout",
    title: "One element, many places",
    body: "A shared layoutId tells Motion 'this pill in the tab bar and this card in the gallery are the same element'. It flies between them, correcting for scale distortion automatically.",
    code: '<motion.span layoutId="tab-pill" />',
  },
  {
    id: "presence",
    label: "Presence",
    title: "Exits are animations too",
    body: "React unmounts instantly by default. AnimatePresence intercepts removal, plays the exit animation, then unmounts — giving every departure a proper goodbye.",
    code: "<AnimatePresence>{open && <Modal />}</AnimatePresence>",
  },
] as const;

type TabId = (typeof tabs)[number]["id"];

const gallery = [
  { id: "aurora", cls: "g-a", title: "Aurora", sub: "Gradient study 01", meta: ["layoutId", "shared element"], body: "A deep-space gradient field. Click any card and it expands through a shared layout transition into the detail view — the same element, animating between two very different sizes." },
  { id: "lagoon", cls: "g-b", title: "Lagoon", sub: "Gradient study 02", meta: ["AnimatePresence", "backdrop blur"], body: "Calm teal depths. The overlay fades and blurs in while the card morphs into place; press Escape or the close button and the whole sequence reverses." },
  { id: "magenta", cls: "g-c", title: "Magenta Hour", sub: "Gradient study 03", meta: ["spring morph", "correlated radius"], body: "Warm dusk tones. Because Motion animates the element itself rather than cross-fading two images, border radius and content travel along with the flight." },
  { id: "ember", cls: "g-d", title: "Ember", sub: "Gradient study 04", meta: ["layoutId", "FLIP engine"], body: "A slow-burn amber study. Under the hood Motion uses a FLIP-style transform correction so nothing distorts while the card stretches between states." },
  { id: "abyss", cls: "g-e", title: "Abyss", sub: "Gradient study 05", meta: ["hero element", "spring default"], body: "Cold ocean blue. The expanded card inherits the default spring transition, so the flight overshoots ever so slightly — physical, not robotic." },
  { id: "orchid", cls: "g-f", title: "Orchid", sub: "Gradient study 06", meta: ["exit animation", "AnimatePresence"], body: "Closing the detail plays an exit animation before unmount. The card flies home to exactly where it came from in the grid." },
];

const resources = [
  { name: "Dribbble", url: "https://dribbble.com/", cat: "Inspiration", note: "Micro-interactions & playful hover states" },
  { name: "Behance", url: "https://www.behance.net/", cat: "Inspiration", note: "Editorial grids & case-study layout" },
  { name: "Figma Community", url: "https://www.figma.com/community", cat: "Inspiration", note: "Component systems, variants & states" },
  { name: "Awwwards", url: "https://www.awwwards.com/", cat: "Inspiration", note: "Bold type & immersive scroll storytelling" },
  { name: "Mobbin", url: "https://mobbin.com/", cat: "Inspiration", note: "Real-product UI patterns & flows" },
  { name: "UIverse", url: "https://uiverse.io/", cat: "Inspiration", note: "Open-source buttons, cards & loaders" },
  { name: "Land-book", url: "https://land-book.com/", cat: "Inspiration", note: "Landing-page structure & hero composition" },
  { name: "Godly", url: "https://godly.website/", cat: "Inspiration", note: "Dark, motion-led minimalism — our north star" },
  { name: "UI8", url: "https://ui8.net/", cat: "Inspiration", note: "Premium kits & visual polish" },
  { name: "Framer Marketplace", url: "https://www.framer.com/marketplace/", cat: "Inspiration", note: "Production-ready sections & templates" },
  { name: "Motion docs", url: "https://motion.dev/docs", cat: "Learn Motion", note: "The canonical reference — used throughout this app" },
  { name: "Framer Motion", url: "https://www.framer.com/motion/", cat: "Learn Motion", note: "Layout, gestures, scroll & springs overview" },
  { name: "Video tutorials", url: "https://www.youtube.com/results?search_query=framer+motion+react+tutorial", cat: "Learn Motion", note: "Long-form Framer Motion tutorials on YouTube" },
];

/* ------------------------------------------------------------------ */
/*  Custom cursor — useSpring on a MotionValue                         */
/* ------------------------------------------------------------------ */

function Cursor() {
  const mx = useMotionValue(-100);
  const my = useMotionValue(-100);
  const x = useSpring(mx, { stiffness: 320, damping: 28, mass: 0.55 });
  const y = useSpring(my, { stiffness: 320, damping: 28, mass: 0.55 });
  const [hot, setHot] = useState(false);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      mx.set(e.clientX);
      my.set(e.clientY);
    };
    const over = (e: MouseEvent) => {
      const t = e.target as HTMLElement | null;
      setHot(!!t?.closest("a, button, input, .drag-card"));
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("mouseover", over);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("mouseover", over);
    };
  }, [mx, my]);

  return (
    <motion.div
      className="cursor"
      style={{ x, y }}
      animate={{ scale: hot ? 1.9 : 1 }}
      transition={{ type: "spring", stiffness: 320, damping: 22 }}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Hero headline — masked word reveals                                */
/* ------------------------------------------------------------------ */

function RevealLine({ words, gradFrom }: { words: string[]; gradFrom?: number }) {
  return (
    <span className="line">
      {words.map((w, i) => (
        <motion.span
          key={i}
          className={gradFrom !== undefined && i >= gradFrom ? "word grad-text" : "word"}
          variants={wordReveal}
        >
          {w}
        </motion.span>
      ))}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  App                                                                */
/* ------------------------------------------------------------------ */

export function App() {
  /* scroll progress bar */
  const { scrollYProgress } = useScroll();
  const progressScale = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    mass: 0.4,
  });

  /* hero parallax */
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(heroProgress, [0, 1], [0, 130]);
  const heroOpacity = useTransform(heroProgress, [0, 0.85], [1, 0.12]);

  /* drag playground constraints */
  const dragZoneRef = useRef<HTMLDivElement>(null);

  /* spring lab */
  const [stiffness, setStiffness] = useState(180);
  const [damping, setDamping] = useState(14);
  const [launched, setLaunched] = useState(false);

  /* tabs */
  const [activeTab, setActiveTab] = useState<TabId>("springs");
  const active = tabs.find((t) => t.id === activeTab)!;

  /* gallery */
  const [selected, setSelected] = useState<(typeof gallery)[number] | null>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const marqueeItems = ["Springs", "Scroll", "Gestures", "Layout", "AnimatePresence", "Ease", "Velocity", "Hardware-accelerated"];

  return (
    <MotionConfig reducedMotion="user">
      <Cursor />
      <motion.div className="progress" style={{ scaleX: progressScale }} />

      {/* ---------- nav ---------- */}
      <header className="nav">
        <a className="logo" href="#top">
          <span className="logo-dot">M</span>
          motioncraft
        </a>
        <nav className="nav-links">
          <a href="#skills">Skills</a>
          <a href="#playground">Playground</a>
          <a href="#gallery">Gallery</a>
          <a href="#resources">Resources</a>
        </nav>
        <motion.a
          className="nav-cta"
          href="#resources"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.94 }}
        >
          Get the links
        </motion.a>
      </header>

      {/* ---------- hero ---------- */}
      <section className="hero" id="top" ref={heroRef}>
        <div className="hero-glow-a" />
        <div className="hero-glow-b" />
        <motion.div
          className="wrap"
          style={{ y: heroY, opacity: heroOpacity, position: "relative", zIndex: 1 }}
        >
          <motion.div variants={staggerParent} initial="hidden" animate="show">
            <motion.span className="eyebrow" variants={fadeUp}>
              <span className="pulse" /> Built with Motion for React
            </motion.span>
            <h1>
              <RevealLine words={["Animation"]} />
              <RevealLine words={["that", "feels", "alive."]} gradFrom={1} />
            </h1>
            <motion.p className="hero-sub" variants={fadeUp}>
              A hands-on showcase of the Motion skills catalogued in{" "}
              <code>SKILLS.md</code> — springs, scroll-linked motion, gestures,
              shared layout and exit animations, styled after the dark,
              motion-led work on Godly and Awwwards.
            </motion.p>
            <motion.div className="hero-actions" variants={fadeUp}>
              <motion.a
                className="btn-primary"
                href="#playground"
                whileHover={{ scale: 1.045 }}
                whileTap={{ scale: 0.95 }}
              >
                Try the playground
              </motion.a>
              <motion.a
                className="btn-ghost"
                href="#resources"
                whileHover={{ scale: 1.045 }}
                whileTap={{ scale: 0.95 }}
              >
                Browse resources
              </motion.a>
            </motion.div>
            <motion.div className="hero-stats" variants={fadeUp}>
              <div className="stat">
                <b>13</b>
                <span>curated resources</span>
              </div>
              <div className="stat">
                <b>8</b>
                <span>Motion patterns in use</span>
              </div>
              <div className="stat">
                <b>120fps</b>
                <span>hardware-accelerated</span>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* ---------- marquee ---------- */}
      <div className="marquee" aria-hidden="true">
        <motion.div
          style={{ display: "flex", width: "max-content" }}
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 26, repeat: Infinity, ease: "linear" }}
        >
          {[0, 1].map((copy) => (
            <div className="marquee-track" key={copy}>
              {marqueeItems.map((item) => (
                <span key={`${copy}-${item}`}>
                  {item} <em>&#10022;</em>
                </span>
              ))}
            </div>
          ))}
        </motion.div>
      </div>

      {/* ---------- skills ---------- */}
      <section id="skills">
        <div className="wrap">
          <motion.div
            className="section-head"
            variants={staggerParent}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
          >
            <motion.p className="kicker" variants={fadeUp}>
              The skills, live
            </motion.p>
            <motion.h2 variants={fadeUp}>Every pattern, running on this page</motion.h2>
            <motion.p variants={fadeUp}>
              Each card below names the Motion API behind it — and you are
              already looking at most of them: the cursor trails on a spring,
              the bar at the top tracks your scroll, and this grid staggered
              itself into view as you arrived.
            </motion.p>
          </motion.div>

          <motion.div
            className="skills-grid"
            variants={staggerParent}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-60px" }}
          >
            {skills.map((s) => (
              <motion.article
                key={s.title}
                className="skill-card"
                variants={fadeUp}
                whileHover={{ y: -6 }}
                transition={{ type: "spring", stiffness: 300, damping: 22 }}
              >
                <div className="skill-icon" style={{ background: s.grad }}>
                  {s.icon}
                </div>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
                <span className="tag">{s.api}</span>
              </motion.article>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ---------- playground ---------- */}
      <section id="playground" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <motion.div
            className="section-head"
            variants={staggerParent}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
          >
            <motion.p className="kicker" variants={fadeUp}>
              Playground
            </motion.p>
            <motion.h2 variants={fadeUp}>Grab things. Tune springs.</motion.h2>
            <motion.p variants={fadeUp}>
              Drag the cards — they throw with momentum and stay inside the
              zone. Then dial in a spring below and launch the ball again and
              again to feel stiffness and damping change character.
            </motion.p>
          </motion.div>

          <motion.div
            className="playground"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <div className="drag-zone" ref={dragZoneRef}>
              <span className="drag-hint">Drag me — I snap back only if you let go outside</span>
              <motion.div
                className="drag-card g-violet"
                style={{ top: 64, left: 36 }}
                drag
                dragConstraints={dragZoneRef}
                dragElastic={0.12}
                whileHover={{ scale: 1.05, rotate: -1.5 }}
                whileTap={{ scale: 0.96 }}
                whileDrag={{ scale: 1.08, rotate: 2 }}
              >
                <h4>Velocity</h4>
                <p>Drag and release fast — Motion tracks your throw.</p>
              </motion.div>
              <motion.div
                className="drag-card g-teal"
                style={{ top: 160, left: "36%" }}
                drag
                dragConstraints={dragZoneRef}
                dragElastic={0.12}
                whileHover={{ scale: 1.05, rotate: 1.5 }}
                whileTap={{ scale: 0.96 }}
                whileDrag={{ scale: 1.08, rotate: -2 }}
              >
                <h4>Momentum</h4>
                <p>Physics carries the card past your release point.</p>
              </motion.div>
              <motion.div
                className="drag-card g-pink"
                style={{ top: 70, right: 48 }}
                drag
                dragConstraints={dragZoneRef}
                dragElastic={0.12}
                whileHover={{ scale: 1.05, rotate: -1 }}
                whileTap={{ scale: 0.96 }}
                whileDrag={{ scale: 1.08, rotate: 1.5 }}
              >
                <h4>Elastic</h4>
                <p>Push against the edge — it stretches, then springs home.</p>
              </motion.div>
            </div>

            <div className="spring-lab">
              <div className="spring-stage">
                <p style={{ color: "var(--muted)", fontSize: 14.5, lineHeight: 1.6 }}>
                  Spring Lab — stiffness <b style={{ color: "#fff" }}>{stiffness}</b>,
                  damping <b style={{ color: "#fff" }}>{damping}</b>
                  {damping < 10 ? " · underdamped: it overshoots" : damping > 24 ? " · overdamped: slow, no overshoot" : " · nicely balanced"}
                </p>
                <div className="spring-track">
                  <motion.div
                    className="spring-ball"
                    animate={{ left: launched ? "calc(100% - 58px)" : "6px" }}
                    transition={{ type: "spring", stiffness, damping, mass: 1 }}
                  />
                </div>
              </div>
              <div className="spring-controls">
                <div className="control">
                  <label htmlFor="stiffness">
                    Stiffness <output>{stiffness}</output>
                  </label>
                  <input
                    id="stiffness"
                    type="range"
                    min={40}
                    max={420}
                    value={stiffness}
                    onChange={(e) => setStiffness(Number(e.target.value))}
                  />
                </div>
                <div className="control">
                  <label htmlFor="damping">
                    Damping <output>{damping}</output>
                  </label>
                  <input
                    id="damping"
                    type="range"
                    min={3}
                    max={36}
                    value={damping}
                    onChange={(e) => setDamping(Number(e.target.value))}
                  />
                </div>
                <motion.button
                  className="btn-launch"
                  onClick={() => setLaunched((v) => !v)}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {launched ? "Send it back" : "Launch the ball"}
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* tabs with shared layout pill + AnimatePresence */}
          <motion.div
            style={{ marginTop: 72 }}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <div className="tabs" role="tablist" aria-label="Motion concepts">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={activeTab === t.id}
                  className={activeTab === t.id ? "tab-btn active" : "tab-btn"}
                  onClick={() => setActiveTab(t.id)}
                >
                  {activeTab === t.id && (
                    <motion.span
                      className="tab-pill"
                      layoutId="tab-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  {t.label}
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                className="tab-panel"
                role="tabpanel"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.32, ease: "easeOut" }}
              >
                <h3>{active.title}</h3>
                <p>{active.body}</p>
                <span className="code-line">{active.code}</span>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* ---------- gallery ---------- */}
      <section id="gallery" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <motion.div
            className="section-head"
            variants={staggerParent}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
          >
            <motion.p className="kicker" variants={fadeUp}>
              Shared layout
            </motion.p>
            <motion.h2 variants={fadeUp}>Click a card — it flies open</motion.h2>
            <motion.p variants={fadeUp}>
              The detail view is the <em>same element</em> as the card, linked
              by a <code>layoutId</code>. Motion animates it between the two
              states with its layout engine — no manual FLIP math required.
            </motion.p>
          </motion.div>

          <div className="gallery-grid">
            {gallery.map((item, i) => {
              if (selected?.id === item.id) {
                return <div key={item.id} className={`g-card ${item.cls}`} aria-hidden="true" />;
              }
              return (
                <motion.button
                  key={item.id}
                  className={`g-card ${item.cls}`}
                  layoutId={`gallery-${item.id}`}
                  onClick={() => setSelected(item)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  initial={{ opacity: 0, y: 34 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.55, delay: i * 0.06, ease: "easeOut" }}
                >
                  <span className="g-index">0{i + 1}</span>
                  <h3>{item.title}</h3>
                  <p>{item.sub} — click to expand</p>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------- resources ---------- */}
      <section id="resources" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <motion.div
            className="section-head"
            variants={staggerParent}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
          >
            <motion.p className="kicker" variants={fadeUp}>
              The full catalog
            </motion.p>
            <motion.h2 variants={fadeUp}>Resources behind the build</motion.h2>
            <motion.p variants={fadeUp}>
              The ten inspiration sites and three Framer Motion learning
              resources from the brief — each one annotated in{" "}
              <code>SKILLS.md</code> with what to steal from it.
            </motion.p>
          </motion.div>

          <motion.div
            className="resources-grid"
            variants={staggerParent}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-40px" }}
          >
            {resources.map((r, i) => (
              <motion.a
                key={r.name}
                className="res-card"
                href={r.url}
                target="_blank"
                rel="noreferrer"
                variants={fadeUp}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 320, damping: 24 }}
              >
                <span className="res-num">{String(i + 1).padStart(2, "0")}</span>
                <span className="res-body">
                  <h4>{r.name}</h4>
                  <p>{r.note}</p>
                </span>
                <span className="res-cat">{r.cat}</span>
                <span className="res-arrow">&#8599;</span>
              </motion.a>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ---------- footer ---------- */}
      <footer>
        <div className="wrap">
          <div className="footer-inner">
            <div>
              <a className="logo" href="#top">
                <span className="logo-dot">M</span>
                motioncraft
              </a>
              <p>
                A living companion to <code>SKILLS.md</code> — every pattern
                there, running in the browser. Built with React, TypeScript and
                Motion for React.
              </p>
            </div>
            <nav className="footer-links">
              <a href="#skills">Skills</a>
              <a href="#playground">Playground</a>
              <a href="#gallery">Gallery</a>
              <a href="#resources">Resources</a>
            </nav>
          </div>
          <div className="copyright">
            <span>Motioncraft — learn by touching.</span>
            <span>motion.dev · framer.com/motion</span>
          </div>
        </div>
      </footer>

      {/* ---------- gallery modal ---------- */}
      <AnimatePresence>
        {selected && (
          <motion.div
            className="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
          >
            <motion.div
              className={`modal-card ${selected.cls}`}
              layoutId={`gallery-${selected.id}`}
              onClick={(e) => e.stopPropagation()}
              transition={{ type: "spring", stiffness: 260, damping: 30 }}
            >
              <button
                className="modal-close"
                onClick={() => setSelected(null)}
                aria-label="Close detail view"
              >
                &#10005;
              </button>
              <h3>{selected.title}</h3>
              <p>{selected.body}</p>
              <div className="modal-meta">
                {selected.meta.map((m) => (
                  <span key={m}>{m}</span>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
