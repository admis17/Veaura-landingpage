import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion } from 'motion/react'

gsap.registerPlugin(ScrollTrigger)

const EASE = [0.16, 1, 0.3, 1]

const PHASES = {
  timeline: {
    label: 'The path to a visit',
    headline: 'Real estate is a trust business. We market it that way.',
    body: 'Clicks do not sell homes. Buyers need to trust the builder, the location and the story first. We build the full path from first impression to site visit.',
  },
  domains: {
    label: 'Other domains we serve',
    headline: 'Built for brands that want to be chosen.',
    body: 'Healthcare, hospitality, lifestyle and personal brands too. Your industry? We adapt.',
  },
}

const TRUST_STEPS = [
  { title: 'Build trust', text: 'Walkthroughs, construction updates, builder credibility.' },
  { title: 'Capture leads', text: 'Meta and Google lead-gen aimed at high-intent buyers.' },
  { title: 'Bring them back', text: 'Retargeting and follow-ups until they visit.' },
  { title: 'Track', text: 'Cost per lead, site visits and return on spend, reported weekly.' },
  { title: 'Attract', text: 'Launch reels and brand content that stop the scroll.' },
]

const OTHER_DOMAINS = [
  {
    name: 'Healthcare',
    who: 'Doctors and clinics',
    focus: 'Authority-building content and patient enquiries for dermatologists, dentists and surgeons.',
  },
  {
    name: 'Hospitality',
    who: 'Restaurants and cafes',
    focus: 'Appetite and footfall through content that makes people hungry just scrolling.',
    stat: ['+68%', 'Weekend footfall'],
  },
  {
    name: 'Lifestyle',
    who: 'Fashion and jewellery',
    focus: 'Visual storytelling, creator partnerships and premium brand positioning.',
  },
  {
    name: 'Personal brands',
    who: 'Coaches and consultants',
    focus: 'Full personal-branding systems that turn followers into clients.',
  },
]

const Rings = () => (
  <div aria-hidden className="pointer-events-none absolute -right-24 top-16 h-[34rem] w-[34rem]">
    <div className="absolute inset-[18%] rounded-full bg-maroon/40 blur-3xl" />
    {[0, 1, 2, 3].map((ring) => (
      <motion.span
        key={ring}
        className="absolute inset-0 rounded-full border border-pearl/20"
        initial={{ scale: 0.25, opacity: 0 }}
        animate={{ scale: [0.25, 1], opacity: [0.7, 0] }}
        transition={{ duration: 7, repeat: Infinity, delay: ring * 1.75, ease: 'easeOut' }}
      />
    ))}
  </div>
)

const GlowWords = ({ text }) => (
  <>
    {text.split(' ').map((word, index) => (
      <motion.span
        key={`${word}-${index}`}
        className="mr-[0.25em] inline-block"
        initial={{ opacity: 0, y: 36, filter: 'blur(10px)', textShadow: '0 0 0px rgba(244,239,231,0)' }}
        animate={{
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          textShadow: [
            '0 0 0px rgba(244,239,231,0)',
            '0 0 36px rgba(244,239,231,0.8)',
            '0 0 0px rgba(244,239,231,0)',
          ],
        }}
        transition={{ duration: 1.2, ease: EASE, delay: index * 0.07 }}
      >
        {word}
      </motion.span>
    ))}
  </>
)

