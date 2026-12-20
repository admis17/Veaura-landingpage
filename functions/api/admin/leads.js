// GET /api/admin/leads: every lead, newest first.

export async function onRequestGet({ env }) {
  const { results } = await env.DB.prepare(
    'SELECT id, created_at, name, company, email, message, status, notes, source FROM leads ORDER BY created_at DESC LIMIT 1000',
  ).all()
  return new Response(JSON.stringify({ leads: results }), { headers: { 'content-type': 'application/json' } })
}
