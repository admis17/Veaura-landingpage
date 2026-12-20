// PATCH /api/admin/leads/:id: change a lead's status or notes.

const STATUSES = ['new', 'contacted', 'booked', 'proposal', 'won', 'lost']

export async function onRequestPatch({ request, env, params }) {
  let body
  try {
    body = await request.json()
  } catch {
    return new Response(JSON.stringify({ error: 'Bad request' }), { status: 400 })
  }

  const sets = []
  const values = []
  if (body.status !== undefined) {
    if (!STATUSES.includes(body.status)) {
      return new Response(JSON.stringify({ error: 'Unknown status' }), { status: 400 })
    }
    sets.push('status = ?')
    values.push(body.status)
  }
  if (body.notes !== undefined) {
    sets.push('notes = ?')
    values.push(String(body.notes).slice(0, 5000))
  }
  if (!sets.length) return new Response(JSON.stringify({ error: 'Nothing to update' }), { status: 400 })

  await env.DB.prepare(`UPDATE leads SET ${sets.join(', ')} WHERE id = ?`)
    .bind(...values, params.id)
    .run()

  return new Response(JSON.stringify({ ok: true }), { headers: { 'content-type': 'application/json' } })
}
