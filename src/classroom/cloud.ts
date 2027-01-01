import { projectUrl, publishable, registrationAnon } from './public'
import { initial, migrate, refresh, type Progress } from '../core/progress'
import { validate } from '../core/storage'
import { report, validReport, type Report } from './report'

const url = import.meta.env.VITE_SUPABASE_URL ?? projectUrl
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? publishable
const anon = import.meta.env.VITE_SUPABASE_ANON ?? registrationAnon
export const enabled = !!(
  url &&
  /^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url) &&
  key?.startsWith('sb_publishable_')
)
const storeKey = 'bitquest:auth'
const client = async () => {
  const { createClient } = await import('@supabase/supabase-js')
  return createClient(url, key, {
    auth: { storage: sessionStorage, storageKey: storeKey, detectSessionInUrl: false },
  })
}
let instance: ReturnType<typeof client>
function db() {
  return (instance ??= client())
}
export async function rpc(name: string, args?: Record<string, unknown>) {
  const { data, error } = await (await db()).rpc(name, args).abortSignal(AbortSignal.timeout(15000))
  if (error) throw Error(error.code === '40001' ? 'conflict' : 'cloud')
  return data
}
export type Account = { alias: string; code: string | null; revision: number; profile: Progress | null }
export async function connect() {
  if (!enabled) return null
  try {
    if (!sessionStorage.getItem(storeKey)) return null
  } catch {
    return null
  }
  const data: Account = await rpc('bq_me')
  if (!data) throw Error('session')
  if (!data.code)
    data.profile = data.profile
      ? refresh(validate(migrate(data.profile)))
      : { ...initial(), name: data.alias }
  return data
}
export async function login(alias: string, password: string, code: string, ticket = '') {
  if (code || ticket) {
    const result = await fetch(url + '/functions/v1/' + (ticket ? 'recover' : 'register'), {
      method: 'POST',
      headers: { apikey: key, Authorization: 'Bearer ' + anon, 'Content-Type': 'application/json' },
      body: JSON.stringify({ alias, password, code, ticket }),
      signal: AbortSignal.timeout(20000),
    })
    if (!result.ok) throw Error(ticket ? 'ticket' : 'invite')
  }
  const { error } = await (
    await db()
  ).auth.signInWithPassword({ email: alias + '@bitquest.invalid', password })
  if (error) throw Error('password')
}
export async function logout() {
  try {
    await (await db()).auth.signOut({ scope: 'local' })
  } finally {
    sessionStorage.removeItem(storeKey)
    history.replaceState(null, '', location.pathname)
    location.reload()
  }
}
export async function roster() {
  const data: { alias: string; summary: Report | null }[] = await rpc('bq_class')
  const rows: Report[] = []
  let invalid = 0
  for (const { alias, summary } of data) {
    try {
      rows.push(summary ? validReport({ ...summary, alias }) : report(initial(), alias))
    } catch {
      invalid++
    }
  }
  return { rows, invalid }
}
export const rotate = async () => (await rpc('bq_rotate')) as string
export type Sync = 'saving' | 'saved' | 'conflict' | 'error'
// Only one in-flight write. Coalesce changes while a previous version is saving.
export function writer(account: Account, notify: (s: Sync) => void, save = rpc) {
  let next: Progress | undefined,
    busy = false,
    conflict = false
  return async function queue(p: Progress) {
    next = p
    if (busy || conflict) return
    busy = true
    notify('saving')
    try {
      while (next) {
        const snapshot: Progress = next
        next = undefined
        account.revision = await save('bq_save', {
          expected: account.revision,
          snapshot: validate(snapshot),
          stats: report(snapshot, account.alias),
        })
      }
      notify('saved')
    } catch (e) {
      conflict = e instanceof Error && e.message === 'conflict'
      notify(conflict ? 'conflict' : 'error')
    } finally {
      busy = false
    }
  }
}
