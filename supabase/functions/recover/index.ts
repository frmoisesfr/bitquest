const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
  'Cache-Control': 'no-store',
}
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors })
  const reply = (ok: boolean) => Response.json({ ok }, { status: ok ? 200 : 400, headers: cors })
  if (
    req.method !== 'POST' ||
    !req.headers.get('content-type')?.includes('application/json') ||
    Number(req.headers.get('content-length')) > 2048
  )
    return reply(false)
  try {
    const { alias, password, ticket } = await req.json()
    if (
      typeof alias !== 'string' ||
      !/^[a-z0-9_-]{3,18}$/.test(alias) ||
      typeof ticket !== 'string' ||
      !/^[a-f0-9-]{36}$/.test(ticket) ||
      typeof password !== 'string' ||
      password.length < 10 ||
      new TextEncoder().encode(password).length > 72
    )
      return reply(false)
    const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const url = Deno.env.get('SUPABASE_URL')!
    const headers = { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' }
    const consume = await fetch(url + '/rest/v1/rpc/bq_redeem', {
      method: 'POST',
      headers,
      body: JSON.stringify({ handle: alias, ticket }),
    })
    if (!consume.ok) return reply(false)
    const uid = await consume.json()
    if (typeof uid !== 'string' || !/^[a-f0-9-]{36}$/.test(uid)) return reply(false)
    const update = await fetch(url + '/auth/v1/admin/users/' + uid, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ password }),
    })
    await update.body?.cancel()
    return reply(update.ok)
  } catch {
    return reply(false)
  }
})
