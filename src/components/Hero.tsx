import { createContext, Fragment, useCallback, useContext, useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import type { PointerEvent as ReactPointerEvent, SVGProps } from 'react'
import { animate, domAnimation, LazyMotion, m, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import type { MotionStyle, Transition } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import founderPhoto from '../assets/founder.webp'
import '../components/buttons.css'
import './hero.css'
import KineticGrid from './ui/kinetic-grid'

const cn = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(' ')

const EASE = [0.16, 1, 0.3, 1] as const
const SWEEP_EASE = [0.76, 0, 0.24, 1] as const
const FLOOD = { fromRadius: 70, toRadius: 760 }

const NAME = { first: 'CREATING AN AURA', last: 'AROUND BRANDS' }
const SPLASH_NAME = { first: 'VEAURAA', last: 'MEDIA' }

const FOUNDER = {
  name: 'Gudiya Chauhan',
  title: 'Creator. Realtor. Founder.',
  stats: [
    { value: '1M+', label: 'YouTube' },
    { value: '200K', label: 'Instagram' },
    { value: '8 yrs', label: 'Creating' },
  ],
}

const INTRO = {
  roles: ['360° Digital Marketing, Creative & Business Growth Agency.'],
}

const MOTION = {
  delays: { first: 0.1, last: 0.25, founder: 0.4, intro: 0.75 },
  letterStagger: 0.055,
  depth: { founder: 14, first: 6, last: 9 },
  spotlight: { radius: 145, readyAfter: 2.1 },
  cursor: { dot: 10, ring: 44, disc: 72, readLabel: 'Open' },
}

const SPLASH = {
  drawAt: 0.1,
  drawDuration: 0.75,
  floodAt: 0.7,
  floodDuration: 0.65,
  openAt: 1.4,
  openDuration: 0.85,
  fontTimeout: 1.2,
}

const MEDIA = {
  finePointer: '(hover: hover) and (pointer: fine)',
  composition: '(min-width: 1024px) and (min-aspect-ratio: 5/4)',
}

/* ----------------------------- Shared state ----------------------------- */

const IntroContext = createContext(true)
const useIntroStarted = () => useContext(IntroContext)

const useMediaQuery = (query: string) => {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    [query],
  )

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  )
}

const reveal = (reduceMotion: boolean | null, delay: number, duration = 1): Transition => {
  return reduceMotion ? { duration: 0 } : { delay, duration, ease: EASE }
}

/* ------------------------------ Ink filter ------------------------------ */

// Keeps only a 2px band inside each letter's silhouette, built from the shape rather than a stroke
const VmInkOutlineFilter = (props: SVGProps<SVGSVGElement>) => (
  <svg width="0" height="0" aria-hidden focusable="false" className="absolute" {...props}>
    <filter id="vm-ink-outline">
      <feMorphology in="SourceAlpha" operator="erode" radius="2" result="inside" />
      <feComposite in="SourceGraphic" in2="inside" operator="out" />
    </filter>
  </svg>
)

/* ------------------------------ Masked word ------------------------------ */

type MaskedWordProps = { text: string; delay: number; from: 'below' | 'above'; reverse?: boolean }

const measureKerning = (element: HTMLElement, text: string) => {
  const context = document.createElement('canvas').getContext('2d')
  if (!context) return []

  const style = getComputedStyle(element)
  const shown = style.textTransform === 'uppercase' ? text.toUpperCase() : text
  context.font = `${style.fontWeight} 100px ${style.fontFamily}`
  const width = (value: string) => context.measureText(value).width

  return [...shown].map((letter, index) => {
    const next = shown[index + 1]
    return next ? (width(letter + next) - width(letter) - width(next)) / 100 : 0
  })
}

const MaskedWord = ({ text, delay, from, reverse = false }: MaskedWordProps) => {
  const [kerning, setKerning] = useState<number[]>([])
  const wordRef = useRef<HTMLSpanElement>(null)
  const reduceMotion = useReducedMotion()
  const started = useIntroStarted()
  const letters = [...text]
  const offset = from === 'below' ? '105%' : '-105%'

  useEffect(() => {
    let active = true
    document.fonts.ready.then(() => {
      if (active && wordRef.current) setKerning(measureKerning(wordRef.current, text))
    })
    return () => {
      active = false
    }
  }, [text])

  return (
    <span ref={wordRef} aria-hidden className="inline-block whitespace-nowrap">
      {letters.map((letter, index) => {
        const order = reverse ? letters.length - 1 - index : index
        return (
          <span
            key={`${letter}-${index}`}
            className="vm-letter-mask inline-block"
            style={kerning[index] ? { marginRight: `${kerning[index]}em` } : undefined}
          >
            <m.span
              className="inline-block"
              initial={{ transform: `translateY(${offset})` }}
              animate={started ? { transform: 'translateY(0%)' } : undefined}
              transition={reveal(reduceMotion, delay + order * MOTION.letterStagger, 1.05)}
            >
              {letter === ' ' ? '\u00A0' : letter}
            </m.span>
          </span>
        )
      })}
    </span>
  )
}

