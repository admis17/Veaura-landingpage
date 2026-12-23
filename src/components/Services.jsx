import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import './ui/glow-card.css'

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

const EASE = [0.16, 1, 0.3, 1]

function Widget({ title, index }) {
  const canvas = useRef(null)
  const scene = useRef(null)
  const still = useReducedMotion()

  // Three.js is fetched only once the section is nearly on screen, and draws only while visible
  useEffect(() => {
    const el = canvas.current
    let visible = false
    let gone = false
    let loading = false
    const watch = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        scene.current?.setVisible(visible)
        if (!visible || loading) return
        loading = true
        import('./ui/service-3d').then(({ mount }) => {
          if (gone) return
          try {
            scene.current = mount(el, index, { still: !!still })
            scene.current.setVisible(visible)
          } catch (error) {
            console.warn('3D preview unavailable', error)
          }
        })
      },
      { rootMargin: '120px' },
    )
    watch.observe(el)
    return () => {
      gone = true
      watch.disconnect()
      scene.current?.dispose()
      scene.current = null
    }
  }, [index, still])

  const follow = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    scene.current?.pointer((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5)
  }

  return (
    <motion.li
      onPointerMove={follow}
      onPointerLeave={() => scene.current?.pointer(0, 0)}
      className="glow-card flex rounded-3xl"
      style={{ animationDelay: `${index * -0.7}s` }}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, ease: EASE, delay: (index % 4) * 0.08 }}
    >
      <span aria-hidden className="glow-card__halo" />
      <div className="glow-card__body flex w-full flex-col rounded-3xl p-4">
        <canvas ref={canvas} aria-hidden="true" className="h-36 w-full lg:h-[clamp(7rem,19svh,13rem)]" />
        <h3 className="glow-card__title mt-auto pt-2 text-base font-semibold leading-snug">{title}</h3>
      </div>
      <span aria-hidden className="glow-card__edge" />
    </motion.li>
  )
}

export default function Services() {
  return (
    <section id="services" className="flex min-h-svh flex-col justify-center border-t border-ink/10 pb-6 pt-20">
      <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
        <motion.h2
          className="text-4xl font-medium leading-[1.02] tracking-tight text-ink sm:text-5xl"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.8, ease: EASE }}
        >
          Eight services. One strategy.
        </motion.h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((title, index) => (
            <Widget key={title} title={title} index={index} />
          ))}
        </ul>
      </div>
    </section>
  )
}
