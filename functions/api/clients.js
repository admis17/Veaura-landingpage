// GET /api/clients: the gallery's clients with their logo, before/after and work. Public.

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-cache' } })

export async function onRequestGet({ env }) {
  const { results: clients } = await env.DB.prepare('SELECT id, name, tint FROM clients ORDER BY position').all()
  const { results: media } = await env.DB.prepare(
    'SELECT id, client_id, role, kind, r2_key FROM media ORDER BY created_at',
  ).all()

  const out = clients.map((c) => ({ ...c, logo: null, before: null, after: null, work: [] }))
  const byId = Object.fromEntries(out.map((c) => [c.id, c]))

  for (const m of media) {
    const client = byId[m.client_id]
    if (!client) continue
    const url = `/api/media/${encodeURIComponent(m.r2_key)}`
    if (m.role === 'work') {
      client.work.push({ id: m.id, label: 'Work', [m.kind === 'video' ? 'video' : 'src']: url })
    } else {
      client[m.role] = url
    }
  }

  return json({ clients: out })
}