/* -------------------------------- Cursor -------------------------------- */

type CursorMode = 'dot' | 'link' | 'read'
const TRAIL_SPRING = { stiffness: 420, damping: 34, mass: 0.5 }

const modeFor = (target: EventTarget | null): CursorMode => {
  if (!(target instanceof Element)) return 'dot'
  if (target.closest('.vm-letter-sheet')) return 'read'
  if (target.closest('a, button')) return 'link'
  return 'dot'
}

const InkCursor = () => {
  const [mode, setMode] = useState<CursorMode>('dot')
  const rootRef = useRef<HTMLDivElement>(null)
  const modeRef = useRef<CursorMode>('dot')

  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const visible = useMotionValue(0)
  const trailX = useSpring(x, TRAIL_SPRING)
  const trailY = useSpring(y, TRAIL_SPRING)

  const { dot, ring, disc, readLabel } = MOTION.cursor

  useEffect(() => {
    const hero = rootRef.current?.parentElement
    if (!hero) return

    const handleMove = (event: PointerEvent) => {
      const rect = hero.getBoundingClientRect()
      const next = modeFor(event.target)
      x.set(event.clientX - rect.left)
      y.set(event.clientY - rect.top)
      visible.set(1)
      if (next !== modeRef.current) {
        modeRef.current = next
        setMode(next)
      }
    }

    const handleLeave = () => visible.set(0)

    hero.addEventListener('pointermove', handleMove, { passive: true })
    hero.addEventListener('pointerleave', handleLeave)
    return () => {
      hero.removeEventListener('pointermove', handleMove)
      hero.removeEventListener('pointerleave', handleLeave)
    }
  }, [x, y, visible])

  return (
    <div ref={rootRef} aria-hidden className="pointer-events-none absolute inset-0 z-[60] overflow-hidden">
      <m.div className="absolute top-0 left-0" style={{ x: trailX, y: trailY, opacity: visible }}>
        <m.div
          className="border-vm-accent absolute rounded-full border-[1.5px]"
          style={{ width: ring, height: ring, left: -ring / 2, top: -ring / 2 }}
          initial={{ transform: 'scale(0.2)', opacity: 0 }}
          animate={mode === 'link' ? { transform: 'scale(1)', opacity: 1 } : { transform: 'scale(0.2)', opacity: 0 }}
          transition={{ duration: 0.35, ease: EASE }}
        />
        <m.div
          className="bg-vm-accent text-vm-page absolute grid place-items-center rounded-full text-[11px] font-medium tracking-[0.18em] uppercase"
          style={{ width: disc, height: disc, left: -disc / 2, top: -disc / 2 }}
          initial={{ transform: 'scale(0)', opacity: 0 }}
          animate={mode === 'read' ? { transform: 'scale(1)', opacity: 1 } : { transform: 'scale(0)', opacity: 0 }}
          transition={{ duration: 0.4, ease: EASE }}
        >
          {readLabel}
        </m.div>
      </m.div>

      <m.div className="absolute top-0 left-0" style={{ x, y, opacity: visible }}>
        <m.div
          className="bg-vm-accent ring-vm-page absolute rounded-full ring-2"
          style={{ width: dot, height: dot, left: -dot / 2, top: -dot / 2 }}
          animate={{ transform: mode === 'dot' ? 'scale(1)' : mode === 'link' ? 'scale(0.5)' : 'scale(0)' }}
          transition={{ duration: 0.3, ease: EASE }}
        />
      </m.div>
    </div>
  )
}

/* -------------------------------- Splash -------------------------------- */

type InkSplashProps = { onOpen: () => void }

