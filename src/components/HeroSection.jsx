import { useEffect, useState } from 'react'
import { motion } from 'motion/react'

const EASE = [0.16, 1, 0.3, 1]
const HEADLINE = ['We don’t just post.', 'We build presence', 'people can feel.']
import { InkSplash } from './Hero'
import heroImage from '../assets/hero-full.webp'

export default function HeroSection() {
  // The preloader and the ink cursor from the original hero. The cursor only runs on mouse-style
  // pointers, and both are skipped for visitors who ask for reduced motion.
  const [fine, setFine] = useState(false)
  const [reduce, setReduce] = useState(false)

  useEffect(() => {
    const pointer = window.matchMedia('(pointer: fine)')
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => {
      setFine(pointer.matches)
      setReduce(motion.matches)
    }
    update()
    pointer.addEventListener('change', update)
    motion.addEventListener('change', update)
    return () => {
      pointer.removeEventListener('change', update)
      motion.removeEventListener('change', update)
    }
  }, [])

  // the headline starts animating as soon as the page loads
  const [revealed, setRevealed] = useState(false)
  useEffect(() => {
    setRevealed(true)
  }, [])

  const cursorOn = fine && !reduce

  // the cursor: a cream dot with a ring that trails behind it, shown over the hero only
  const [cursor, setCursor] = useState({ x: 0, y: 0, on: false })

  return (
    <section
      id="top"
      style={{ '--color-vm-accent': '#F8F1E6', '--color-vm-page': '#5A0E25' }}
      onPointerMove={(event) => {
        if (!cursorOn || event.pointerType !== 'mouse') return
        const rect = event.currentTarget.getBoundingClientRect()
        setCursor({ x: event.clientX - rect.left, y: event.clientY - rect.top, on: true })
      }}
      onPointerLeave={() => setCursor((c) => ({ ...c, on: false }))}
      className={`relative isolate min-h-svh overflow-hidden bg-[#341211] text-pearl ${cursorOn ? 'vm-has-cursor' : ''}`}
    >
      {cursorOn && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-[60] transition-opacity duration-300"
          style={{ opacity: cursor.on ? 1 : 0, transform: `translate3d(${cursor.x}px, ${cursor.y}px, 0)` }}
        >
          <div
            className="absolute rounded-full transition-transform duration-300 ease-out"
            style={{
              width: 44,
              height: 44,
              left: -22,
              top: -22,
              border: '1.5px solid rgba(248,241,230,0.7)',
              transform: 'translate3d(var(--ring-x,0px), var(--ring-y,0px), 0)',
            }}
          />
          <div
            className="absolute rounded-full bg-[#F8F1E6]"
            style={{ width: 10, height: 10, left: -5, top: -5 }}
          />
        </div>
      )}
      {!reduce && <InkSplash onOpen={() => {}} />}

      {/* the whole hero is one picture: its headline and copy are part of the image */}
      <motion.img
        src={heroImage}
        initial={{ scale: 1.08, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 5, ease: [0.25, 0.1, 0.25, 1] }}
        alt="We don't just post. We build presence people can feel. A woman in a burgundy suit seated at a wooden desk."
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover object-[center_30%] lg:inset-auto lg:right-0 lg:top-0 lg:h-full lg:w-auto lg:max-w-none lg:object-contain lg:[mask-image:linear-gradient(to_right,transparent,black_30%)]"
      />

      <div className="relative z-10 flex min-h-svh max-w-2xl flex-col justify-center px-6 pb-16 pt-32 lg:px-16">
        <h1 className="font-serif text-4xl font-normal uppercase leading-[1.1] tracking-tight text-[#eed6c7] sm:text-5xl lg:text-6xl">
          {HEADLINE.map((line, index) => (
            // each line sits behind its own mask, so it slides up out of the line below it
            <span key={line} className="block overflow-hidden pb-[0.08em]">
              <motion.span
                className="block"
                initial={revealed ? false : { y: '110%', opacity: 0, filter: 'blur(10px)' }}
                animate={
                  revealed ? { y: '0%', opacity: 1, filter: 'blur(0px)' } : { y: '110%', opacity: 0, filter: 'blur(10px)' }
                }
                transition={{ duration: 2.4, ease: EASE, delay: index * 0.3 }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>
      </div>
    </section>
  )
}
