// DELETE /api/admin/media/:id: removes one uploaded file from R2 and the database.

export async function onRequestDelete({ env, params }) {
  const row = await env.DB.prepare('SELECT r2_key FROM media WHERE id = ?').bind(params.id).first()
  if (!row) return new Response(JSON.stringify({ error: 'Not found' }), { status: 404 })

  await env.MEDIA.delete(row.r2_key)
  await env.DB.prepare('DELETE FROM media WHERE id = ?').bind(params.id).run()
  return new Response(JSON.stringify({ ok: true }), { headers: { 'content-type': 'application/json' } })
}