const InkSplash = ({ onOpen }: InkSplashProps) => {
  const [tracing, setTracing] = useState(false)
  const [done, setDone] = useState(false)
  const openedRef = useRef(false)

  const wipeId = useId()
  const clipId = useId()
  const hole = useMotionValue(0)
  const holeEdge = useTransform(hole, (value) => value - 1)
  const maskImage = useMotionTemplate`radial-gradient(circle ${hole}px at 50% 50%, transparent ${holeEdge}px, #000 ${hole}px)`

  const open = useCallback(() => {
    if (openedRef.current) return
    openedRef.current = true
    onOpen()

    const radius = Math.hypot(window.innerWidth, window.innerHeight) / 2 + 24
    animate(hole, radius, { duration: SPLASH.openDuration, ease: SWEEP_EASE }).then(() => setDone(true))
  }, [hole, onOpen])

  useEffect(() => {
    let active = true
    const timeout = new Promise((resolve) => window.setTimeout(resolve, SPLASH.fontTimeout * 1000))
    Promise.race([document.fonts.ready, timeout]).then(() => {
      if (active) setTracing(true)
    })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!tracing) return
    const timer = window.setTimeout(open, SPLASH.openAt * 1000)
    return () => window.clearTimeout(timer)
  }, [tracing, open])

  useEffect(() => {
    if (done) return
    const root = document.documentElement
    const previous = root.style.overflow
    root.style.overflow = 'hidden'
    window.addEventListener('keydown', open)
    return () => {
      root.style.overflow = previous
      window.removeEventListener('keydown', open)
    }
  }, [done, open])

  if (done) return null

  return (
    <m.div
      aria-hidden
      className="vm-splash fixed top-0 left-0 z-50 flex h-svh w-full flex-col"
      style={{ maskImage, WebkitMaskImage: maskImage, backgroundColor: '#3d0b1e' }}
      onPointerDown={open}
    >
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <svg viewBox="0 23 1200 460" className="vm-splash-name" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontWeight: 600 }}>
          <defs>
            <clipPath id={wipeId}>
              <m.rect
                x={0}
                y={0}
                width={1200}
                height={490}
                style={{ originX: 0 }}
                initial={{ scaleX: 0 }}
                animate={tracing ? { scaleX: 1 } : undefined}
                transition={{ delay: SPLASH.drawAt, duration: SPLASH.drawDuration, ease: EASE }}
              />
            </clipPath>
            <clipPath id={clipId}>
              <m.circle
                cx={0}
                cy={230}
                r={FLOOD.fromRadius}
                initial={{ x: -300, scale: 1 }}
                animate={tracing ? { x: 600, scale: FLOOD.toRadius / FLOOD.fromRadius } : undefined}
                transition={{ delay: SPLASH.floodAt, duration: SPLASH.floodDuration, ease: SWEEP_EASE }}
              />
            </clipPath>
          </defs>

          <g clipPath={`url(#${wipeId})`} filter="url(#vm-ink-outline)" textAnchor="middle">
            <text x={600} y={255} fontSize={215} letterSpacing="0.01em" fill="var(--color-vm-accent)">
              {SPLASH_NAME.first}
            </text>
            <text x={600} y={424} fontSize={200} letterSpacing="0.01em" fill="#f3e8d8">
              {SPLASH_NAME.last}
            </text>
          </g>

          <g clipPath={`url(#${clipId})`} textAnchor="middle">
            <text x={600} y={255} fontSize={215} letterSpacing="0.01em" fill="var(--color-vm-accent)">
              {SPLASH_NAME.first}
            </text>
            <text x={600} y={424} fontSize={200} letterSpacing="0.01em" fill="#f3e8d8">
              {SPLASH_NAME.last}
            </text>
          </g>
        </svg>
      </div>
    </m.div>
  )
}

/* --------------------------------- Intro --------------------------------- */

const WRITTEN = {
  hidden: { opacity: 0, transform: 'translateY(0.45em)', clipPath: 'inset(0% 0% 100% 0%)' },
  shown: { opacity: 1, transform: 'translateY(0em)', clipPath: 'inset(-20% -5% -35% -5%)' },
}

