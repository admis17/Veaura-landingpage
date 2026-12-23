import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, X } from 'lucide-react'
import './results.css'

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

// Stand-in artwork in the brand colours, used until a client's photos or videos are uploaded
const ART = [
  'radial-gradient(circle at 70% 30%, #f1d9a8 0 13%, transparent 13.5%), linear-gradient(170deg, #c9a56d, #8a3a55 55%, #3d0b1e)',
  'linear-gradient(200deg, #5a0e25, #2a0712)',
  'radial-gradient(120% 90% at 20% 100%, #e8a48f, transparent 60%), linear-gradient(160deg, #6d1530, #2a0712)',
  'repeating-linear-gradient(115deg, transparent 0 26px, rgb(212 176 122 / 0.16) 26px 28px), linear-gradient(150deg, #7a5a2e, #3d2a14)',
  'radial-gradient(circle at 50% 115%, #d4b07a 0 30%, rgb(212 176 122 / 0.35) 42%, transparent 58%), linear-gradient(#2a0712, #5a0e25)',
]
// tile widths as a multiple of the row height: wide, tall and in between
const SHAPES = [1.75, 0.62, 1.05, 0.62, 1.75, 0.8]

// Repeat a short list until a row is wider than the screen
const fill = (list, min) => (list.length ? Array.from({ length: Math.max(min, list.length) }, (_, i) => list[i % list.length]) : [])

// The list twice over; the second copy is only there to make the loop seamless
function Marquee({ items, reverse, seconds, children }) {
  return (
    <div className="gallery-row py-1.5" data-reverse={!!reverse}>
      <div className="gallery-track" style={{ '--time': `${items.length * seconds}s` }}>
        {[0, 1].map((copy) =>
          items.map((item, i) => (
            <div key={`${copy}-${i}`} className="shrink-0 px-1.5" aria-hidden={copy === 1 || undefined}>
              {children(item, i, copy)}
            </div>
          )),
        )}
      </div>
    </div>
  )
}

function WorkTile({ tile, index, hidden, onOpen }) {
  const { item, client, clientIndex } = tile
  return (
    <button
      type="button"
      onClick={() => onOpen(clientIndex)}
      tabIndex={hidden ? -1 : 0}
      aria-haspopup="dialog"
      aria-label={`${client.name}: open story`}
      className="group relative block h-[clamp(9rem,31svh,18rem)] overflow-hidden rounded-2xl text-left text-pearl"
      style={{ aspectRatio: SHAPES[index % SHAPES.length], background: ART[index % ART.length] }}
    >
      {item.video ? (
        <video src={item.video} className="absolute inset-0 h-full w-full object-cover" autoPlay loop muted playsInline />
      ) : item.src ? (
        <img src={item.src} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
      ) : null}
      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 to-transparent p-4 pt-10 text-[0.65rem] font-semibold uppercase tracking-[0.2em]">
        {client.name}
      </span>
    </button>
  )
}

function StoryCard({ entry, hidden, onOpen }) {
  const { client, clientIndex } = entry
  const cover = client.after || client.work.find((w) => w.src)?.src
  return (
    <button
      type="button"
      onClick={() => onOpen(clientIndex)}
      tabIndex={hidden ? -1 : 0}
      aria-haspopup="dialog"
      className="group relative flex h-[clamp(13rem,38svh,20rem)] w-[clamp(12rem,19vw,17rem)] flex-col items-center justify-center overflow-hidden rounded-2xl border border-ink/10 bg-[#fffaf2] text-ink transition-colors duration-500 hover:text-pearl focus-visible:text-pearl"
    >
      {/* the artwork waiting behind the card */}
      <span
        aria-hidden
        className="absolute inset-0 scale-110 bg-cover bg-center opacity-0 transition duration-500 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100"
        style={{ background: cover ? `linear-gradient(rgb(0 0 0 / 0.35), rgb(0 0 0 / 0.45)), url("${cover}") center / cover` : ART[clientIndex % ART.length] }}
      />
      {client.logo ? (
        <img src={client.logo} alt={client.name} className="relative max-h-16 max-w-[70%] object-contain" />
      ) : (
        <span className="relative text-2xl font-semibold tracking-tight">{client.name}</span>
      )}
      <span className="absolute bottom-5 flex items-center gap-1.5 text-sm font-medium">
        Read story
        <ArrowRight size={15} aria-hidden className="transition-transform group-hover:translate-x-1" />
      </span>
    </button>
  )
}

const Head = ({ title, action }) => (
  <motion.div
    className="mx-auto flex w-full max-w-7xl flex-wrap items-end justify-between gap-4 px-6 lg:px-10"
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.5 }}
    transition={{ duration: 0.8, ease: EASE }}
  >
    <h2 className="text-3xl font-medium leading-[1.05] tracking-tight text-ink sm:text-5xl">{title}</h2>
    {action}
  </motion.div>
)

export default function Results() {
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

  const close = () => setOpenIndex(null)

  // Deal work out one piece per client per round, so neighbours are different clients
  const rounds = Math.max(1, ...clients.map((c) => c.work.length))
  const tiles = Array.from({ length: rounds }, (_, round) =>
    clients.map((client, clientIndex) => {
      const item = client.work[round] ?? (round === 0 ? {} : null)
      return item && { item, client, clientIndex }
    }),
  )
    .flat()
    .filter(Boolean)
  const top = fill(tiles.filter((_, i) => i % 2 === 0).slice(0, 10), 8)
  const bottom = fill(tiles.length > 1 ? tiles.filter((_, i) => i % 2 === 1).slice(0, 10) : tiles, 8)
  const stories = fill(clients.map((client, clientIndex) => ({ client, clientIndex })), 8)

  return (
    <section id="results" className="border-t border-ink/10">
      <div className="flex min-h-svh flex-col justify-center pb-10 pt-24">
        <Head
          title="Media gallery."
          action={
            <a href="#contact" className="rounded-lg bg-maroon px-4 py-2.5 text-sm font-semibold text-pearl transition-colors hover:bg-[#3d0b1e]">
              Start a project
            </a>
          }
        />
        <div className="mt-7">
          <Marquee items={top} seconds={7}>
            {(tile, i, copy) => <WorkTile tile={tile} index={i} hidden={copy === 1} onOpen={setOpenIndex} />}
          </Marquee>
          <Marquee items={bottom} seconds={8.5} reverse>
            {(tile, i, copy) => <WorkTile tile={tile} index={i + 3} hidden={copy === 1} onOpen={setOpenIndex} />}
          </Marquee>
        </div>
      </div>

      <div className="flex min-h-[75svh] flex-col justify-center pb-16 pt-10">
        <Head title="Client stories." />
        <div className="mt-8">
          <Marquee items={stories} seconds={5.5}>
            {(entry, _i, copy) => <StoryCard entry={entry} hidden={copy === 1} onOpen={setOpenIndex} />}
          </Marquee>
        </div>
      </div>

      <AnimatePresence>
        {openIndex !== null ? <ClientDetail key={openIndex} client={clients[openIndex]} onClose={close} /> : null}
      </AnimatePresence>
    </section>
  )
}
