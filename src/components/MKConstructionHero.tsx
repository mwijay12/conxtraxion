import { useEffect, useRef, type CSSProperties } from 'react'

const NAV_ITEMS = ['ABOUT US', 'SERVICES', 'OUR PROJECTS', 'BLOG', 'CONTACTS', 'VACANCIES']
const TITLE_LINE = 'MK CONSTRUCTION'

const SECTOR_IMAGE =
  'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/a9f1e939-234a-4481-9706-3b0675e7aed2.webp'
const RING_IMAGE =
  'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/f14add82-809a-41e1-a456-f47b8e57984b.webp'

/**
 * MK CONSTRUCTION — one-screen industrial graffiti hero.
 * Scoped: every font, reset and animation lives under .mk-hero.
 * Vanilla CSS + JS only (no libraries), per the section brief.
 */
export default function MKConstructionHero() {
  const heroRef = useRef<HTMLElement>(null)
  const magnetRef = useRef<HTMLDivElement>(null)
  const posRef = useRef<HTMLDivElement>(null)

  // Entrance choreography: add .is-in on the next frames so CSS animations run.
  useEffect(() => {
    const hero = heroRef.current
    if (!hero) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      hero.classList.add('is-in', 'no-motion')
      return
    }
    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => hero.classList.add('is-in'))
    })
    return () => cancelAnimationFrame(raf)
  }, [])

  // Magnet ring: swings from the chain pivot, eased with a long Web Animations clock.
  useEffect(() => {
    const magnet = magnetRef.current
    const pos = posRef.current
    if (!magnet || !pos) return

    const finePointer = window.matchMedia('(pointer: fine)').matches
    const canHover = window.matchMedia('(hover: hover)').matches
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!finePointer || !canHover || reduce) return

    // Long-running Web Animation as the monotonic clock (not wall-clock time).
    const clock = document.body.animate([{ opacity: 1 }, { opacity: 1 }], {
      duration: 2147483646,
      fill: 'both',
    })
    const now = () =>
      typeof clock.currentTime === 'number' ? clock.currentTime : performance.now()

    let px = 0
    let py = 0
    let pointerInside = false
    let x = 0
    let y = 0
    let rot = 0
    let prev = now()
    let rafId = 0

    const onPointerMove = (event: PointerEvent) => {
      px = event.clientX
      py = event.clientY
      pointerInside = true
    }
    const onPointerOut = (event: PointerEvent) => {
      if (!event.relatedTarget) pointerInside = false
    }
    const onBlur = () => {
      pointerInside = false
    }

    const tick = () => {
      rafId = requestAnimationFrame(tick)
      const t = now()
      const dt = Math.min(Math.max(t - prev, 0), 100)
      prev = t

      const rect = pos.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height * 0.66
      const ringWidth = rect.width || 1

      let targetX = 0
      let targetRot = 0
      if (pointerInside) {
        const dx = px - cx
        const dy = py - cy
        const dist = Math.hypot(dx, dy)
        const falloff = Math.max(0, 1 - dist / ringWidth)
        const smooth = falloff * falloff * (3 - 2 * falloff)
        const maxPull = 34
        targetX = dist > 0 ? (dx / dist) * maxPull * smooth : 0
        targetRot = (targetX / maxPull) * 3.5
        void dy
      }
      const targetY = targetX * 0.45

      const ease = 1 - Math.exp(-dt / 140)
      x += (targetX - x) * ease
      y += (targetY - y) * ease
      rot += (targetRot - rot) * ease

      magnet.style.transform = `translate3d(${x.toFixed(3)}px, ${y.toFixed(3)}px, 0) rotate(${rot.toFixed(4)}deg)`
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerout', onPointerOut, { passive: true })
    window.addEventListener('blur', onBlur)
    rafId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafId)
      clock.cancel()
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerout', onPointerOut)
      window.removeEventListener('blur', onBlur)
    }
  }, [])

  return (
    <section className="mk-hero" ref={heroRef} aria-label="MK Construction — hero">
      {/* Scoped font imports — only this section uses these families */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Anton&family=Big+Shoulders+Display:wght@900&family=Permanent+Marker&family=Roboto+Condensed:wght@400;600&display=swap"
      />

      <div className="mk-stage">
        {/* ===== Title row: nav pinned to the top edge ===== */}
        <header className="mk-top">
          <nav className="mk-nav" aria-label="Primary">
            {NAV_ITEMS.map((item, index) => (
              <span className="mk-nav-cell" key={item}>
                {index > 0 && <span className="mk-nav-rule" aria-hidden="true" />}
                <a className="mk-nav-link" href={`#${item.toLowerCase().replace(/\s+/g, '-')}`}>
                  {item}
                </a>
              </span>
            ))}
          </nav>

          <h1 className="mk-title" aria-label="MK CONSTRUCTION">
            {/* Desktop: single stretched row of pinned glyphs */}
            <span className="mk-title-row" aria-hidden="true">
              {TITLE_LINE.split('').map((glyph, i) =>
                glyph === ' ' ? (
                  <span className="mk-space" key={`s-${i}`} />
                ) : (
                  <span className="mk-glyph" key={i} style={{ '--i': i } as CSSProperties}>
                    <span className="mk-glyph-inner">{glyph}</span>
                  </span>
                ),
              )}
            </span>
            {/* Phone: stacked two lines */}
            <span className="mk-title-stack" aria-hidden="true">
              <span className="mk-stack-line mk-stack-mk">MK</span>
              <span className="mk-stack-line mk-stack-rest">CONSTRUCTION</span>
            </span>
          </h1>
        </header>

        {/* ===== Hanging ring + tagline group ===== */}
        <div className="mk-bottom">
          <div className="mk-ring-abs">
            <div className="mk-ring-pos" ref={posRef}>
              <div className="mk-ring-magnet" ref={magnetRef}>
                <img
                  className="mk-ring-img"
                  src={RING_IMAGE}
                  alt="Rusted steel ring hanging from four chains, construction workers standing on the rim, orange graffiti on its band"
                  draggable={false}
                />
                {/* Graffiti sprayed along the front band, following a quadratic arc */}
                <svg
                  className="mk-graffiti"
                  viewBox="0 0 886 240"
                  role="img"
                  aria-label="WE BUILD YOUR DREAM"
                >
                  <defs>
                    <linearGradient id="mk-graffiti-grad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0" stopColor="#C2410C" />
                      <stop offset="0.45" stopColor="#F97316" />
                      <stop offset="1" stopColor="#FB923C" />
                    </linearGradient>
                    <filter id="mk-graffiti-paint" x="-10%" y="-30%" width="120%" height="160%">
                      <feTurbulence
                        type="fractalNoise"
                        baseFrequency="0.9"
                        numOctaves="2"
                        result="noise"
                        seed="7"
                      />
                      <feDisplacementMap
                        in="SourceGraphic"
                        in2="noise"
                        scale="2.4"
                        xChannelSelector="R"
                        yChannelSelector="G"
                        result="rough"
                      />
                      <feDropShadow dx="0" dy="0" stdDeviation="9" floodColor="#F97316" floodOpacity="0.85" result="glow" />
                      <feMerge>
                        <feMergeNode in="glow" />
                        <feMergeNode in="rough" />
                      </feMerge>
                    </filter>
                    <clipPath id="mk-graffiti-clip">
                      <rect className="mk-graffiti-clip-rect" x="0" y="0" width="886" height="240" />
                    </clipPath>
                  </defs>
                  <path id="mk-arc" d="M 66 96 Q 443 208 820 96" fill="none" />
                  <g
                    className="mk-graffiti-draw"
                    clipPath="url(#mk-graffiti-clip)"
                    filter="url(#mk-graffiti-paint)"
                  >
                    <text className="mk-graffiti-text" fill="url(#mk-graffiti-grad)">
                      <textPath href="#mk-arc" startOffset="50%" textAnchor="middle">
                        WE BUILD YOUR DREAM
                      </textPath>
                    </text>
                  </g>
                </svg>
              </div>
            </div>
          </div>

          <p className="mk-tagline">
            <span className="mk-tag-line">
              <span className="mk-tag-inner" style={{ '--i': 0 } as CSSProperties}>
                CONSTRUCTION STUDIO FOR
              </span>
            </span>
            <span className="mk-tag-line">
              <span className="mk-tag-inner" style={{ '--i': 1 } as CSSProperties}>
                CREATIVES
              </span>
            </span>
          </p>
        </div>
      </div>

      <style>{`
.mk-hero, .mk-hero *, .mk-hero *::before, .mk-hero *::after { box-sizing: border-box; margin: 0; padding: 0; }

.mk-hero {
  --u: min(calc(100vw / 1672), calc(100svh / 941));
  position: relative;
  width: 100%;
  height: 100svh;
  min-height: 560px;
  overflow: hidden;
  background-color: #1e0a00;
  background-image:
    linear-gradient(180deg, rgba(30,10,0,0.42) 0%, rgba(30,10,0,0) 18%, rgba(30,10,0,0) 62%, rgba(30,10,0,0.55) 100%),
    url('${SECTOR_IMAGE}');
  background-size: cover, cover;
  background-position: center, center 30%;
  background-repeat: no-repeat, no-repeat;
  color: #ffffff;
  isolation: isolate;
  font-family: 'Roboto Condensed', 'Arial Narrow', sans-serif;
  -webkit-font-smoothing: antialiased;
}

.mk-stage {
  position: relative;
  width: calc(var(--u) * 1672);
  height: calc(var(--u) * 941);
  margin: 0 auto;
}

/* ============ Title row (pinned top) ============ */
.mk-top {
  position: absolute;
  top: 0; left: 0; right: 0;
  z-index: 3;
}
.mk-nav {
  display: flex;
  align-items: center;
  padding: calc(var(--u) * 34) calc(var(--u) * 30) 0;
  opacity: 0;
}
.mk-hero.is-in .mk-nav {
  animation: mkNavIn 0.9s ease-out 0.05s both;
}
@keyframes mkNavIn { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: none; } }

.mk-nav-cell {
  display: flex;
  align-items: center;
  min-width: 0;
}
.mk-nav-cell:first-child { flex: 0 0 auto; }
.mk-nav-cell:not(:first-child) { flex: 1 1 0; }
.mk-nav-rule {
  flex: 1 1 auto;
  height: max(1.4px, calc(var(--u) * 1.4));
  background: rgba(255,255,255,0.85);
  margin: 0 calc(var(--u) * 14);
  min-width: calc(var(--u) * 10);
}
.mk-nav-link {
  color: #ffffff;
  text-decoration: none;
  font-family: 'Roboto Condensed', 'Arial Narrow', sans-serif;
  font-weight: 600;
  font-size: calc(var(--u) * 13.5);
  letter-spacing: 0.14em;
  white-space: nowrap;
  transition: opacity 0.25s ease;
}
.mk-nav-link:hover, .mk-nav-link:focus-visible { opacity: 0.7; }
.mk-nav-link:focus-visible { outline: 2px solid #FB923C; outline-offset: 3px; }

.mk-title { line-height: 1; }
.mk-title-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  width: 92%;
  margin: calc(var(--u) * 6) auto 0;
  font-family: 'Anton', 'Arial Black', sans-serif;
  font-size: calc(var(--u) * 232);
  letter-spacing: 0.005em;
  color: #ffffff;
  white-space: nowrap;
  transform: scaleX(1.09);
  transform-origin: 50% 0;
  user-select: none;
}
.mk-space { width: 0.34em; flex: 0 0 auto; }
.mk-glyph {
  display: inline-block;
  overflow: hidden;
  padding-bottom: 0.14em;
  margin-bottom: -0.14em;
}
.mk-glyph-inner {
  display: inline-block;
  transform: translateY(112%);
}
.mk-hero.is-in .mk-glyph-inner {
  animation: mkWipeUp 0.72s cubic-bezier(0.22, 1, 0.36, 1) both;
  animation-delay: calc(0.28s + var(--i) * 0.05s);
}
@keyframes mkWipeUp { from { transform: translateY(112%); } to { transform: translateY(0); } }

.mk-title-stack { display: none; }

/* ============ Bottom group (grows, centred) ============ */
.mk-bottom {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-bottom: calc(var(--u) * 30);
}
.mk-ring-abs {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.mk-ring-pos {
  position: absolute;
  top: calc(var(--u) * 138);
  left: 50%;
  width: calc(var(--u) * 886);
  margin-left: calc(var(--u) * -443);
}
.mk-ring-magnet {
  position: relative;
  transform-origin: 50% 33%;
  will-change: transform;
  opacity: 0;
}
.mk-hero.is-in .mk-ring-magnet {
  animation: mkRingIn 1.1s ease-out 0.55s both;
}
@keyframes mkRingIn { from { opacity: 0; } to { opacity: 1; } }

.mk-ring-img {
  display: block;
  width: 100%;
  height: auto;
  user-select: none;
}

/* Graffiti arc following the front band of the ring */
.mk-graffiti {
  position: absolute;
  left: 0;
  bottom: 13%;
  width: 100%;
  height: auto;
  overflow: visible;
}
.mk-graffiti-text {
  font-family: 'Permanent Marker', cursive;
  font-size: 54px;
  letter-spacing: 3px;
}
.mk-graffiti-draw {
  clip-path: inset(-30% 100% -30% 0);
}
.mk-hero.is-in .mk-graffiti-draw {
  animation: mkGraffitiIn 1.25s cubic-bezier(0.4, 0, 0.2, 1) 1.05s both;
}
@keyframes mkGraffitiIn { from { clip-path: inset(-30% 100% -30% 0); } to { clip-path: inset(-30% 0 -30% 0); } }

.mk-tagline {
  position: relative;
  z-index: 2;
  text-align: center;
  font-family: 'Big Shoulders Display', 'Anton', sans-serif;
  font-weight: 900;
  text-transform: uppercase;
  font-size: calc(var(--u) * 92);
  line-height: 0.94;
  letter-spacing: 0.01em;
  color: #ffffff;
  text-shadow: 0 4px 26px rgba(30,10,0,0.6);
  user-select: none;
}
.mk-tag-line { display: block; overflow: hidden; padding: 0.06em 0.1em; margin: -0.06em 0; }
.mk-tag-inner {
  display: inline-block;
  transform: translateY(118%);
}
.mk-hero.is-in .mk-tag-inner {
  animation: mkWipeUp 0.78s cubic-bezier(0.22, 1, 0.36, 1) both;
  animation-delay: calc(1.15s + var(--i) * 0.16s);
}

/* ============ Portrait phones ============ */
@media (max-width: 760px) {
  .mk-hero { min-height: 100svh; }
  .mk-stage {
    width: 100%;
    height: 100svh;
    display: flex;
    flex-direction: column;
    padding: 10px 12px 18px;
  }
  .mk-top { position: static; }
  .mk-nav {
    flex-wrap: wrap;
    row-gap: 6px;
    column-gap: 0;
    padding: 8px 2px 0;
    justify-content: space-between;
  }
  .mk-nav-cell { flex: 0 0 auto !important; }
  .mk-nav-rule { display: none; }
  .mk-nav-link { font-size: 10px; letter-spacing: 0.1em; }
  .mk-title { margin-top: 10px; }
  .mk-title-row { display: none; }
  .mk-title-stack {
    display: flex;
    flex-direction: column;
    align-items: center;
    line-height: 0.92;
    font-family: 'Anton', 'Arial Black', sans-serif;
    color: #fff;
    text-align: center;
  }
  .mk-stack-mk {
    font-size: 21vw;
    letter-spacing: 0.04em;
  }
  .mk-stack-rest {
    font-size: 16.4vw;
    letter-spacing: 0.005em;
    white-space: nowrap;
  }
  .mk-bottom {
    position: relative;
    inset: auto;
    flex: 1 1 auto;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
    padding-bottom: 0;
  }
  .mk-ring-abs { position: relative; inset: auto; flex: 0 0 auto; }
  .mk-ring-pos {
    position: relative;
    top: auto; left: auto;
    width: min(74vw, 44svh);
    margin: 0 auto;
  }
  .mk-graffiti-text { font-size: 68px; }
  .mk-tagline {
    font-size: 11.4vw;
    margin-top: 10px;
    text-shadow: 0 3px 18px rgba(30,10,0,0.65);
  }
}

/* ============ Reduced motion ============ */
@media (prefers-reduced-motion: reduce) {
  .mk-hero *, .mk-hero *::before, .mk-hero *::after {
    animation: none !important;
    transition: none !important;
  }
  .mk-nav { opacity: 1; }
  .mk-glyph-inner, .mk-tag-inner { transform: none; }
  .mk-ring-magnet { opacity: 1; }
  .mk-graffiti-draw { clip-path: none; }
}
      `}</style>
    </section>
  )
}