const BrandIntro = () => {
  const reduceMotion = useReducedMotion()
  const started = useIntroStarted()
  const start = MOTION.delays.intro

  return (
    <div className="vm-intro">
      <m.p
        className="vm-promise"
        initial={WRITTEN.hidden}
        animate={started ? WRITTEN.shown : undefined}
        transition={reveal(reduceMotion, start, 0.9)}
      >
        Strategy. Creativity. Growth.
      </m.p>

      <m.p
        className="vm-intro-roles text-vm-ink font-medium uppercase"
        initial={WRITTEN.hidden}
        animate={started ? WRITTEN.shown : undefined}
        transition={reveal(reduceMotion, start, 0.9)}
      >
        {INTRO.roles.map((role, index) => (
          <Fragment key={role}>
            {index > 0 && (
              <span aria-hidden className="text-vm-accent">
                /
              </span>
            )}
            <span>{role}</span>
          </Fragment>
        ))}
      </m.p>


      <m.a
        href="#contact"
        className="vm-cta vm-intro-cta"
        style={{ height: 52, backgroundColor: '#F8F1E6' }}
        initial={WRITTEN.hidden}
        animate={started ? WRITTEN.shown : undefined}
        transition={reveal(reduceMotion, start + 0.35, 1)}
      >
        <span className="vm-cta-label">Start a project</span>
        <span aria-hidden="true" className="vm-cta-mark">
          <ArrowRight className="vm-cta-arrow vm-cta-arrow-out" strokeWidth={2} />
          <ArrowRight className="vm-cta-arrow vm-cta-arrow-in" strokeWidth={2} />
        </span>
      </m.a>

      <m.p
        className="vm-midline text-vm-ink"
        initial={WRITTEN.hidden}
        animate={started ? WRITTEN.shown : undefined}
        transition={reveal(reduceMotion, start + 0.5, 1)}
      >
        Your complete digital growth partner.
      </m.p>

      <div className="vm-founder-details">
        <m.p
          className="vm-founder-name text-vm-ink font-medium"
          initial={WRITTEN.hidden}
          animate={started ? WRITTEN.shown : undefined}
          transition={reveal(reduceMotion, start + 0.6, 1)}
        >
          {FOUNDER.name}
        </m.p>
        <m.p
          className="vm-founder-title text-vm-muted"
          initial={WRITTEN.hidden}
          animate={started ? WRITTEN.shown : undefined}
          transition={reveal(reduceMotion, start + 0.7, 1)}
        >
          {FOUNDER.title}
        </m.p>
        <dl className="vm-founder-stats">
          {FOUNDER.stats.map((stat, index) => (
            <m.div
              key={stat.label}
              initial={WRITTEN.hidden}
              animate={started ? WRITTEN.shown : undefined}
              transition={reveal(reduceMotion, start + 0.85 + index * 0.12, 1)}
            >
              <dt className="vm-founder-value text-vm-ink font-medium">{stat.value}</dt>
              <dd className="vm-founder-label text-vm-muted">{stat.label}</dd>
            </m.div>
          ))}
        </dl>
      </div>

      <m.hr
        className="vm-intro-rule bg-vm-accent origin-left border-0"
        initial={{ transform: 'scaleX(0)' }}
        animate={started ? { transform: 'scaleX(1)' } : undefined}
        transition={reveal(reduceMotion, start + 0.45, 0.9)}
      />

    </div>
  )
}

/* ------------------------------ Founder art ------------------------------ */

const DEPTH_SPRING = { stiffness: 50, damping: 18, mass: 0.9 }
const SPOT_SPRING = { stiffness: 380, damping: 36, mass: 0.6 }

