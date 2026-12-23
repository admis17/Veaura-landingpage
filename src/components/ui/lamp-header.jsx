import { Fragment, useRef } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'

/* A lamp tied to the scroll: it opens as the section scrolls in and closes as it scrolls out.
   The gold bar widens, its light spreads down the maroon ground and the heading rises into it.
   Only transform and opacity animate, so the blurred light layers are never re-laid out. */

const GOLD = '212, 176, 122'
const SPRING = { stiffness: 60, damping: 20, mass: 0.7, restDelta: 0.001 }

// Headline words come into focus one by one, warm gold cooling to cream; the paragraphs follow
const EASE = [0.22, 1, 0.36, 1]
const COPY = { off: {}, on: { transition: { staggerChildren: 0.09 } } }
const WORD = {
  off: { opacity: 0, y: '0.45em', filter: 'blur(10px)', color: '#e8c98f' },
  on: {
    opacity: 1,
    y: '0em',
    filter: 'blur(0px)',
    color: '#f8f1e6',
    transition: { duration: 0.9, ease: EASE, color: { duration: 1.8, delay: 0.3 } },
  },
}
const PARAGRAPH = {
  off: { opacity: 0, y: 24, filter: 'blur(6px)' },
  on: (i) => ({
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 1.1, ease: EASE, delay: 0.7 + i * 0.25 },
  }),
}

export default function LampHeader({ title, paragraphs = [], children }) {
  const ref = useRef(null)
  const still = useReducedMotion()
  // 0 = section just below the screen, 0.5 = filling it, 1 = just gone above it
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const open = useSpring(useTransform(scrollYProgress, [0.14, 0.5, 0.58, 0.9], [0, 1, 1, 0]), SPRING)

  const barScale = useTransform(open, [0, 1], [0.22, 1])
  const poolScale = useTransform(open, [0, 1], [0.3, 1])
  const light = useTransform(open, [0, 1], [0.15, 1])
  const rise = useTransform(open, [0, 1], [90, 0])
  const fade = useTransform(open, [0, 1], [0.15, 1])
  const move = (style) => (still ? undefined : style)

  return (
    <div
      ref={ref}
      className="relative flex min-h-svh flex-col items-center overflow-hidden bg-[#3d0b1e] px-6 pb-12 pt-20"
    >
      <motion.div aria-hidden className="relative h-0.5 w-full" style={move({ opacity: light })}>
        {/* faint spill above the bar */}
        <motion.div
          className="absolute bottom-0 left-1/2 h-24 w-[min(44rem,90vw)] blur-2xl will-change-transform"
          style={{
            x: '-50%',
            scaleX: still ? 1 : poolScale,
            background: `radial-gradient(ellipse 50% 100% at 50% 100%, rgba(${GOLD}, 0.14), transparent 75%)`,
          }}
        />
        {/* wide soft pool, centred on the bar so it has no hard edge */}
        <motion.div
          className="absolute -top-[18rem] left-1/2 h-[36rem] w-[min(70rem,130vw)] will-change-transform"
          style={{
            x: '-50%',
            scaleX: still ? 1 : poolScale,
            background: `radial-gradient(ellipse 50% 50% at 50% 50%, rgba(${GOLD}, 0.16), rgba(${GOLD}, 0.05) 55%, transparent 98%)`,
          }}
        />
        {/* the beam: leaves the bar, curves outward over the text and fades. Clipped at the bar so the
            top edge stays sharp while the sides soften. The bar is 34/70 of its width, hence 26-74. */}
        <motion.div
          className="absolute left-1/2 top-0 h-[42rem] w-[min(70rem,152vw)] overflow-hidden will-change-transform"
          style={{ x: '-50%', scaleX: still ? 1 : barScale }}
        >
          <div className="h-full w-full blur-2xl">
            <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              <defs>
                <radialGradient id="lamp-fall" cx="0.5" cy="0" r="1">
                  <stop offset="0" stopColor="#f0ce8c" stopOpacity="0.5" />
                  <stop offset="0.22" stopColor={`rgb(${GOLD})`} stopOpacity="0.28" />
                  <stop offset="0.55" stopColor={`rgb(${GOLD})`} stopOpacity="0.12" />
                  <stop offset="0.95" stopColor={`rgb(${GOLD})`} stopOpacity="0" />
                </radialGradient>
              </defs>
              <path d="M26 0H74C78 38 92 62 99 100H1C8 62 22 38 26 0Z" fill="url(#lamp-fall)" />
            </svg>
          </div>
        </motion.div>
        {/* the bar */}
        <motion.div
          className="absolute left-1/2 top-0 h-0.5 w-[min(34rem,74vw)] will-change-transform"
          style={{
            x: '-50%',
            scaleX: still ? 1 : barScale,
            background: '#f0d7a8',
            boxShadow: `0 0 14px 1px rgba(${GOLD}, 0.55)`,
          }}
        />
      </motion.div>

      <motion.div
        className="relative z-10 my-auto max-w-4xl pb-10 pt-20 text-center [text-shadow:0_2px_24px_rgba(61,11,30,0.75)]"
        style={move({ y: rise, opacity: fade })}
      >
        <motion.div variants={COPY} initial={still ? 'on' : 'off'} whileInView="on" viewport={{ amount: 0.6 }}>
          <h2 className="text-4xl font-bold leading-[1.08] tracking-tight text-[#f8f1e6] sm:text-5xl">
            {title.split(' ').map((word, i) => (
              <Fragment key={i}>
                <motion.span className="inline-block" variants={WORD}>
                  {word}
                </motion.span>{' '}
              </Fragment>
            ))}
          </h2>
          {paragraphs.map((text, i) => (
            <motion.p
              key={text}
              custom={i}
              variants={PARAGRAPH}
              className="mx-auto mt-5 max-w-3xl text-base leading-relaxed text-[#f8f1e6]/80 sm:text-lg"
            >
              {text}
            </motion.p>
          ))}
        </motion.div>
      </motion.div>

      {children}
    </div>
  )
}
