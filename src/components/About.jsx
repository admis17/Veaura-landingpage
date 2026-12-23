import { useEffect, useRef, useState } from 'react'
import { animate, motion, useInView, useReducedMotion, useScroll, useTransform } from 'motion/react'
import {
  ArrowUpRight, Bell, Building2, DraftingCompass, Hammer, Hotel, LayoutGrid, Map as MapIcon,
  Repeat, Search, ShieldCheck, TrendingUp, Trees, Users, UtensilsCrossed,
} from 'lucide-react'
import './dashboard.css'
import LampHeader from './ui/lamp-header'
import PanelCarousel from './ui/panel-carousel'
import wholeLogo from '../assets/instagram-whole.webp'
import explodedLogo from '../assets/instagram-exploded.webp'

const EASE = [0.16, 1, 0.3, 1]

// One word of the scroll-highlighted paragraph: it is pale until the reading line reaches it, then dark.
const ScrollWord = ({ word, progress, from, to, accent }) => {
  const opacity = useTransform(progress, [from, to], [0.18, 1])
  return (
    <motion.span style={{ opacity }} className={`inline-block whitespace-pre ${accent ? 'text-maroon' : ''}`}>
      {word}
    </motion.span>
  )
}

// Headline that decodes: random glyphs resolve into the real text once it scrolls into view.
const DecodeText = ({ text, className }) => {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const [out, setOut] = useState(text)

  useEffect(() => {
    if (!inView) return
    const glyphs = '#/<>+=*?01ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    const steps = 30
    let step = 0
    const id = setInterval(() => {
      step += 1
      const resolved = Math.floor((step / steps) * text.length)
      setOut(
        text
          .split('')
          .map((char, i) => (i < resolved || char === ' ' ? char : glyphs[Math.floor(Math.random() * glyphs.length)]))
          .join(''),
      )
      if (step >= steps) {
        clearInterval(id)
        setOut(text)
      }
    }, 50)
    return () => clearInterval(id)
  }, [inView, text])

  return (
    <h2 ref={ref} className={className} aria-label={text}>
      {out}
    </h2>
  )
}

// The paragraph's words light up one by one as it scrolls past the reading line.
const ScrollWords = ({ text, accent }) => {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.55'] })
  const parts = text.split(' ')
  return (
    <p ref={ref} className="text-2xl font-medium leading-[1.3] tracking-[-0.02em] text-ink sm:text-3xl lg:text-4xl">
      {parts.map((word, index) => {
        const from = index / parts.length
        const to = Math.min(1, from + 1 / parts.length + 0.04)
        return (
          <span key={`${word}-${index}`}>
            <ScrollWord word={word} progress={scrollYProgress} from={from} to={to} accent={accent === word} />
            {index < parts.length - 1 ? ' ' : ''}
          </span>
        )
      })}
    </p>
  )
}

const parseStat = (value) => {
  const [, digits, suffix] = value.match(/^([\d.]+)(.*)$/)
  return { num: parseFloat(digits), decimals: (digits.split('.')[1] || '').length, suffix }
}

const StatCard = ({ value, label, index }) => {
  const ref = useRef(null)
  const numberRef = useRef(null)
  // replays each time the numbers come back into view, like the text above them
  const inView = useInView(ref, { margin: '0px 0px -8% 0px' })
  const still = useReducedMotion()
  const { num, decimals, suffix } = parseStat(value)

  useEffect(() => {
    if (!inView || !numberRef.current) return
    const controls = animate(0, num, {
      duration: 2,
      delay: 0.9 + index * 0.18,
      ease: EASE,
      onUpdate: (current) => {
        numberRef.current.textContent = current.toFixed(decimals) + suffix
      },
    })
    return () => controls.stop()
  }, [inView, num, decimals, suffix, index])

  return (
    <motion.div
      ref={ref}
      initial={still ? false : { opacity: 0, y: 28, filter: 'blur(8px)' }}
      animate={still || inView ? { opacity: 1, y: 0, filter: 'blur(0px)' } : { opacity: 0, y: 28, filter: 'blur(8px)' }}
      transition={{ duration: 1, ease: EASE, delay: inView ? 0.9 + index * 0.18 : 0 }}
    >
      <dt ref={numberRef} className="text-3xl font-medium tracking-tight text-ink sm:text-4xl">
        {value}
      </dt>
      <dd className="mt-2 text-sm leading-snug text-ink/60">{label}</dd>
    </motion.div>
  )
}

