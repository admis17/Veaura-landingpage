import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import { LiveOrb } from './ui/live-orb'

const SERVICES = [
  {
    title: 'Social media management',
    text: 'Instagram, Facebook, LinkedIn and YouTube: calendar, posting, stories, community and brand voice.',
    color: '#5A0030',
    eyeColor: '#FAFAFA',
    platforms: ['Instagram', 'Facebook', 'LinkedIn', 'YouTube'],
    includes: [
      '2 shoot days per month',
      '8 edited reels',
      'Weekly reporting',
      'YouTube management',
      'LinkedIn and newsletter',
    ],
  },
  {
    title: 'Content & reels',
    text: 'Scroll-stopping reels, walkthroughs, photography and design that make a brand feel premium.',
    color: '#E1306C',
    eyeColor: '#FAFAFA',
    includes: [
      'Content day: 6-hour shoot, 2 reels, 10 statics',
      'Premium content day: 8-hour shoot, 4 reels, brand video',
      'Production and PR',
    ],
  },
  {
    title: 'Paid ads & lead generation',
    text: 'Meta and Google campaigns with full tracking, retargeting and every rupee traced to an outcome.',
    color: '#1877F2',
    eyeColor: '#FAFAFA',
    platforms: ['Meta Ads', 'Google Ads'],
    includes: ['Ad campaign setup', 'Ad management, with spend billed separately', 'Retargeting funnels and full tracking'],
  },
  {
    title: 'Brand identity & strategy',
    text: 'Logo, visual language, tone of voice, positioning and a messaging framework to stay consistent.',
    color: '#000000',
    eyeColor: '#FAFAFA',
    includes: [
      'Brand foundation: logo, palette and voice',
      'Full brand identity and website',
      'A custom 90-day plan with measurable KPIs',
    ],
  },
  {
    title: 'Influencer marketing',
    text: 'Creator partnerships from nano to macro, managed from brief to delivery and measured.',
    color: '#FFFC00',
    eyeColor: '#0C0C10',
    includes: ['Influencer campaign management', 'Influencer outreach', 'Managed from brief to delivery'],
  },
]

const EASE = [0.16, 1, 0.3, 1]
const PARTICLES = 70

const Eyebrow = ({ children, dark = false }) => (
  <p
    className={`flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] ${
      dark ? 'text-pearl/75' : 'text-maroon'
    }`}
  >
    <span aria-hidden className={`h-px w-8 ${dark ? 'bg-pearl' : 'bg-maroon'}`} />
    {children}
  </p>
)

const makeParticles = (color) =>
  Array.from({ length: PARTICLES }, () => ({
    dx: (Math.random() * 2 - 1) * window.innerWidth * 0.7,
    dy: (Math.random() * 2 - 1) * window.innerHeight * 0.7,
    size: 6 + Math.random() * 16,
    delay: Math.random() * 0.15,
    color: Math.random() < 0.25 ? '#F4EFE7' : color,
  }))

