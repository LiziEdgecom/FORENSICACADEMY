import { useEffect, useState } from 'react'
import { Bell } from 'lucide-react'
import { supabase } from './supabase'

async function callPush(body: Record<string, unknown>) {
  if (!supabase) throw new Error('Najprv sa prihlás do aplikácie.')
  const { data, error } = await supabase.functions.invoke('study-push', { body })
  if (error || data?.error) throw new Error('Operácia sa nepodarila. Skontroluj pripojenie a skús to znova. Skúšobné upozornenie možno poslať raz za minútu.')
  return data
}
async function worker() {
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    return await Promise.race([navigator.serviceWorker.ready, new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error('Aplikácia sa ešte aktualizuje. Zavri ju, znova otvor a skús to znovu.')), 15000)
    })])
  } finally { clearTimeout(timer) }
}
export default function PushReminders() {
  const supported = 'Notification' in window && 'PushManager' in window && 'serviceWorker' in navigator
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone
  const [publicKey, setPublicKey] = useState('')
  const [enabled, setEnabled] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [permission, setPermission] = useState(supported ? Notification.permission : 'default')
  useEffect(() => {
    if (!supported) return
    let active = true
    void (async () => {
      try {
        const config = await callPush({ action: 'config' })
        if (active) setPublicKey(config.publicKey)
        const registration = await worker()
        const subscription = await registration.pushManager.getSubscription()
        if (subscription) {
          const status = await callPush({ action: 'status', endpoint: subscription.endpoint })
          if (active) setEnabled(status.enabled)
        }
      } catch { if (active) setMessage('Nastavenia upozornení sa nepodarilo načítať. Obnov stránku a skús to znova.') }
    })()
    return () => { active = false }
  }, [supported])
  const enable = async () => {
    setBusy(true); setMessage('')
    try {
      // Žiadosť musí prísť priamo z klepnutia, pred sieťovými operáciami (najmä iOS).
      const result = await Notification.requestPermission()
      setPermission(result)
      if (result !== 'granted') { setMessage('Upozornenia neboli povolené. Môžeš ich zapnúť v nastaveniach prehliadača alebo telefónu.'); return }
      const registration = await worker()
      const bytes = Uint8Array.from(atob(publicKey.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
      let subscription = await registration.pushManager.getSubscription()
      if (!subscription) subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes.buffer })
      await callPush({ action: 'subscribe', subscription: subscription.toJSON() })
      setEnabled(true); setMessage('Pripomienka je zapnutá pre toto zariadenie. Skús si poslať skúšobné upozornenie.')
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Upozornenia sa nepodarilo zapnúť.') }
    finally { setBusy(false) }
  }
  const manage = async (action: 'test' | 'unsubscribe') => {
    setBusy(true); setMessage('')
    try {
      const subscription = await (await worker()).pushManager.getSubscription()
      if (!subscription) { setEnabled(false); setMessage('Odber v tomto prehliadači chýba. Zapni pripomienky znova.'); return }
      await callPush({ action, endpoint: subscription.endpoint })
      if (action === 'unsubscribe') { await subscription.unsubscribe(); setEnabled(false); setMessage('Pripomienky na tomto zariadení sú vypnuté.') }
      else setMessage('Skúšobné upozornenie bolo odoslané. Skontroluj oznámenia telefónu; režim Nerušiť ich môže stíšiť.')
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Operácia sa nepodarila.') }
    finally { setBusy(false) }
  }
  return <section className="panel setting-card push-reminders" aria-labelledby="push-title">
    <div className="setting-heading"><div className="setting-icon"><Bell size={18}/></div><div><h2 id="push-title">Denná pripomienka štúdia</h2><p>Každý deň o 18:00 · slovenský čas · 60 minút pre tvoje vzdelanie</p></div></div>
    {ios && !standalone ? <p className="form-hint">Na iPhone otvor stránku v Safari, vyber Zdieľať → Pridať na plochu a spusti ju cez novú ikonu. Potom tu zapni pripomienky. Vyžaduje sa iOS 16.4 alebo novší.</p>
      : !supported ? <p className="form-hint">Tento prehliadač nepodporuje push upozornenia. Otvor aplikáciu v aktuálnom Chrome alebo Edge na Androide, prípadne z ikony na ploche iPhonu.</p>
      : <><p className="form-hint">{enabled && permission === 'granted' ? 'Zapnuté na tomto zariadení. Pripomienka príde aj pri zatvorenej aplikácii, keď je telefón pripojený k internetu.' : 'Povoľ upozornenia na každom zariadení, na ktorom chceš dostávať pripomienku.'}</p>
        {permission === 'denied' ? <p className="config-hint">Upozornenia sú blokované. Povoľ ich pre túto aplikáciu v nastaveniach telefónu alebo prehliadača a potom aplikáciu znova otvor.</p>
          : <div className="inline-actions">{enabled ? <><button className="primary-button" disabled={busy} onClick={() => void manage('test')}>Poslať skúšobné upozornenie</button><button className="subtle-button" disabled={busy} onClick={() => void manage('unsubscribe')}>Vypnúť na tomto zariadení</button></>
            : <button className="primary-button" disabled={busy || !publicKey} onClick={() => void enable()}>{busy ? 'Zapínam…' : 'Zapnúť pripomienky'}</button>}</div>}</>}
    {message && <p className="form-hint" role="status">{message}</p>}
  </section>
}
