import { useRef, useState } from 'react'
import { motion, useMotionValueEvent, useScroll } from 'motion/react'
import TiltCascadeCarousel from './ui/tilt-cascade-carousel'

const SERVICES = [
  'Real Estate Branding & Strategy',
  'Photography, Videography & Creative Production',
  'Social Media Management & Content Marketing',
  'Performance Marketing & Lead Generation',
  'Website, Landing Pages & Digital Solutions',
  'CRM, WhatsApp Automation & Sales Enablement',
  'Influencer Marketing, PR & Reputation Management',
  'Business Growth & Marketing Consulting',
]

const ITEMS = SERVICES.map((title) => ({ title }))

const EASE = [0.16, 1, 0.3, 1]

const Eyebrow = ({ children }) => (
  <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-maroon">
    <span aria-hidden className="h-px w-8 bg-maroon" />
    {children}
  </p>
)

export default function Services() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const [index, setIndex] = useState(0)

  // Scrolling through the section steps the cards: the first card at the top, the last at the bottom.
  useMotionValueEvent(scrollYProgress, 'change', (value) => {
    setIndex(Math.min(ITEMS.length - 1, Math.floor(value * ITEMS.length)))
  })

  return (
    <section id="services" ref={ref} className="relative h-[300svh] scroll-mt-28 border-t border-ink/10">
      <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden">
        <div className="mx-auto w-full max-w-7xl px-6 pt-10 lg:px-10">
          <Eyebrow>What we do</Eyebrow>
          <motion.h2
            className="mt-6 text-4xl font-medium leading-[1.02] tracking-tight text-ink sm:text-5xl lg:text-6xl"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            Eight services. One strategy.
          </motion.h2>
        </div>

        <div className="mt-6 w-full">
          <TiltCascadeCarousel
            items={ITEMS}
            index={index}
            controls={false}
            height="min(60svh, 40rem)"
            background="#F8F1E6"
            color="#5A0E25"
            fontFamily="'Argue', Georgia, serif"
            ariaLabel="Our services"
          />
        </div>
      </div>
    </section>
  )
}
