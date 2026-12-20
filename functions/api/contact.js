// POST /api/contact: saves a contact-form submission as a lead in the D1 database.

const STATUSES = ['new', 'contacted', 'booked', 'proposal', 'won', 'lost']
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const clean = (v, max) => String(v ?? '').trim().slice(0, max)
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

export async function onRequestPost({ request, env }) {
  let form
  try {
    form = await request.formData()
  } catch {
    return json({ error: 'Bad request' }, 400)
  }

  // Honeypot: a hidden "website" field that people never fill in. Bots do, so pretend success.
  if (clean(form.get('website'), 200)) return json({ ok: true })

  const name = clean(form.get('name'), 120)
  const company = clean(form.get('company'), 160)
  const email = clean(form.get('email'), 200)
  const message = clean(form.get('message'), 5000)

  if (!name || !company || !EMAIL.test(email)) {
    return json({ error: 'Please fill in name, company and a valid email.' }, 400)
  }

  await env.DB.prepare(
    'INSERT INTO leads (id, created_at, name, company, email, message, status, notes, source) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
  )
    .bind(
      crypto.randomUUID(),
      new Date().toISOString(),
      name,
      company,
      email,
      message,
      STATUSES[0],
      '',
      clean(request.headers.get('referer'), 300),
    )
    .run()

  return json({ ok: true })
}
