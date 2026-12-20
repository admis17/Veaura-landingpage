// GET /api/media/:key: serves one uploaded photo or video from R2. Public, cached by the browser.

export async function onRequestGet({ env, params }) {
  const object = await env.MEDIA.get(params.key)
  if (!object) return new Response('Not found', { status: 404 })

  const headers = new Headers()
  object.writeHttpMetadata(headers)
  headers.set('cache-control', 'public, max-age=3600')
  headers.set('etag', object.httpEtag)
  return new Response(object.body, { headers })
}
