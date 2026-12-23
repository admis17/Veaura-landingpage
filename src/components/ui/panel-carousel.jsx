import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowLeft, ArrowRight, ChevronRight } from 'lucide-react'

/* One wide panel, the next ones folded into ever thinner slivers. The strip loops in both directions.
   An item with an `image` shows the photo; without one it gets brand-coloured artwork. */

const EASE = [0.22, 1, 0.36, 1]
const PEEK = 3.5 // extra width share for the hovered panel
const WEIGHTS = [60, 11, 5, 2.6, 1.6, 1.1, 0.9] // width share by distance from the open panel
const SKINS = [
  { bg: 'linear-gradient(140deg, #6d1530, #3d0b1e)', ink: '#f8f1e6', art: '#d4b07a' },
  { bg: 'linear-gradient(140deg, #e2c492, #b08a52)', ink: '#3d0b1e', art: '#5a0e25' },
  { bg: 'linear-gradient(140deg, #35101c, #12060a)', ink: '#f8f1e6', art: '#d4b07a' },
]

const mod = (n, m) => ((n % m) + m) % m

function Art({ item, skin, number }) {
  if (item.image) return <img src={item.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
  const Icon = item.icon
  return (
    <div aria-hidden className="absolute inset-0" style={{ background: skin.bg, color: skin.art }}>
      {[36, 56, 78].map((size) => (
        <span
          key={size}
          className="absolute right-[16%] top-1/2 aspect-square -translate-y-1/2 translate-x-1/2 rounded-full border border-current opacity-20"
          style={{ height: `${size * 1.6}%` }}
        />
      ))}
      <Icon strokeWidth={0.8} className="absolute right-[16%] top-1/2 h-[46%] w-auto -translate-y-1/2 translate-x-1/2" />
      <span className="absolute left-6 top-3 text-7xl font-bold leading-none opacity-30 sm:text-8xl">{number}</span>
    </div>
  )
}

export default function PanelCarousel({ items, action }) {
  const [step, setStep] = useState(0)
  const [peek, setPeek] = useState(null) // key of the folded panel under the pointer
  const still = useReducedMotion()
  const count = items.length
  const current = items[mod(step, count)]
  const move = still ? { duration: 0 } : { duration: 0.85, ease: EASE }

  return (
    <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
      <div className="mb-5 flex justify-end gap-2">
        {[
          [-1, ArrowLeft, 'Previous'],
          [1, ArrowRight, 'Next'],
        ].map(([by, Icon, label]) => (
          <button
            key={label}
            type="button"
            aria-label={label}
            onClick={() => setStep((s) => s + by)}
            className="flex h-11 w-11 items-center justify-center rounded-lg bg-maroon text-pearl transition-colors hover:bg-[#3d0b1e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-maroon focus-visible:ring-offset-2 focus-visible:ring-offset-pearl"
          >
            <Icon size={18} aria-hidden />
          </button>
        ))}
      </div>

      <div className="flex h-[min(52svh,30rem)] min-h-[18rem] overflow-hidden">
        {/* one hidden panel each side, so a panel always grows from or shrinks to nothing */}
        {Array.from({ length: WEIGHTS.length + 2 }, (_, i) => step - 1 + i).map((key) => {
          const at = key - step
          const index = mod(key, count)
          const item = items[index]
          const skin = SKINS[index % SKINS.length]
          const base = WEIGHTS[at] ?? 0
          const peeking = key === peek && at > 0 && base > 0
          const weight = peeking ? base + PEEK : base
          return (
            <motion.button
              key={key}
              type="button"
              onClick={() => setStep(key)}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setPeek(key)}
              onPointerLeave={() => setPeek(null)}
              onFocus={(e) => e.currentTarget.matches(':focus-visible') && setPeek(key)}
              onBlur={() => setPeek(null)}
              aria-label={item.name}
              aria-current={at === 0}
              aria-hidden={weight === 0}
              tabIndex={weight === 0 ? -1 : 0}
              initial={false}
              animate={{ flexGrow: weight, marginRight: weight && at < WEIGHTS.length - 1 ? 10 : 0, filter: peeking ? 'brightness(1.18)' : 'brightness(1)' }}
              transition={move}
              className="relative h-full min-w-0 basis-0 cursor-pointer overflow-hidden rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-maroon"
            >
              <Art item={item} skin={skin} number={String(index + 1).padStart(2, '0')} />
              <motion.span
                initial={false}
                animate={{ opacity: at === 0 ? 1 : 0 }}
                transition={move}
                className="absolute bottom-5 left-6 whitespace-nowrap text-sm font-semibold uppercase tracking-[0.16em]"
                style={{ color: skin.ink }}
              >
                {item.name}
              </motion.span>
            </motion.button>
          )
        })}
      </div>

      <div className="mt-7 flex flex-col items-start gap-6 md:flex-row md:justify-between">
        <div className="min-h-[8rem] md:min-h-[5.5rem]" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={current.name}
              initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
              transition={{ duration: still ? 0 : 0.35, ease: EASE }}
              className="max-w-2xl text-lg leading-relaxed text-ink/60"
            >
              <strong className="font-semibold text-ink">{current.title}</strong> {current.text}
            </motion.p>
          </AnimatePresence>
        </div>
        <a
          href={action.href}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-maroon px-5 py-3 text-sm font-semibold text-pearl transition-colors hover:bg-[#3d0b1e]"
        >
          {action.label}
          <ChevronRight size={16} aria-hidden />
        </a>
      </div>
    </div>
  )
}
