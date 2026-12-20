// PATCH /api/admin/clients/:id: rename a client or change its colour.

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

export async function onRequestPatch({ request, env, params }) {
  let body
  try {
    body = await request.json()
  } catch {
    return json({ error: 'Bad request' }, 400)
  }

  const sets = []
  const values = []
  if (body.name !== undefined) {
    const name = String(body.name).trim().slice(0, 80)
    if (!name) return json({ error: 'Name cannot be empty' }, 400)
    sets.push('name = ?')
    values.push(name)
  }
  if (body.tint !== undefined) {
    if (!/^#[0-9a-fA-F]{6}$/.test(body.tint)) return json({ error: 'Colour must be a hex value like #5A0E25' }, 400)
    sets.push('tint = ?')
    values.push(body.tint)
  }
  if (!sets.length) return json({ error: 'Nothing to update' }, 400)

  await env.DB.prepare(`UPDATE clients SET ${sets.join(', ')} WHERE id = ?`)
    .bind(...values, params.id)
    .run()
  return json({ ok: true })
}
