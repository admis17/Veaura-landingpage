import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react'
import { X } from 'lucide-react'

const EASE = [0.16, 1, 0.3, 1]

// One entry per client. Replace `name` with the client's name, and fill the media fields
// as the files arrive: `src` (image URL) or `video` (mp4/webm URL). Empty fields show a labelled placeholder.
//   logo:   the client's logo
//   before / after: the client's before and after images
//   work:   our work for this client, shown on the left of the detail view
const placeholderWork = (client, n) =>
  Array.from({ length: n }, (_, i) => ({ label: `${client} · Work ${String(i + 1).padStart(2, '0')}` }))

const CLIENTS = [
  { name: 'Client 01', tint: '#5A0E25', logo: null, before: null, after: null, work: placeholderWork('Client 01', 4) },
  { name: 'Client 02', tint: '#2A0712', logo: null, before: null, after: null, work: placeholderWork('Client 02', 4) },
  { name: 'Client 03', tint: '#7A5A2E', logo: null, before: null, after: null, work: placeholderWork('Client 03', 4) },
  { name: 'Client 04', tint: '#2A0712', logo: null, before: null, after: null, work: placeholderWork('Client 04', 4) },
  { name: 'Client 05', tint: '#8A3A55', logo: null, before: null, after: null, work: placeholderWork('Client 05', 4) },
  { name: 'Client 06', tint: '#2A0712', logo: null, before: null, after: null, work: placeholderWork('Client 06', 4) },
  { name: 'Client 07', tint: '#C9A56D', logo: null, before: null, after: null, work: placeholderWork('Client 07', 4) },
  { name: 'Client 08', tint: '#2A0712', logo: null, before: null, after: null, work: placeholderWork('Client 08', 4) },
]

// A media slot: a real image or video when one is given, otherwise a labelled tile.
function Media({ src, video, label, tint = '#5A0E25', dark = false, className = '' }) {
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-[1.25rem] ${dark ? 'text-ink' : 'text-pearl'} ${className}`}
      style={{ backgroundColor: src || video ? undefined : tint }}
    >
      {video ? (
        <video src={video} className="absolute inset-0 h-full w-full object-cover" controls muted playsInline />
      ) : src ? (
        <img src={src} alt={label} className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <span className="px-4 text-center text-xs font-semibold uppercase tracking-[0.2em] opacity-75">{label}</span>
      )}
    </div>
  )
}

function ClientDetail({ client, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  return createPortal(
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-3 backdrop-blur-sm sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={client.name}
        className="relative grid max-h-full w-full max-w-6xl gap-8 overflow-y-auto rounded-[2rem] bg-pearl p-6 text-ink md:grid-cols-[1.5fr_1fr] md:p-10"
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.98 }}
        transition={{ duration: 0.5, ease: EASE }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-ink/5 transition-transform hover:scale-105 active:scale-95"
        >
          <X size={18} aria-hidden />
        </button>

        {/* Left: our work */}
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-maroon">Our work</p>
          <div className="mt-4 grid grid-cols-2 gap-4">
            {(client.work.length ? client.work : [{ label: 'No work added yet' }]).map((item, i) => (
              <Media
                key={i}
                src={item.src}
                video={item.video}
                label={item.label}
                tint={client.tint}
                className={i === 0 ? 'col-span-2 aspect-[16/9]' : 'aspect-[4/3]'}
              />
            ))}
          </div>
        </div>

        {/* Right: client, before and after */}
        <div className="min-w-0 pt-10 md:pt-0">
          <Media src={client.logo} label="Logo" tint="#E9E1D5" dark className="h-20 w-48" />
          <h3 className="mt-5 text-3xl font-medium tracking-tight">{client.name}</h3>

          <div className="mt-8 space-y-6">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-ink/60">Before</p>
              <Media src={client.before} label="Before" tint={client.tint} className="aspect-[4/3] w-full" />
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-ink/60">After</p>
              <Media src={client.after} label="After" tint={client.tint} className="aspect-[4/3] w-full" />
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  )
}

export default function Results() {
  const sectionRef = useRef(null)
  const trackRef = useRef(null)
  const wrapRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] })

  // How far the track travels to show its last card, in px. Measured so it fits any width.
  const [range, setRange] = useState(0)
  const rangeRef = useRef(0)
  const x = useTransform(scrollYProgress, (p) => -p * rangeRef.current)
  const [openIndex, setOpenIndex] = useState(null)

  // Clients and their media come from the admin-managed API; the placeholders show until it answers.
  const [clients, setClients] = useState(CLIENTS)
  useEffect(() => {
    fetch('/api/clients')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        if (d.clients?.length) setClients(d.clients)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    const measure = () => {
      const track = trackRef.current
      const wrap = wrapRef.current
      if (!track || !wrap) return
      const next = Math.max(0, track.scrollWidth - wrap.clientWidth)
      rangeRef.current = next
      setRange(next)
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (trackRef.current) ro.observe(trackRef.current)
    if (wrapRef.current) ro.observe(wrapRef.current)
    return () => ro.disconnect()
  }, [])

  const close = () => setOpenIndex(null)

  return (
    <section id="results" ref={sectionRef} data-range={range} className="relative h-[280svh] scroll-mt-28 border-t border-ink/10">
      <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden">
        <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
          <h2 className="text-3xl font-medium leading-[1.05] tracking-tight text-ink sm:text-4xl">Media gallery.</h2>
        </div>

        <div ref={wrapRef} className="relative mt-10 overflow-hidden">
          <motion.div ref={trackRef} style={{ x }} className="flex w-max gap-[2vw] px-[6vw]">
            {clients.map((client, i) => (
              <button
                type="button"
                key={client.name}
                onClick={() => setOpenIndex(i)}
                aria-haspopup="dialog"
                className="relative flex h-[min(58svh,30rem)] w-[clamp(260px,30vw,440px)] shrink-0 items-end overflow-hidden rounded-[1.75rem] p-6 text-left text-pearl transition-transform duration-300 hover:-translate-y-1"
                style={{ backgroundColor: client.tint }}
              >
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-pearl/85">{client.name}</span>
              </button>
            ))}
          </motion.div>
        </div>
      </div>

      <AnimatePresence>
        {openIndex !== null ? <ClientDetail key={openIndex} client={clients[openIndex]} onClose={close} /> : null}
      </AnimatePresence>
    </section>
  )
}