export default function RealEstate() {
  const wrapRef = useRef(null)
  const domainsRef = useRef(null)
  const fillRef = useRef(null)
  const headRef = useRef(null)
  const counterRef = useRef(null)
  const stepsRef = useRef(null)
  const [phase, setPhase] = useState('timeline')

  useLayoutEffect(() => {
    const mm = gsap.matchMedia()

    mm.add('(min-width: 1024px)', () => {
      const domains = domainsRef.current
      const fill = fillRef.current
      const head = headRef.current
      const counter = counterRef.current
      const nodes = stepsRef.current.querySelectorAll('[data-node]')
      const items = stepsRef.current.querySelectorAll('[data-step]')

      const render = (p) => {
        fill.style.transform = `scaleX(${p})`
        head.style.left = `${p * 100}%`
        counter.textContent = `${String(Math.round(p * 100)).padStart(2, '0')}%`
        const active = Math.min(TRUST_STEPS.length - 1, Math.floor(p * TRUST_STEPS.length))
        nodes.forEach((node, index) => {
          node.dataset.lit = String(index <= active)
        })
        items.forEach((item, index) => {
          item.dataset.active = String(index === active)
        })
      }

      render(0)
      gsap.set(domains, { opacity: 0, y: 64 })

      const trigger = ScrollTrigger.create({
        trigger: wrapRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.5,
        onUpdate: (self) => {
          const p = self.progress
          render(Math.min(1, p / 0.6))
          const d = Math.min(1, Math.max(0, (p - 0.65) / 0.2))
          domains.style.opacity = String(d)
          domains.style.transform = `translateY(${(1 - d) * 64}px)`
          setPhase(p >= 0.65 ? 'domains' : 'timeline')
        },
      })

      return () => trigger.kill()
    })

    return () => mm.revert()
  }, [])

  const copy = PHASES[phase]

  return (
    <section id="real-estate" className="relative isolate scroll-mt-28 bg-ink text-pearl">
      <div ref={wrapRef} className="lg:h-[220svh]">
        <div className="relative overflow-hidden lg:sticky lg:top-0 lg:flex lg:min-h-svh lg:flex-col lg:justify-center">
          <Rings />

          <div className="relative mx-auto w-full max-w-7xl px-6 py-16 lg:px-10 lg:py-8">
            <h3
              key={`headline-${phase}`}
              className="max-w-3xl text-3xl font-medium leading-[1.05] tracking-tight sm:text-4xl"
            >
              <GlowWords text={copy.headline} />
            </h3>

            <motion.p
              key={`body-${phase}`}
              className="mt-4 max-w-2xl text-base leading-relaxed text-pearl/70"
              initial={{ opacity: 0, y: 16, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.5 }}
            >
              {copy.body}
            </motion.p>

            <div className="mt-6 flex items-end justify-between gap-6 lg:mt-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-pearl/50">{copy.label}</p>
              <p className="font-medium tabular-nums text-pearl">
                <span ref={counterRef} className="text-3xl">
                  00%
                </span>
              </p>
            </div>

            <div className="relative mt-4">
              <div ref={stepsRef} className="relative">
                <div aria-hidden className="absolute left-0 right-0 top-[9px] h-px bg-pearl/15" />
                <div
                  ref={fillRef}
                  aria-hidden
                  className="absolute left-0 right-0 top-[9px] h-px origin-left bg-pearl shadow-[0_0_12px_2px_rgba(244,239,231,0.45)]"
                  style={{ transform: 'scaleX(0)' }}
                />
                <span
                  ref={headRef}
                  aria-hidden
                  className="absolute top-[9px] hidden h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-pearl shadow-[0_0_18px_4px_rgba(244,239,231,0.5)] lg:block"
                  style={{ left: '0%' }}
                />

                <ol className="relative grid gap-12 sm:grid-cols-2 lg:grid-cols-5 lg:gap-8">
                  {TRUST_STEPS.map((step, index) => (
                    <li
                      key={step.title}
                      data-step
                      data-active={index === 0 ? 'true' : 'false'}
                      className="relative pt-10 opacity-100 transition-opacity duration-500 lg:opacity-35 lg:data-[active=true]:opacity-100"
                    >
                      <span
                        data-node
                        data-lit="false"
                        className="absolute left-0 top-0 flex h-[19px] w-[19px] items-center justify-center rounded-full border border-pearl/35 bg-ink transition-all duration-500 data-[lit=true]:border-pearl data-[lit=true]:bg-pearl data-[lit=true]:shadow-[0_0_16px_rgba(244,239,231,0.7)]"
                      />
                      <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.5 }}
                        transition={{ duration: 0.7, ease: EASE, delay: index * 0.1 }}
                      >
                        <span className="text-sm font-semibold text-pearl/50">{String(index + 1).padStart(2, '0')}</span>
                        <p className="mt-4 text-xl font-medium">{step.title}</p>
                        <p className="mt-2 text-sm leading-relaxed text-pearl/65">{step.text}</p>
                      </motion.div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div ref={domainsRef} className="mt-8 grid gap-4 sm:grid-cols-2 lg:mt-8 lg:grid-cols-4 lg:gap-5 lg:opacity-0">
              {OTHER_DOMAINS.map((domain) => (
                <div key={domain.name} className="rounded-2xl border border-pearl/15 bg-pearl/[0.06] p-4 backdrop-blur-xl">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-pearl/50">{domain.who}</p>
                  <p className="mt-3 text-xl font-medium tracking-tight">{domain.name}</p>
                  <p className="mt-2 text-sm leading-snug text-pearl/65">{domain.focus}</p>
                  {domain.stat && (
                    <div className="mt-3 border-t border-pearl/15 pt-2">
                      <p className="text-2xl font-medium">{domain.stat[0]}</p>
                      <p className="mt-1 text-xs text-pearl/55">{domain.stat[1]}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
