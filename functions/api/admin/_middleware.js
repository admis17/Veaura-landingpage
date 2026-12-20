// Guards every /api/admin/* route. Cloudflare Access sits in front of /admin and /api/admin
// and adds the signed-in user's email to each request; without it the request is refused.

export async function onRequest({ request, env, next }) {
  // Local preview only: .dev.vars sets ADMIN_DEV_BYPASS=1. Production never has this set.
  if (env.ADMIN_DEV_BYPASS === '1') return next()

  const email = request.headers.get('Cf-Access-Authenticated-User-Email')
  if (!email) {
    return new Response(JSON.stringify({ error: 'Sign in through Cloudflare Access to use the admin.' }), {
      status: 401,
      headers: { 'content-type': 'application/json' },
    })
  }
  return next()
}