const STATS = [
  { value: '1M+', label: "Founder's YouTube subscribers" },
  { value: '200K', label: "Founder's Instagram followers" },
  { value: '340+', label: 'Qualified real estate leads in one campaign' },
  { value: '4.7×', label: 'Best return on ad spend delivered' },
]

const COMPARISON = [
  { topic: 'The promise', typical: '"We\'ll post daily"', veaura: 'Brand transformation' },
  { topic: 'Pricing logic', typical: 'Justify a low cost', veaura: 'Priced on outcomes, not hours' },
  { topic: 'Relationship', typical: 'Vendor', veaura: 'Growth partner' },
  { topic: 'Content', typical: 'Volume', veaura: 'Strategy-first storytelling' },
  { topic: 'Reporting', typical: 'Monthly PDF of followers', veaura: 'Weekly insights on leads and ROI' },
  { topic: 'Who handles you', typical: 'Junior interns', veaura: 'Specialists, with founder oversight' },
]

const CASE_RINGS = [
  { value: 0.42, centre: '−42%', label: 'Cost per lead', caption: 'Elara Properties, against before' },
  { value: 0.68, centre: '+68%', label: 'Weekend footfall', caption: 'The Grand Table' },
]

const CASE_METERS = [
  {
    label: 'Revenue attributed to ads',
    rows: [
      { name: 'Elara Properties', display: '₹12.8L', percent: 100 },
      { name: 'The Grand Table', display: '₹4.2L', percent: 33 },
    ],
  },
  {
    label: 'Return on ad spend',
    rows: [
      { name: 'Elara Properties', display: '4.7×', percent: 100 },
      { name: 'The Grand Table', display: '4.1×', percent: 87 },
    ],
  },
]

const CHANNELS = ['Instagram', 'Facebook', 'LinkedIn', 'YouTube', 'Meta Ads', 'Google Ads']
// Short labels for phones, where the full names do not fit across six columns
const CHANNEL_SHORT = { Instagram: 'IG', Facebook: 'FB', LinkedIn: 'IN', YouTube: 'YT', 'Meta Ads': 'Meta', 'Google Ads': 'Google' }

const SERVICE_COVERAGE = [
  { service: 'Social media management', channels: ['Instagram', 'Facebook', 'LinkedIn', 'YouTube'] },
  { service: 'Content & reels', channels: [] },
  { service: 'Paid ads & lead generation', channels: ['Meta Ads', 'Google Ads'] },
  { service: 'Brand identity & strategy', channels: [] },
  { service: 'Influencer marketing', channels: [] },
]

const APPROVALS = [
  { title: 'Founder oversight', text: 'Every specialist works with the founder reviewing the project.' },
  { title: 'Strategy sign-off', text: 'Nothing is posted without a reason tied to your goals.' },
]

const NAV = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid, topics: [] },
  { id: 'team', label: 'Team', icon: Users, topics: ['Who handles you', 'Relationship'] },
  { id: 'delivery', label: 'Delivery', icon: Repeat, topics: ['The promise', 'Content', 'Reporting'] },
  { id: 'commercial', label: 'Commercial', icon: ShieldCheck, topics: ['Pricing logic', 'Relationship'] },
]

const Eyebrow = ({ children }) => (
  <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-maroon">
    <span aria-hidden className="h-px w-8 bg-maroon" />
    {children}
  </p>
)

const HighlightWord = ({ children }) => (
  <span className="inline-block rounded-[0.14em] bg-maroon px-[0.12em] py-[0.02em] leading-[0.95] text-pearl">
    {children}
  </span>
)

const GLASS = 'border border-pearl/10 bg-pearl/[0.06] backdrop-blur-xl'

const useReveal = (margin = '0px 0px -10% 0px') => {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin })
  return [ref, inView]
}

