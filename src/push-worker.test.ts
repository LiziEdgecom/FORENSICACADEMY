import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { describe, expect, it, vi } from 'vitest'

const source = readFileSync(new URL('../public/push-worker.js', import.meta.url), 'utf8')
function setup() {
  const handlers: Record<string, (event: unknown) => void> = {}
  const showNotification = vi.fn().mockResolvedValue(undefined)
  const openWindow = vi.fn().mockResolvedValue(undefined)
  runInNewContext(source, {
    self: { addEventListener: (name: string, handler: (event: unknown) => void) => { handlers[name] = handler }, registration: { showNotification }, location: { origin: 'https://academy.example' } },
    clients: { matchAll: async () => [], openWindow }, URL,
  })
  return { handlers, showNotification, openWindow }
}
describe('Push worker', () => {
  it('zobrazí upozornenie aj pre prázdny push bez súkromných údajov', async () => {
    const { handlers, showNotification } = setup()
    let task: Promise<unknown> | undefined
    handlers.push({ data: null, waitUntil: (promise: Promise<unknown>) => { task = promise } })
    await task
    expect(showNotification).toHaveBeenCalledOnce()
    expect(showNotification.mock.calls[0][1].body).toContain('60 minút')
  })
  it('poškodený payload nezabráni viditeľnému upozorneniu', async () => {
    const { handlers, showNotification } = setup()
    let task: Promise<unknown> | undefined
    handlers.push({ data: { json: () => { throw new Error('malformed') } }, waitUntil: (promise: Promise<unknown>) => { task = promise } })
    await task
    expect(showNotification).toHaveBeenCalledOnce()
  })
  it('kliknutie otvorí iba našu aplikáciu aj pri cudzej URL v dátach', async () => {
    const { handlers, openWindow } = setup()
    let task: Promise<unknown> | undefined
    handlers.notificationclick({ notification: { close: vi.fn(), data: { url: 'https://attacker.example' } }, waitUntil: (promise: Promise<unknown>) => { task = promise } })
    await task
    expect(openWindow).toHaveBeenCalledWith('https://academy.example/')
  })
})
