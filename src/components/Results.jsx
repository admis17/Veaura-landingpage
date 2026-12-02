import { useEffect, useRef, useState } from 'react'
import { animate, useInView } from 'motion/react'
import MatchboxCarousel from './ui/matchbox-carousel'

const EASE = [0.16, 1, 0.3, 1]

// Placeholder frames until real before/after photos or videos are dropped in.
// Swap `src` for an image URL, or add `video` for an mp4/webm URL.
const frame = (label, from, to) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="1600" height="1000" fill="url(#g)"/><text x="50%" y="50%" fill="#F4EFE7" font-family="sans-serif" font-size="64" text-anchor="middle" dominant-baseline="middle" opacity=".85">${label}</text></svg>`
  )}`

const CASES = [
  {
    name: 'Elara Properties',
    detail: 'Real estate · Mumbai',
    kind: 'Case study · Real estate',
    place: 'Premium residential developer, Mumbai',
    tint: '#5A0030',
    challenge:
      'A premium residential launch with no digital lead pipeline. A previous agency delivered clicks but zero qualified buyers.',
    stats: [
      ['340+', 'Qualified leads generated'],
      ['₹12.8L', 'Ad revenue attributed'],
      ['4.7×', 'Return on ad spend'],
      ['−42%', 'Cost per lead vs before'],
    ],
    before: { src: frame('Before: no pipeline', '#3A2A33', '#1C1217') },
    after: { src: frame('After: 340+ leads', '#5A0030', '#B0476F') },
  },
  {
    name: 'The Grand Table',
    detail: 'Food & beverage · Pune',
    kind: 'Case study · Food & beverage',
    place: 'Fine dining restaurant, Pune',
    tint: '#1C1217',
    challenge:
      'Zero social media presence and a business that lived on word of mouth. No digital booking funnel and inconsistent weekend covers.',
    stats: [
      ['12K', 'Instagram followers in 90 days'],
      ['+68%', 'Weekend footfall'],
      ['₹4.2L', 'Revenue from campaigns'],
      ['4.1×', 'Return on ad spend'],
    ],
    before: { src: frame('Before: word of mouth', '#2B2622', '#15110F') },
    after: { src: frame('After: 12K followers', '#7A5A2E', '#E2B13C') },
  },
]

const ITEMS = CASES.map((c) => ({
  title: c.name,
  detail: c.detail,
  tint: c.tint,
  src: c.after.src,
  video: c.after.video,
  before: c.before.src,
  beforeVideo: c.before.video,
}))

const CountUp = ({ value }) => {
  const ref = useRef(null)
  const textRef = useRef(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' })

  useEffect(() => {
    if (!inView) return
    const [, prefix, digits, suffix] = value.match(/^(\D*)([\d.]+)(.*)$/)
    const decimals = (digits.split('.')[1] || '').length
    const controls = animate(0, parseFloat(digits), {
      duration: 1.6,
      ease: EASE,
      onUpdate: (current) => {
        textRef.current.textContent = prefix + current.toFixed(decimals) + suffix
      },
    })
    return () => controls.stop()
  }, [inView, value])

  return (
    <span ref={ref}>
      <span ref={textRef}>{value}</span>
    </span>
  )
}

export default function Results() {
  const [index, setIndex] = useState(0)
  const active = CASES[index]

  return (
    <section
      id="results"
      className="flex min-h-svh scroll-mt-28 flex-col border-t border-ink/10 px-6 py-10 lg:h-svh lg:px-10 lg:py-8"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-3xl font-medium leading-[1.05] tracking-tight text-ink sm:text-4xl">
            Numbers from real campaigns.
          </h2>
          <p className="text-sm text-ink/60">Tap a box to open it. Outer frame: before. Open tray: after.</p>
        </div>

        <div className="relative mt-6 h-[58svh] lg:h-auto lg:min-h-0 lg:flex-1">
          <MatchboxCarousel
            items={ITEMS}
            fill
            view="angle"
            table="#E9E1D5"
            ink="#1C1217"
            interval={7}
            label="Client results"
            onIndexChange={setIndex}
            className="rounded-[2rem]"
          />
        </div>

        <div className="mt-6 grid gap-6 overflow-hidden rounded-[2rem] bg-ink p-6 text-pearl lg:h-60 lg:grid-cols-[1fr_auto] lg:items-center lg:p-8">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-pearl/60">{active.kind}</p>
            <h3 className="mt-2 truncate text-2xl font-medium tracking-tight">{active.name}</h3>
            <p className="mt-1 truncate text-sm text-pearl/60">{active.place}</p>
            <p className="mt-3 line-clamp-2 max-w-2xl text-sm leading-relaxed text-pearl/75">{active.challenge}</p>
          </div>
          <dl className="grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-4">
            {active.stats.map(([value, label]) => (
              <div key={`${active.name}-${label}`}>
                <dt className="text-3xl font-medium tracking-tight">
                  <CountUp value={value} />
                </dt>
                <dd className="mt-1 text-xs leading-snug text-pearl/65">{label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