export default function Services() {
  // burst: where the click happened, which service, the particles, and whether the panel is open
  const [burst, setBurst] = useState(null)
  const [orbSize, setOrbSize] = useState(150)
  const active = burst ? SERVICES[burst.index] : null

  useEffect(() => {
    const fit = () => setOrbSize(Math.round(Math.min(150, Math.max(96, window.innerHeight * 0.155))))
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])

  useEffect(() => {
    if (!burst || burst.open) return
    const timer = window.setTimeout(() => setBurst((current) => current && { ...current, open: true }), 1000)
    return () => window.clearTimeout(timer)
  }, [burst])

  useEffect(() => {
    if (!burst) return
    const onKey = (event) => {
      if (event.key === 'Escape') setBurst(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [burst])

  const openService = (index, event) => {
    const rect = event.currentTarget.getBoundingClientRect()
    setBurst({
      index,
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      particles: makeParticles(SERVICES[index].color),
      open: false,
    })
  }

  const close = () => setBurst(null)

  return (
    <>
      <section
        id="services"
        className="relative isolate flex min-h-svh scroll-mt-28 items-center overflow-hidden border-t border-ink/10"
      >
        <div aria-hidden className="pointer-events-none absolute -right-40 top-10 -z-10 h-[32rem] w-[32rem] rounded-full bg-maroon/10 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -left-32 bottom-0 -z-10 h-[28rem] w-[28rem] rounded-full bg-maroon/5 blur-3xl" />
        <div className="mx-auto w-full max-w-7xl px-6 py-16 lg:px-10 lg:py-12">
          <Eyebrow>What we do</Eyebrow>
          <motion.h2
            className="mt-6 text-4xl font-medium leading-[1.02] tracking-tight text-ink sm:text-5xl lg:text-6xl"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            Five services. One strategy.
          </motion.h2>

          <ol className="mt-12 flex flex-wrap justify-center gap-y-10">
            {SERVICES.map((service, index) => (
              <motion.li
                key={service.title}
                className="group flex w-1/2 flex-col items-center px-4 text-center sm:w-1/3"
                initial={{ opacity: 0, y: 32, scale: 0.9 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.8, ease: EASE, delay: index * 0.12 }}
              >
                <div className="relative isolate">
                  <span
                    aria-hidden
                    className="absolute inset-[-25%] -z-10 rounded-full opacity-40 blur-3xl transition-opacity duration-500 group-hover:opacity-75"
                    style={{ backgroundColor: service.color }}
                  />
                  <span aria-hidden className="absolute inset-[-8%] rounded-full border border-ink/10" />
                  <button
                    type="button"
                    onClick={(event) => openService(index, event)}
                    aria-label={`Open ${service.title}`}
                    className="relative rounded-full transition-transform duration-500 ease-out hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-maroon focus-visible:ring-offset-4 focus-visible:ring-offset-pearl"
                  >
                    <LiveOrb variant="custom" color={service.color} eyeColor={service.eyeColor} size={orbSize} />
                  </button>
                </div>
                <p className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-maroon">
                  {String(index + 1).padStart(2, '0')}
                </p>
                <h3 className="mt-3 text-xl font-medium leading-snug tracking-tight">{service.title}</h3>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      <AnimatePresence>
        {burst && (
          <motion.div
            key="service-burst"
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-title"
            className="fixed inset-0 z-[70]"
            exit={{ opacity: 1 }}
          >
            <motion.div
              aria-hidden
              className="absolute inset-0"
              style={{ backgroundColor: active.color }}
              initial={{ clipPath: `circle(0px at ${burst.x}px ${burst.y}px)` }}
              animate={{ clipPath: `circle(150vmax at ${burst.x}px ${burst.y}px)` }}
              exit={{ clipPath: `circle(0px at ${burst.x}px ${burst.y}px)` }}
              transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1], delay: 0.2 }}
            />

            <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
              {burst.particles.map((particle, index) => (
                <motion.span
                  key={index}
                  className="absolute rounded-full"
                  style={{
                    left: burst.x,
                    top: burst.y,
                    width: particle.size,
                    height: particle.size,
                    marginLeft: -particle.size / 2,
                    marginTop: -particle.size / 2,
                    backgroundColor: particle.color,
                  }}
                  initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                  animate={{ x: particle.dx, y: particle.dy, scale: [0, 1.3, 1], opacity: [1, 1, 0] }}
                  transition={{ duration: 0.9, ease: EASE, delay: particle.delay }}
                />
              ))}
            </div>

            {burst.open && (
              <motion.div
                className="absolute inset-0 flex items-center justify-center p-6"
                onClick={close}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
              >
                <motion.div
                  className="relative max-h-[88svh] w-full max-w-lg overflow-y-auto rounded-[2rem] border border-pearl/25 bg-gradient-to-br from-ink/80 via-ink/65 to-ink/85 p-8 text-pearl shadow-[inset_0_1px_0_rgba(244,239,231,0.25)] backdrop-blur-3xl sm:p-10"
                  initial={{ y: 24, scale: 0.96 }}
                  animate={{ y: 0, scale: 1 }}
                  transition={{ duration: 0.6, ease: EASE }}
                  onClick={(event) => event.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={close}
                    aria-label="Close"
                    className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-pearl/10 text-pearl/80 transition-colors hover:bg-pearl/20 hover:text-pearl"
                  >
                    <X size={16} aria-hidden />
                  </button>

                  <LiveOrb variant="custom" color={active.color} eyeColor={active.eyeColor} size={96} />
                  <h3 id="service-title" className="mt-8 text-3xl font-medium tracking-tight">
                    {active.title}
                  </h3>
                  <p className="mt-4 text-base leading-relaxed text-pearl/75">{active.text}</p>

                  {active.platforms && (
                    <div className="mt-8">
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-pearl/50">Platforms</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {active.platforms.map((platform) => (
                          <span key={platform} className="rounded-full border border-pearl/20 px-3 py-1 text-xs">
                            {platform}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-8 border-t border-pearl/15 pt-6">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-pearl/50">Included</p>
                    <ul className="mt-4 space-y-3 text-sm text-pearl/85">
                      {active.includes.map((item) => (
                        <li key={item} className="flex gap-3">
                          <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-pearl/70" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

    </>
  )
}
