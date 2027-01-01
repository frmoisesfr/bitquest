// Invitations are checked and consumed inside the same transaction as the Auth user.
const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Cache-Control': 'no-store',
}
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers })
  const reply = (status: number) => Response.json({ ok: status === 201 }, { headers, status })
  if (
    req.method !== 'POST' ||
    !req.headers.get('content-type')?.includes('application/json') ||
    Number(req.headers.get('content-length')) > 2048
  )
    return reply(400)
  try {
    const { alias, password, code } = await req.json()
    if (
      typeof alias !== 'string' ||
      !/^[a-z0-9_-]{3,18}$/.test(alias) ||
      typeof code !== 'string' ||
      !/^([a-f0-9]{12}|[a-f0-9]{32})$/.test(code) ||
      typeof password !== 'string' ||
      password.length < 10 ||
      new TextEncoder().encode(password).length > 72
    )
      return reply(400)
    const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const result = await fetch(Deno.env.get('SUPABASE_URL') + '/auth/v1/admin/users', {
      method: 'POST',
      headers: { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: alias + '@bitquest.invalid',
        email_confirm: true,
        password,
        app_metadata: { bq_invite: code },
      }),
    })
    await result.body?.cancel()
    return reply(result.ok ? 201 : 400)
  } catch {
    return reply(400)
  }
})
