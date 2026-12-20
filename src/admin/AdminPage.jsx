import { useEffect, useMemo, useState } from 'react'
import { Download, Image as ImageIcon, Search, Users, X } from 'lucide-react'
import { NotchNav } from '../components/ui/adaptive-notch-navigation-bar'

// Admin / CRM. Two views: Leads (contact-form submissions, from /api/admin/leads) and
// Media (gallery clients, logos, before/after and work, from /api/clients and /api/admin/*).
// Both sit behind Cloudflare Access. Leads falls back to sample data when the API can't be reached.

// Colours come from the marketing site: cream background, maroon text, gold accent.
const STATUSES = ['new', 'contacted', 'booked', 'proposal', 'won', 'lost']
const ACCENT = '#A87D3F' // gold, darkened so numbers stay readable on cream
const ACCENT2 = '#B0476F' // the site's rose
const DAY = 864e5

const LABEL = { new: 'New', contacted: 'Contacted', booked: 'Call booked', proposal: 'Proposal', won: 'Won', lost: 'Lost' }

const when = (iso) =>
  new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

const cx = (...parts) => parts.filter(Boolean).join(' ')

function Tile({ title, action, className = '', children }) {
  return (
    <section className={cx('relative flex min-w-0 flex-col overflow-hidden rounded-[26px] border border-border bg-card p-5 text-card-foreground', className)}>
      {(title || action) && (
        <header className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="text-[13px] font-medium text-muted-foreground">{title}</h2>}
          {action}
        </header>
      )}
      {children}
    </section>
  )
}

function StatusPill({ status }) {
  const tone = status === 'won' ? ACCENT : status === 'lost' ? ACCENT2 : undefined
  return (
    <span
      className="inline-flex items-center rounded-full border border-border px-2.5 py-0.5 font-mono text-[11px] font-medium"
      style={tone ? { color: tone, borderColor: `color-mix(in srgb, ${tone} 45%, transparent)` } : undefined}
    >
      {LABEL[status] ?? status}
    </span>
  )
}

function LeadPanel({ lead, onClose, onStatus, onNotes, saving }) {
  const [notes, setNotes] = useState(lead.notes ?? '')
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={onClose}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`${lead.name} details`}
        className="flex h-full w-full max-w-md flex-col gap-6 overflow-y-auto border-l border-border bg-card p-6 text-card-foreground"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[12px] text-muted-foreground">{when(lead.created_at)}</p>
            <h2 className="mt-1 truncate text-2xl font-semibold tracking-tight">{lead.name}</h2>
            <p className="truncate text-sm text-muted-foreground">{lead.company}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted">
            <X size={16} aria-hidden />
          </button>
        </div>

        <a href={`mailto:${lead.email}`} className="font-mono text-sm underline underline-offset-4">
          {lead.email}
        </a>

        <div>
          <p className="mb-2 text-[12px] font-medium text-muted-foreground">Status</p>
          <div className="flex flex-wrap gap-2">
            {STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={lead.status === s}
                onClick={() => onStatus(lead.id, s)}
                className={cx(
                  'rounded-full border border-border px-3 py-1.5 font-mono text-[12px] transition-colors',
                  lead.status === s ? 'bg-foreground text-background' : 'hover:bg-muted',
                )}
              >
                {LABEL[s]}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-2 text-[12px] font-medium text-muted-foreground">Message</p>
          <p className="whitespace-pre-wrap rounded-2xl bg-muted p-4 text-sm leading-relaxed">{lead.message || 'No message.'}</p>
        </div>

        <div>
          <label htmlFor="lead-notes" className="mb-2 block text-[12px] font-medium text-muted-foreground">
            Notes
          </label>
          <textarea
            id="lead-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={5}
            className="w-full resize-none rounded-2xl border border-border bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
          <button
            type="button"
            onClick={() => onNotes(lead.id, notes)}
            disabled={saving || notes === (lead.notes ?? '')}
            className="mt-3 rounded-full bg-foreground px-5 py-2 text-sm font-semibold text-background transition-transform active:scale-95 disabled:opacity-40"
          >
            Save notes
          </button>
        </div>

        <p className="mt-auto font-mono text-[11px] text-muted-foreground">Source: {lead.source || 'site'}</p>
      </aside>
    </div>
  )
}

