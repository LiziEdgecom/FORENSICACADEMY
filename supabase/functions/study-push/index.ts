import { createClient } from 'npm:@supabase/supabase-js@2.49.1'
import webpush from 'npm:web-push@3.6.7'

const origin = 'https://forensicacademytracker.vercel.app'
const cors = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Cache-Control': 'no-store' }
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: cors })
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } })
const publicKey = Deno.env.get('VAPID_PUBLIC_KEY')!
webpush.setVapidDetails('mailto:lizon.matus@gmail.com', publicKey, Deno.env.get('VAPID_PRIVATE_KEY')!)
type SubscriptionRow = { id: string; endpoint: string; p256dh: string; auth: string }
const day = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Bratislava', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
function validEndpoint(value: unknown): value is string {
  if (typeof value !== 'string' || value.length > 4096) return false
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password && !url.port && (
      url.hostname === 'fcm.googleapis.com' || url.hostname === 'updates.push.services.mozilla.com'
      || url.hostname === 'web.push.apple.com' || url.hostname.endsWith('.push.apple.com')
      || url.hostname.endsWith('.notify.windows.com'))
  } catch { return false }
}
async function send(row: SubscriptionRow, test = false) {
  if (!validEndpoint(row.endpoint)) return false
  try {
    await webpush.sendNotification({ endpoint: row.endpoint, keys: { p256dh: row.p256dh, auth: row.auth } }, JSON.stringify({ test }), { TTL: 3600, urgency: 'normal', timeout: 10000 })
    if (!test) {
      const { error } = await db.from('push_subscriptions').update({ last_sent_day: day() }).eq('id', row.id)
      if (error) throw new Error('delivery_record_failed')
    }
    return true
  } catch (error) {
    const status = (error as { statusCode?: number }).statusCode
    if (status === 404 || status === 410) await db.from('push_subscriptions').delete().eq('id', row.id)
    // Chybové objekty poskytovateľa môžu obsahovať endpoint alebo kľúče; nelogovať.
    return false
  }
}
Deno.serve(async request => {
  if (request.method === 'OPTIONS') return new Response(null, { headers: cors })
  if (request.method !== 'POST') return reply({ error: 'method_not_allowed' }, 405)
  try {
    const raw = await request.text()
    if (raw.length > 16000) return reply({ error: 'invalid_request' }, 413)
    const body = JSON.parse(raw)
    if (body.action === 'config') return reply({ publicKey, time: '18:00', timezone: 'Europe/Bratislava' })
    if (body.action === 'cron') {
      const expected = Deno.env.get('STUDY_PUSH_CRON_SECRET')
      if (!expected || request.headers.get('x-cron-secret') !== expected) return reply({ error: 'unauthorized' }, 401)
      const { data, error } = await db.rpc('claim_study_reminders')
      if (error) return reply({ error: 'schedule_failed' }, 500)
      const results = await Promise.all((data as SubscriptionRow[]).map(row => send(row)))
      return reply({ attempted: results.length, sent: results.filter(Boolean).length })
    }
    const token = request.headers.get('Authorization')?.replace(/^Bearer /i, '')
    if (!token) return reply({ error: 'unauthorized' }, 401)
    const { data: { user }, error: authError } = await db.auth.getUser(token)
    if (authError || !user) return reply({ error: 'unauthorized' }, 401)
    if (body.action === 'subscribe') {
      const subscription = body.subscription
      if (!validEndpoint(subscription?.endpoint) || !/^[A-Za-z0-9_-]{80,100}$/.test(subscription?.keys?.p256dh ?? '') || !/^[A-Za-z0-9_-]{20,30}$/.test(subscription?.keys?.auth ?? '')) return reply({ error: 'invalid_subscription' }, 400)
      const { error } = await db.from('push_subscriptions').upsert({ user_id: user.id, endpoint: subscription.endpoint, p256dh: subscription.keys.p256dh, auth: subscription.keys.auth }, { onConflict: 'endpoint' })
      return error ? reply({ error: 'save_failed' }, 500) : reply({ enabled: true })
    }
    if (!validEndpoint(body.endpoint)) return reply({ error: 'invalid_subscription' }, 400)
    const query = () => db.from('push_subscriptions').select('*').eq('user_id', user.id).eq('endpoint', body.endpoint).maybeSingle()
    if (body.action === 'status') {
      const { data, error } = await query()
      return error ? reply({ error: 'status_failed' }, 500) : reply({ enabled: !!data })
    }
    if (body.action === 'unsubscribe') {
      const { error } = await db.from('push_subscriptions').delete().eq('user_id', user.id).eq('endpoint', body.endpoint)
      return error ? reply({ error: 'save_failed' }, 500) : reply({ enabled: false })
    }
    if (body.action === 'test') {
      const { data, error } = await db.from('push_subscriptions').update({ last_test_at: new Date().toISOString() }).eq('user_id', user.id).eq('endpoint', body.endpoint).or(`last_test_at.is.null,last_test_at.lt.${new Date(Date.now() - 60000).toISOString()}`).select().maybeSingle()
      if (error) return reply({ error: 'test_failed' }, 500)
      if (!data) return reply({ error: 'wait_before_test' }, 429)
      return await send(data, true) ? reply({ sent: true }) : reply({ error: 'delivery_failed' }, 502)
    }
    return reply({ error: 'invalid_action' }, 400)
  } catch { return reply({ error: 'request_failed' }, 500) }
})
