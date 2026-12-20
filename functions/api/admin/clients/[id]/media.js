// POST /api/admin/clients/:id/media: uploads a photo or video for one client.
// role = logo | before | after | work. logo, before and after hold one file each, so a new upload replaces the old one.

const ROLES = ['logo', 'before', 'after', 'work']
const MAX_BYTES = 100 * 1024 * 1024

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

export async function onRequestPost({ request, env, params }) {
  let form
  try {
    form = await request.formData()
  } catch {
    return json({ error: 'Bad request' }, 400)
  }

  const role = String(form.get('role') ?? '')
  const file = form.get('file')
  if (!ROLES.includes(role)) return json({ error: 'Unknown role' }, 400)
  if (!file || typeof file === 'string') return json({ error: 'Choose a file to upload' }, 400)

  const type = file.type || ''
  const kind = type.startsWith('image/') ? 'image' : type.startsWith('video/') ? 'video' : null
  if (!kind) return json({ error: 'Only images and videos can be uploaded' }, 415)
  if (role !== 'work' && kind !== 'image') return json({ error: 'Logo, before and after must be images' }, 415)
  if (file.size > MAX_BYTES) return json({ error: 'File is larger than 100 MB' }, 413)

  const client = await env.DB.prepare('SELECT id FROM clients WHERE id = ?').bind(params.id).first()
  if (!client) return json({ error: 'Client not found' }, 404)

  // Single-file roles: remove the previous file first.
  if (role !== 'work') {
    const { results: old } = await env.DB.prepare('SELECT id, r2_key FROM media WHERE client_id = ? AND role = ?')
      .bind(params.id, role)
      .all()
    for (const row of old) {
      await env.MEDIA.delete(row.r2_key)
      await env.DB.prepare('DELETE FROM media WHERE id = ?').bind(row.id).run()
    }
  }

  const id = crypto.randomUUID()
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-80) || 'file'
  const key = `${id}-${safeName}`

  await env.MEDIA.put(key, file.stream(), { httpMetadata: { contentType: type } })
  await env.DB.prepare(
    'INSERT INTO media (id, client_id, role, kind, r2_key, content_type, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
  )
    .bind(id, params.id, role, kind, key, type, new Date().toISOString())
    .run()

  return json({ ok: true, id })
}