function LeadsView() {
  const [leads, setLeads] = useState([])
  const [source, setSource] = useState('loading')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [selectedId, setSelectedId] = useState(null)
  const [saving, setSaving] = useState(false)

  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    fetch('/api/admin/leads')
      .then(async (r) => {
        const data = await r.json().catch(() => null)
        if (!r.ok) throw new Error(data?.error || `The admin API returned ${r.status}.`)
        if (!Array.isArray(data?.leads)) throw new Error('The admin API did not return leads. Is the site deployed with Functions?')
        return data
      })
      .then((d) => {
        setLeads(d.leads)
        setSource('live')
      })
      .catch((error) => {
        setSource('error')
        setLoadError(error.message)
      })
  }, [])

  const patch = async (id, changes) => {
    setLeads((ls) => ls.map((l) => (l.id === id ? { ...l, ...changes } : l)))
    if (source !== 'live') return
    setSaving(true)
    try {
      await fetch(`/api/admin/leads/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(changes),
      })
    } finally {
      setSaving(false)
    }
  }

  const stats = useMemo(() => {
    const now = Date.now()
    const counts = Object.fromEntries(STATUSES.map((s) => [s, 0]))
    leads.forEach((l) => {
      counts[l.status] = (counts[l.status] ?? 0) + 1
    })
    const total = leads.length
    const week = leads.filter((l) => now - Date.parse(l.created_at) < 7 * DAY).length
    const open = total - counts.won - counts.lost
    const conversion = total ? (counts.won / total) * 100 : 0
    return { counts, total, week, open, conversion }
  }, [leads])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return leads.filter(
      (l) =>
        (filter === 'all' || l.status === filter) &&
        (!q || [l.name, l.company, l.email, l.message].some((v) => (v ?? '').toLowerCase().includes(q))),
    )
  }, [leads, query, filter])

  const recent = leads.slice(0, 5)
  const selected = leads.find((l) => l.id === selectedId) ?? null
  const maxCount = Math.max(1, ...STATUSES.map((s) => stats.counts[s]))

  const exportCsv = () => {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
    const header = ['received', 'name', 'company', 'email', 'status', 'message', 'notes', 'source']
    const rows = leads.map((l) => [l.created_at, l.name, l.company, l.email, l.status, l.message, l.notes, l.source].map(esc).join(','))
    const blob = new Blob([[header.join(','), ...rows].join('\n')], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `veaura-leads-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <div className="mb-3 flex justify-end">
        <button
          type="button"
          onClick={exportCsv}
          disabled={!leads.length}
          className="flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-[13px] font-semibold text-background transition-transform active:scale-95 disabled:opacity-40"
        >
          <Download size={14} aria-hidden />
          Export CSV
        </button>
      </div>

      {source === 'loading' && <p className="mb-3 text-sm text-muted-foreground">Loading leads from the database…</p>}
      {source === 'error' && (
        <p role="alert" className="mb-3 rounded-2xl border border-border bg-card px-4 py-3 text-[13px]">
          Could not load leads: {loadError} Check that the D1 database is set up and the site is deployed.
        </p>
      )}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Tile title="Total leads">
          <p className="font-mono text-[44px] font-semibold leading-none tracking-[-0.04em] tabular-nums">{stats.total}</p>
          <p className="mt-2 font-mono text-[12px] text-muted-foreground">
            <span style={{ color: ACCENT }}>+{stats.week}</span> in the last 7 days
          </p>
        </Tile>
        <Tile title="Open pipeline">
          <p className="font-mono text-[44px] font-semibold leading-none tracking-[-0.04em] tabular-nums">{stats.open}</p>
          <p className="mt-2 text-[12px] text-muted-foreground">not yet won or lost</p>
        </Tile>
        <Tile title="Won">
          <p className="font-mono text-[44px] font-semibold leading-none tracking-[-0.04em] tabular-nums" style={{ color: ACCENT }}>
            {stats.counts.won}
          </p>
          <p className="mt-2 font-mono text-[12px] text-muted-foreground">{stats.conversion.toFixed(1)}% conversion</p>
        </Tile>
        <Tile title="Lost">
          <p className="font-mono text-[44px] font-semibold leading-none tracking-[-0.04em] tabular-nums" style={{ color: ACCENT2 }}>
            {stats.counts.lost}
          </p>
          <p className="mt-2 text-[12px] text-muted-foreground">closed without a deal</p>
        </Tile>

        <Tile title="Pipeline" className="sm:col-span-2 lg:col-span-2">
          <ul className="flex flex-1 flex-col justify-around gap-3">
            {STATUSES.map((s) => (
              <li key={s} className="grid grid-cols-[96px_1fr_32px] items-center gap-3 text-[12px]">
                <span>{LABEL[s]}</span>
                <span className="h-2 overflow-hidden rounded-full bg-muted">
                  <span
                    className="block h-full rounded-full transition-[width] duration-700"
                    style={{ width: `${(stats.counts[s] / maxCount) * 100}%`, background: s === 'won' ? ACCENT : s === 'lost' ? ACCENT2 : 'var(--color-foreground)' }}
                  />
                </span>
                <span className="text-right font-mono tabular-nums text-muted-foreground">{stats.counts[s]}</span>
              </li>
            ))}
          </ul>
        </Tile>

        <Tile title="Latest" className="sm:col-span-2 lg:col-span-2">
          {recent.length === 0 ? (
            <p className="text-sm text-muted-foreground">No leads yet.</p>
          ) : (
            <ul className="-mx-2 -my-1">
              {recent.map((l) => (
                <li key={l.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(l.id)}
                    className="flex w-full items-center gap-3 rounded-2xl px-2 py-2 text-left transition-colors hover:bg-muted/50"
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-muted text-[13px] font-semibold">
                      {l.name.charAt(0).toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium">{l.name}</span>
                      <span className="block truncate text-[11px] text-muted-foreground">{l.company}</span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block font-mono text-[11px] text-muted-foreground">{when(l.created_at)}</span>
                      <span className="mt-0.5 block font-mono text-[10px]">{LABEL[l.status]}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Tile>

        <Tile
          title={`All leads · ${visible.length}`}
          className="sm:col-span-2 lg:col-span-4"
          action={
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-2 rounded-full border border-border px-3 py-1.5">
                <Search size={14} aria-hidden className="text-muted-foreground" />
                <span className="sr-only">Search leads</span>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search name, company, email"
                  className="w-44 bg-transparent text-[13px] outline-none placeholder:text-muted-foreground"
                />
              </label>
              <div role="radiogroup" aria-label="Filter by status" className="flex flex-wrap gap-1 rounded-full border border-border p-0.5">
                {['all', ...STATUSES].map((s) => (
                  <button
                    key={s}
                    type="button"
                    role="radio"
                    aria-checked={filter === s}
                    onClick={() => setFilter(s)}
                    className={cx(
                      'rounded-full px-2.5 py-1 font-mono text-[11px] transition-colors',
                      filter === s ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {s === 'all' ? 'All' : LABEL[s]}
                  </button>
                ))}
              </div>
            </div>
          }
        >
          <div className="-mx-5 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-[13px]">
              <thead>
                <tr className="border-b border-border text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                  <th className="px-5 py-2 font-medium">Name</th>
                  <th className="px-3 py-2 font-medium">Company</th>
                  <th className="px-3 py-2 font-medium">Email</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                  <th className="px-5 py-2 text-right font-medium">Received</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((l) => (
                  <tr key={l.id} onClick={() => setSelectedId(l.id)} className="cursor-pointer border-b border-border/60 transition-colors hover:bg-muted/50">
                    <td className="px-5 py-3 font-medium">{l.name}</td>
                    <td className="px-3 py-3 text-muted-foreground">{l.company}</td>
                    <td className="px-3 py-3 font-mono text-[12px] text-muted-foreground">{l.email}</td>
                    <td className="px-3 py-3">
                      <StatusPill status={l.status} />
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-[12px] text-muted-foreground">{when(l.created_at)}</td>
                  </tr>
                ))}
                {visible.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-muted-foreground">
                      No leads match.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Tile>
      </div>

      {selected && (
        <LeadPanel
          key={selected.id}
          lead={selected}
          saving={saving}
          onClose={() => setSelectedId(null)}
          onStatus={(id, status) => patch(id, { status })}
          onNotes={(id, notes) => patch(id, { notes })}
        />
      )}
    </>
  )
}

/* ---------------------------- Media ---------------------------- */

function Slot({ label, url, busy, onFile }) {
  return (
    <div className="min-w-0">
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-muted">
        {url ? (
          <img src={url} alt={label} className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <span className="absolute inset-0 grid place-items-center text-[12px] text-muted-foreground">Empty</span>
        )}
      </div>
      <label className={cx('mt-2 inline-flex cursor-pointer items-center rounded-full border border-border px-3 py-1.5 text-[12px] font-medium hover:bg-muted', busy && 'pointer-events-none opacity-50')}>
        {busy ? 'Uploading…' : url ? 'Replace' : 'Upload'}
        <input type="file" accept="image/*" className="sr-only" disabled={busy} onChange={(e) => { onFile(e.target.files); e.target.value = '' }} />
      </label>
    </div>
  )
}

function ClientCard({ client, isBusy, onSave, onUpload, onRemove }) {
  const [name, setName] = useState(client.name)
  useEffect(() => setName(client.name), [client.name])

  return (
    <Tile
      title={client.id}
      action={
        <label className="flex items-center gap-2 text-[12px] text-muted-foreground">
          Colour
          <input
            type="color"
            value={client.tint}
            onChange={(e) => onSave(client.id, { tint: e.target.value })}
            aria-label={`${client.name} colour`}
            className="size-7 cursor-pointer rounded-full border border-border bg-transparent p-0"
          />
        </label>
      }
    >
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        onBlur={() => name.trim() && name !== client.name && onSave(client.id, { name })}
        aria-label="Client name"
        className="mb-4 w-full rounded-xl border border-border bg-background px-3 py-2 text-lg font-semibold outline-none focus:ring-2 focus:ring-ring"
      />

      <div className="grid grid-cols-3 gap-3">
        <Slot label="Logo" url={client.logo} busy={isBusy(`${client.id}:logo`)} onFile={(f) => onUpload(client.id, 'logo', f)} />
        <Slot label="Before" url={client.before} busy={isBusy(`${client.id}:before`)} onFile={(f) => onUpload(client.id, 'before', f)} />
        <Slot label="After" url={client.after} busy={isBusy(`${client.id}:after`)} onFile={(f) => onUpload(client.id, 'after', f)} />
      </div>

      <p className="mb-2 mt-5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Our work</p>
      <div className="grid grid-cols-3 gap-2">
        {client.work.map((w) => (
          <div key={w.id} className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-muted">
            {w.video ? (
              <video src={w.video} muted className="absolute inset-0 h-full w-full object-cover" />
            ) : (
              <img src={w.src} alt="" className="absolute inset-0 h-full w-full object-cover" />
            )}
            <button
              type="button"
              onClick={() => onRemove(w.id)}
              disabled={isBusy(`media:${w.id}`)}
              aria-label="Remove this work item"
              className="absolute right-1.5 top-1.5 grid size-7 place-items-center rounded-full bg-background/90 text-foreground shadow-sm"
            >
              <X size={14} aria-hidden />
            </button>
          </div>
        ))}
        <label
          className={cx(
            'grid aspect-[4/3] cursor-pointer place-items-center rounded-xl border border-dashed border-border text-center text-[12px] text-muted-foreground hover:bg-muted',
            isBusy(`${client.id}:work`) && 'pointer-events-none opacity-50',
          )}
        >
          {isBusy(`${client.id}:work`) ? 'Uploading…' : '+ Add photo or video'}
          <input
            type="file"
            accept="image/*,video/*"
            multiple
            className="sr-only"
            disabled={isBusy(`${client.id}:work`)}
            onChange={(e) => {
              onUpload(client.id, 'work', e.target.files)
              e.target.value = ''
            }}
          />
        </label>
      </div>
    </Tile>
  )
}

function MediaView() {
  const [clients, setClients] = useState(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(() => new Set())

  const load = () =>
    fetch('/api/clients')
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status))
        return r.json()
      })
      .then((d) => setClients(d.clients))
      .catch(() => {
        setClients([])
        setMessage('Media needs the live site and API. It cannot be managed from a local preview.')
      })

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const isBusy = (key) => busy.has(key)

  // Runs one change, marks its key busy while it runs, then reloads the list.
  const call = async (key, url, init, okMessage) => {
    setBusy((s) => new Set(s).add(key))
    setMessage('')
    try {
      const r = await fetch(url, init)
      const data = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(data.error || `Failed (${r.status})`)
      setMessage(okMessage)
      await load()
    } catch (error) {
      setMessage(error.message)
    } finally {
      setBusy((s) => {
        const next = new Set(s)
        next.delete(key)
        return next
      })
    }
  }

  const save = (clientId, changes) =>
    call(`${clientId}:edit`, `/api/admin/clients/${encodeURIComponent(clientId)}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(changes),
    }, 'Saved')

  // Uploads files one at a time; a single-file slot takes just the first one.
  const upload = async (clientId, role, files) => {
    const list = Array.from(files ?? []).slice(0, role === 'work' ? 20 : 1)
    for (const file of list) {
      const form = new FormData()
      form.append('role', role)
      form.append('file', file)
      await call(`${clientId}:${role}`, `/api/admin/clients/${encodeURIComponent(clientId)}/media`, { method: 'POST', body: form }, `Uploaded ${file.name}`)
    }
  }

  const remove = (id) => call(`media:${id}`, `/api/admin/media/${encodeURIComponent(id)}`, { method: 'DELETE' }, 'Removed')

  if (clients === null) return <p className="text-sm text-muted-foreground">Loading media…</p>

  return (
    <>
      {message && (
        <p role="status" className="mb-3 rounded-2xl border border-border bg-card px-4 py-2.5 text-[13px]">
          {message}
        </p>
      )}
      {clients.length === 0 ? null : (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {clients.map((client) => (
            <ClientCard key={client.id} client={client} isBusy={isBusy} onSave={save} onUpload={upload} onRemove={remove} />
          ))}
        </div>
      )}
    </>
  )
}

/* ---------------------------- Shell ---------------------------- */

const TABS = [
  { id: 'leads', label: 'Leads', icon: Users },
  { id: 'media', label: 'Media', icon: ImageIcon },
]

const LogoSlot = (
  <div className="flex items-center gap-2">
    <span className="flex size-7 items-center justify-center rounded-lg bg-gold text-ink">
      <span className="text-[13px] font-bold">V</span>
    </span>
    <span className="hidden text-sm font-bold tracking-tight sm:inline">Veaura CRM</span>
  </div>
)

const SiteLink = (
  <a href="/" className="flex items-center gap-1.5 text-xs font-medium text-pearl/70 outline-none hover:text-pearl focus-visible:ring-2 focus-visible:ring-gold">
    <span className="hidden sm:inline">View site</span>
    <span aria-hidden>↗</span>
  </a>
)

export default function AdminPage() {
  const [view, setView] = useState('leads')

  return (
    <NotchNav
      items={TABS}
      activeId={view}
      onActiveChange={setView}
      position="top"
      logo={LogoSlot}
      rightContent={SiteLink}
    >
      <div className="w-full max-w-[1120px] pb-8">
        {view === 'leads' ? <LeadsView /> : <MediaView />}
      </div>
    </NotchNav>
  )
}