const Ring = ({ value, centre, label, caption }) => {
  const [ref, inView] = useReveal()
  const radius = 34

  return (
    <div ref={ref} className="flex min-w-0 flex-col items-center text-center">
      <div className="relative h-28 w-28 sm:h-40 sm:w-40">
        <svg viewBox="0 0 88 88" className="h-full w-full -rotate-90" aria-hidden>
          <circle cx="44" cy="44" r={radius} fill="none" stroke="rgba(248,241,230,0.12)" strokeWidth="7" />
          <motion.circle
            cx="44"
            cy="44"
            r={radius}
            fill="none"
            stroke="#F8F1E6"
            strokeWidth="7"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={inView ? { pathLength: value } : undefined}
            transition={{ duration: 1.4, ease: EASE, delay: 0.2 }}
          />
        </svg>
        <p className="absolute inset-0 flex items-center justify-center text-2xl font-medium">{centre}</p>
      </div>
      <p className="mt-5 text-lg font-medium">{label}</p>
      <p className="mt-1 text-sm text-pearl/55">{caption}</p>
    </div>
  )
}

const Meter = ({ label, rows }) => {
  const [ref, inView] = useReveal()

  return (
    <div ref={ref}>
      <p className="text-sm font-medium">{label}</p>
      <div className="mt-3 space-y-3">
        {rows.map((row, index) => (
          <div key={row.name}>
            <div className="flex items-baseline justify-between gap-3 text-xs">
              <span className="text-pearl/60">{row.name}</span>
              <span className="font-medium">{row.display}</span>
            </div>
            <div className="mt-1.5 h-2 rounded-full bg-pearl/10">
              <motion.div
                className="h-full origin-left rounded-full bg-pearl"
                style={{ width: `${row.percent}%` }}
                initial={{ scaleX: 0 }}
                animate={inView ? { scaleX: 1 } : undefined}
                transition={{ duration: 1, ease: EASE, delay: 0.2 + index * 0.15 }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

const HeatMap = () => {
  const [ref, inView] = useReveal()

  return (
    <div ref={ref} className={`min-h-full rounded-2xl p-4 sm:h-full sm:min-h-0 sm:overflow-hidden sm:p-5 ${GLASS}`}>
      <div className="overflow-x-auto">
        <div className="sm:min-w-[420px]">
          <div className="grid grid-cols-[minmax(0,6rem)_repeat(6,minmax(0,1fr))] gap-1 text-[10px] uppercase tracking-[0.08em] text-pearl/45 sm:grid-cols-[minmax(0,9rem)_repeat(6,minmax(0,1fr))] sm:gap-1.5 sm:tracking-[0.12em]">
            <span />
            {CHANNELS.map((channel) => (
              <span key={channel} className="truncate text-center">
                <span className="sm:hidden">{CHANNEL_SHORT[channel]}</span>
                <span className="hidden sm:inline">{channel}</span>
              </span>
            ))}
          </div>
          {SERVICE_COVERAGE.map((row, rowIndex) => (
            <div
              key={row.service}
              className="mt-1.5 grid grid-cols-[minmax(0,6rem)_repeat(6,minmax(0,1fr))] items-center gap-1 sm:grid-cols-[minmax(0,9rem)_repeat(6,minmax(0,1fr))] sm:gap-1.5"
            >
              <span className="pr-2 text-[11px] leading-tight text-pearl/85 sm:truncate sm:text-xs sm:text-pearl/70">{row.service}</span>
              {CHANNELS.map((channel, colIndex) => {
                const covered = row.channels.includes(channel)
                return (
                  <motion.span
                    key={channel}
                    className={`h-7 rounded-md ${covered ? 'bg-pearl' : 'bg-pearl/[0.07]'}`}
                    initial={{ opacity: 0 }}
                    animate={inView ? { opacity: 1 } : undefined}
                    transition={{ duration: 0.4, ease: EASE, delay: 0.1 + rowIndex * 0.05 + colIndex * 0.03 }}
                  />
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const PanelHeader = ({ title, text }) => (
  <div className="mb-5 shrink-0">
    <h3 className="text-xl font-medium tracking-tight sm:text-2xl">{title}</h3>
    <p className="mt-1 text-sm text-pearl/55">{text}</p>
  </div>
)

const ComparisonDashboard = () => {
  const [sectionId, setSectionId] = useState('overview')
  const [query, setQuery] = useState('')
  const scrollRef = useRef(null)

  const needle = query.trim().toLowerCase()

  const jumpTo = (id) => {
    const el = scrollRef.current
    const index = NAV.findIndex((item) => item.id === id)
    setSectionId(id)
    el?.scrollTo({ top: index * el.clientHeight, behavior: 'smooth' })
  }

  const handleScroll = () => {
    const el = scrollRef.current
    if (!el || !el.clientHeight) return
    const index = Math.min(NAV.length - 1, Math.round(el.scrollTop / el.clientHeight))
    setSectionId(NAV[index].id)
  }

  const topicTable = (item) => {
    const rows = COMPARISON.filter(
      (row) =>
        item.topics.includes(row.topic) &&
        `${row.topic} ${row.typical} ${row.veaura}`.toLowerCase().includes(needle),
    )
    return (
      <div className={`flex h-full min-h-0 min-w-0 flex-col rounded-2xl p-5 ${GLASS}`}>
        <div className="flex shrink-0 items-center justify-between gap-4">
          <p className="text-sm font-medium">Comparison</p>
          <p className="text-xs text-pearl/50">
            {rows.length} of {item.topics.length} topics
          </p>
        </div>
        <div className="mt-4 min-h-0 flex-1 overflow-auto">
          {/* phones: each topic becomes a stacked card, so nothing needs to scroll sideways */}
          <div className="space-y-4 sm:hidden">
            {rows.map((row) => (
              <div key={row.topic} className="border-t border-pearl/10 pt-4">
                <p className="text-sm font-medium">{row.topic}</p>
                <p className="mt-1 text-xs text-pearl/55">Typical: {row.typical}</p>
                <span className="mt-2 inline-flex items-center gap-2 rounded-full bg-maroon px-3 py-1 text-xs font-medium">
                  <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-pearl" />
                  {row.veaura}
                </span>
              </div>
            ))}
            {rows.length === 0 && <p className="py-5 text-center text-sm text-pearl/50">No topics match your search.</p>}
          </div>
          <table className="hidden w-full border-collapse text-left text-sm sm:table">
            <thead>
              <tr className="text-xs uppercase tracking-[0.14em] text-pearl/45">
                <th className="pb-2 font-medium">Topic</th>
                <th className="pb-2 font-medium">Typical agency</th>
                <th className="pb-2 font-medium text-pearl">Veauraa Media</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.topic} className="border-t border-pearl/10">
                  <th className="py-3 pr-4 font-medium">{row.topic}</th>
                  <td className="py-3 pr-4 text-pearl/55">{row.typical}</td>
                  <td className="py-3">
                    <span className="inline-flex items-center gap-2 rounded-full bg-maroon px-3 py-1 text-xs font-medium">
                      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-pearl" />
                      {row.veaura}
                    </span>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-5 text-center text-pearl/50">
                    No topics match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  return (
    <div className="snap-center flex h-[calc(100svh-15rem)] min-h-[30rem] max-h-[56rem] flex-col rounded-[2rem] border border-pearl/25 bg-gradient-to-br from-ink/75 via-ink/60 to-ink/80 p-4 backdrop-blur-3xl shadow-[inset_0_1px_0_rgba(248,241,230,0.25)] text-pearl shadow-2xl shadow-ink/40 backdrop-blur-2xl sm:p-5">
      <div className="flex shrink-0 flex-wrap items-center gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-maroon text-sm font-semibold">
            V
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-[0.14em]">VEAURAA</p>
            <p className="text-xs text-pearl/50">Agency comparison</p>
          </div>
        </div>
        <label className={`ml-auto flex w-full items-center gap-3 rounded-full px-4 py-2.5 sm:w-72 ${GLASS}`}>
          <Search size={15} aria-hidden className="text-pearl/50" />
          <span className="sr-only">Search the comparison</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search the comparison"
            className="w-full bg-transparent text-sm text-pearl placeholder:text-pearl/40 focus:outline-none"
          />
        </label>
        <button
          type="button"
          aria-label="Notifications"
          className={`flex h-10 w-10 items-center justify-center rounded-full text-pearl/70 ${GLASS}`}
        >
          <Bell size={15} aria-hidden />
        </button>
      </div>

      <div className="mt-4 grid min-h-0 flex-1 gap-5 lg:grid-cols-[4rem_1fr]">
        <nav
          aria-label="Dashboard sections"
          className="relative z-10 mx-auto w-fit max-w-full lg:mx-0 lg:-ml-[46px] flex gap-2 overflow-x-auto rounded-full border border-pearl/15 bg-ink/80 p-2 shadow-2xl shadow-ink/40 backdrop-blur-xl lg:w-16 lg:flex-col lg:items-center lg:self-center lg:overflow-visible lg:py-3"
        >
          {NAV.map((item) => {
            const Icon = item.icon
            const on = item.id === sectionId
            return (
              <button
                key={item.id}
                type="button"
                aria-label={item.label}
                aria-current={on ? 'page' : undefined}
                onClick={() => jumpTo(item.id)}
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pearl focus-visible:ring-offset-2 focus-visible:ring-offset-ink ${
                  on ? 'bg-pearl text-ink shadow-lg shadow-ink/40' : 'text-pearl/55 hover:bg-pearl/10 hover:text-pearl'
                }`}
              >
                <Icon size={18} aria-hidden />
              </button>
            )
          })}
        </nav>

        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="min-h-0 min-w-0 snap-y snap-mandatory overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <section className="h-full snap-start overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className={`flex min-h-full flex-col rounded-2xl p-6 ${GLASS}`}>
              <PanelHeader title="Case results" text="Cost per lead and weekend footfall from the two case studies." />
              <div className="flex flex-1 items-center justify-center">
                <div className="grid w-full max-w-2xl grid-cols-2 gap-6 sm:gap-16">
                  {CASE_RINGS.map((ring) => (
                    <Ring key={ring.label} value={ring.value} centre={ring.centre} label={ring.label} caption={ring.caption} />
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="h-full snap-start overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="flex min-h-full flex-col lg:h-full">
              <PanelHeader title="Team and approvals" text="Who handles your account, and the decisions that need the founder." />
              <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-2">
                <div className={`flex h-full flex-col rounded-2xl p-5 ${GLASS}`}>
                  <p className="text-sm font-medium">Approvals</p>
                  <ul className="mt-2 divide-y divide-pearl/10">
                    {APPROVALS.map((item) => (
                      <li key={item.title} className="flex items-start justify-between gap-3 py-4">
                        <div>
                          <p className="text-sm font-medium">{item.title}</p>
                          <p className="mt-1 text-xs leading-relaxed text-pearl/55">{item.text}</p>
                        </div>
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-maroon">
                          <ArrowUpRight size={14} aria-hidden />
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
                {topicTable(NAV.find((item) => item.id === 'team'))}
              </div>
            </div>
          </section>

          <section className="h-full snap-start overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="flex min-h-full flex-col lg:h-full">
              <PanelHeader title="Channel coverage" text="Which platforms each service names in our brief." />
              <div className="min-h-0 flex-1">
                <HeatMap />
              </div>
            </div>
          </section>

          <section className="h-full snap-start overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="flex min-h-full flex-col lg:h-full">
              <PanelHeader title="Revenue and return" text="Revenue attributed to ads and return on ad spend across the two case studies." />
              <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-2">
                <div className={`flex min-h-full min-w-0 flex-col justify-center space-y-8 rounded-2xl p-6 ${GLASS}`}>
                  {CASE_METERS.map((meter) => (
                    <Meter key={meter.label} label={meter.label} rows={meter.rows} />
                  ))}
                </div>
                {topicTable(NAV.find((item) => item.id === 'commercial'))}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

// Scroll story: the whole logo first, then it slowly breaks apart while the About details arrive on the right.
const LogoStory = () => {
  const ref = useRef(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })

  const wholeOpacity = useTransform(p, [0, 0.3, 0.45], [1, 1, 0])
  const wholeScale = useTransform(p, [0, 0.45], [1, 0.9])
  const explodeOpacity = useTransform(p, [0.3, 0.5, 1], [0, 1, 1])
  const explodeY = useTransform(p, [0.3, 1], [40, 0])
  const explodeScale = useTransform(p, [0.3, 1], [0.9, 1])
  const detailsOpacity = useTransform(p, [0.45, 0.65], [0, 1])
  const detailsX = useTransform(p, [0.45, 0.65], [60, 0])

  return (
    <div ref={ref} className="relative h-[260svh]">
      <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-6 lg:grid-cols-2 lg:gap-16 lg:px-10">
          <div className="relative mx-auto aspect-square w-full max-w-[460px]">
            <motion.img
              src={wholeLogo}
              alt="Instagram logo"
              style={{ opacity: wholeOpacity, scale: wholeScale }}
              className="absolute inset-0 h-full w-full object-contain"
            />
            <motion.img
              src={explodedLogo}
              alt=""
              aria-hidden="true"
              style={{ opacity: explodeOpacity, y: explodeY, scale: explodeScale }}
              className="absolute inset-0 h-full w-full object-contain"
            />
          </div>

          <motion.div style={{ opacity: detailsOpacity, x: detailsX }}>
            <DecodeText
              text="Social media and business growth, from one founder-led team."
              className="max-w-none text-4xl font-bold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl lg:text-[2.9vw]"
            />

            <div className="relative mt-8 max-w-xl">
              <ScrollWords
                accent="founder-led"
                text="Veauraa Media is a social media and digital marketing agency, and a business growth partner. Strategy, content and performance marketing, under one roof and one founder-led team."
              />
              <span className="absolute -right-2 -top-6 rotate-[6deg] bg-maroon px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-pearl shadow-[3px_3px_0_#161616]">
                Founder-led
              </span>
            </div>

            <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-8 border-t border-ink/10 pt-8">
              {STATS.map((stat, index) => (
                <StatCard key={stat.value} value={stat.value} label={stat.label} index={index} />
              ))}
            </dl>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

// Content from the company profile sheet ("How We Work" and "Who We Serve").
const WHY_PANELS = [
  { name: 'Audit', icon: Search, title: 'How we work: audit first.', text: 'A real diagnostic of your current presence, competitors, and gaps, before any content is planned.' },
  { name: 'Roadmap', icon: MapIcon, title: 'A written roadmap.', text: 'A 30/60/90-day plan tied directly to your business goal, approved before we begin.' },
  { name: 'Build', icon: Hammer, title: 'Then we build.', text: 'Production, campaigns, and automation delivered on documented systems, not guesswork.' },
  { name: 'Prove', icon: TrendingUp, title: 'And we prove it.', text: 'Monthly reporting tied to leads and bookings, with a quarterly business review for active partners.' },
  { name: 'Developers & builders', icon: Building2, title: 'Real estate developers and builders.', text: 'Construction-progress storytelling and lead nurture for a multi-month buying journey.' },
  { name: 'Villas & farmhouses', icon: Trees, title: 'Luxury villas and farmhouses.', text: 'Cinematic brand storytelling for a lifestyle-and-investment purchase.' },
  { name: 'Hotels & hospitality', icon: Hotel, title: 'Hotels and hospitality groups.', text: 'Authentic guest content and review management for fast booking decisions.' },
  { name: 'Restaurants & cafes', icon: UtensilsCrossed, title: 'Restaurants and cafes.', text: 'Craveable, local-first content built to convert scrolling into footfall.' },
  { name: 'Architects & interiors', icon: DraftingCompass, title: 'Architects and interior designers.', text: 'Portfolio-grade storytelling for a referral-driven, trust-based sale.' },
]

export default function About() {
  return (
    <>
    <section id="about">
      <LampHeader
        title="More than content. We build brands that grow."
        paragraphs={[
          'Veauraa Media is a growth agency that brings strategy, creativity, technology and performance marketing together under one roof. We help businesses sharpen their identity, reach the right people and turn marketing into real opportunities.',
          'Real estate is where we start: we help developers, builders and property brands stand out, tell their project stories well and bring in enquiries. In time, we aim to serve businesses across many industries and markets.',
        ]}
      >
        <dl className="relative z-10 mx-auto grid w-full max-w-5xl grid-cols-2 gap-x-8 gap-y-6 pt-8 text-center sm:grid-cols-4 [&_dd]:text-pearl/60 [&_dt]:text-pearl">
          <motion.span
            aria-hidden
            className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#d4b07a]/60 to-transparent"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            transition={{ duration: 1.4, ease: EASE, delay: 0.7 }}
          />
          {STATS.map((stat, index) => (
            <StatCard key={stat.value} value={stat.value} label={stat.label} index={index} />
          ))}
        </dl>
      </LampHeader>
    </section>

    <section id="comparison" className="flex min-h-svh flex-col justify-center border-t border-ink/10 pb-12 pt-24">
      <h2 className="sr-only">How we work and who we serve</h2>
      <PanelCarousel items={WHY_PANELS} action={{ label: 'Start a project', href: '#contact' }} />
    </section>
    </>
  )
}