export default function Hero() {
  const [opened, setOpened] = useState(false)
  const [spotReady, setSpotReady] = useState(false)

  const canvasRef = useRef<HTMLDivElement>(null)
  const spotOpenRef = useRef(false)

  const reduceMotion = useReducedMotion()
  const finePointer = useMediaQuery(MEDIA.finePointer)
  const composition = useMediaQuery(MEDIA.composition)
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const depthX = useSpring(pointerX, DEPTH_SPRING)
  const depthY = useSpring(pointerY, DEPTH_SPRING)
  const firstX = useTransform(depthX, (value) => value * -MOTION.depth.first)
  const firstY = useTransform(depthY, (value) => value * -MOTION.depth.first * 0.4)
  const lastX = useTransform(depthX, (value) => value * -MOTION.depth.last)
  const lastY = useTransform(depthY, (value) => value * -MOTION.depth.last * 0.3)
  const founderX = useTransform(depthX, (value) => value * MOTION.depth.founder)

  const spotX = useMotionValue(0)
  const spotY = useMotionValue(0)
  const spotRadius = useMotionValue(0)
  const spotCentreX = useSpring(spotX, SPOT_SPRING)
  const spotCentreY = useSpring(spotY, SPOT_SPRING)
  const spotXVar = useMotionTemplate`${spotCentreX}px`
  const spotYVar = useMotionTemplate`${spotCentreY}px`
  const spotRadiusVar = useMotionTemplate`${spotRadius}px`

  const { delays, spotlight } = MOTION
  const depthActive = finePointer && !reduceMotion
  const spotActive = depthActive && composition && spotReady
  const started = opened || !!reduceMotion
  const cursorActive = finePointer && !reduceMotion

  const spotStyle = { '--vm-spot-x': spotXVar, '--vm-spot-y': spotYVar, '--vm-spot-r': spotRadiusVar } as MotionStyle

  useEffect(() => {
    if (!started) return
    const timer = window.setTimeout(() => setSpotReady(true), spotlight.readyAfter * 1000)
    return () => window.clearTimeout(timer)
  }, [started, spotlight.readyAfter])

  const handleSplashOpen = useCallback(() => setOpened(true), [])

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (!depthActive) return

    pointerX.set((event.clientX / window.innerWidth) * 2 - 1)
    pointerY.set((event.clientY / window.innerHeight) * 2 - 1)

    if (!spotActive || !canvasRef.current) return

    const rect = canvasRef.current.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top

    if (!spotOpenRef.current) {
      spotOpenRef.current = true
      if (spotRadius.get() < 1) {
        spotCentreX.jump(x)
        spotCentreY.jump(y)
      }
      animate(spotRadius, spotlight.radius, { duration: 0.6, ease: EASE })
    }

    spotX.set(x)
    spotY.set(y)
  }

  const handlePointerLeave = () => {
    pointerX.set(0)
    pointerY.set(0)
    spotOpenRef.current = false
    animate(spotRadius, 0, { duration: 0.45, ease: EASE })
  }

  return (
    <LazyMotion features={domAnimation}>
      <section
        id="hero"
        aria-label={`${NAME.first} ${NAME.last}`}
        className={cn('vm-hero bg-vm-page text-vm-ink font-vm-sans relative', cursorActive && 'vm-has-cursor')}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <KineticGrid />
        <VmInkOutlineFilter />
        {cursorActive && <InkCursor />}
        {!reduceMotion && <InkSplash onOpen={handleSplashOpen} />}

        <IntroContext.Provider value={started}>
          <div className="vm-wrap vm-stage">
            <m.div ref={canvasRef} className="vm-canvas" style={spotStyle}>
              <div className="vm-figure">
                <div className="vm-layer vm-layer-name vm-layer-base">
                  <h1 className="vm-name font-vm-display font-black uppercase">
                    <span className="sr-only">{`${NAME.first} ${NAME.last}`}</span>
                    <m.span className="vm-name-first text-vm-accent" style={{ x: firstX, y: firstY }}>
                      <MaskedWord text={NAME.first} delay={delays.first} from="below" />
                    </m.span>
                    <m.span className="vm-name-last text-vm-ink" style={{ x: lastX, y: lastY }}>
                      <MaskedWord text={NAME.last} delay={delays.last} from="above" reverse />
                    </m.span>
                  </h1>
                </div>

                {spotActive && (
                  <div aria-hidden className="vm-layer vm-layer-name vm-layer-ink">
                    <div className="vm-name font-vm-display font-black uppercase">
                      <m.span className="vm-name-first" style={{ x: firstX, y: firstY, color: 'var(--color-vm-accent)', filter: 'url(#vm-ink-outline)' }}>
                        {NAME.first}
                      </m.span>
                      <m.span className="vm-name-last" style={{ x: lastX, y: lastY, color: 'var(--color-vm-ink)', filter: 'url(#vm-ink-outline)' }}>
                        {NAME.last}
                      </m.span>
                    </div>
                  </div>
                )}

                <div className="vm-layer vm-layer-founder vm-layer-base">
                  <m.div
                    className="vm-founder origin-bottom"
                    style={{ x: founderX }}
                    initial={{ clipPath: 'inset(100% 0% 0% 0%)', scale: 1.06 }}
                    animate={started ? { clipPath: 'inset(0% 0% 0% 0%)', scale: 1 } : undefined}
                    transition={reveal(reduceMotion, delays.founder, 1.3)}
                  >
                    <img src={founderPhoto} alt="" aria-hidden className="vm-founder-photo" />
                  </m.div>
                </div>

                {spotActive && (
                  <div aria-hidden className="vm-layer vm-layer-founder vm-layer-ink">
                    <m.div className="vm-founder" style={{ x: founderX }}>
                      <img src={founderPhoto} alt="" aria-hidden className="vm-founder-photo" />
                    </m.div>
                  </div>
                )}
              </div>

              <BrandIntro />
            </m.div>
          </div>
        </IntroContext.Provider>
      </section>
    </LazyMotion>
  )
}
