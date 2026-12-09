import { useEffect, useMemo, useRef, useState } from 'react'
import { Activity, BookOpen, Check, ChevronDown, ChevronRight, Clock3, Download, FileText, Flame, FolderOpen, GraduationCap, LayoutDashboard, Menu, Pause, Play, Plus, Search, Shield, Target, TimerReset, Trash2, Upload, X } from 'lucide-react'
import type { Lesson, Section } from './data'
import { initialRoadmap, navItems } from './data'
import { supabase } from './supabase'
import PushReminders from './PushReminders'

type Session = { id: string; startedAt: string; duration: number; lesson: string; note: string }
type Note = { id: string; text: string; createdAt: string; lesson: string }
const read = <T,>(key: string, fallback: T): T => { try { const raw = localStorage.getItem(`fa27-${key}`); return raw ? JSON.parse(raw) as T : fallback } catch { return fallback } }
const save = (key: string, value: unknown) => localStorage.setItem(`fa27-${key}`, JSON.stringify(value))
const fmt = (seconds: number) => `${String(Math.floor(seconds / 3600)).padStart(2, '0')}:${String(Math.floor(seconds / 60) % 60).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
const slug = () => Math.random().toString(36).slice(2, 9)

export default function App() {
  const [page, setPage] = useState('Prehľad')
  const [roadmap, setRoadmap] = useState<Section[]>(() => read('roadmap', initialRoadmap))
  const [sessions, setSessions] = useState<Session[]>(() => read('sessions', []))
  const [notes, setNotes] = useState<Note[]>(() => read('notes', []))
  const [runningSince, setRunningSince] = useState<number | null>(() => { const x = localStorage.getItem('fa27-running'); return x ? Number(x) : null })
  const [now, setNow] = useState(Date.now())
  const [expanded, setExpanded] = useState<string[]>(['forensics'])
  const [query, setQuery] = useState('')
  const [draft, setDraft] = useState('')
  const [selectedLesson, setSelectedLesson] = useState('Zásady digitálnej forenziky')
  const [menuOpen, setMenuOpen] = useState(false)
  const [authEmail, setAuthEmail] = useState(() => localStorage.getItem('fa27-auth-email') ?? '')
  const [authPassword, setAuthPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [recoveryMode, setRecoveryMode] = useState(() => new URLSearchParams(window.location.hash.slice(1)).get('type') === 'recovery' || new URLSearchParams(window.location.search).has('code'))
  const [recoveryReady, setRecoveryReady] = useState(false)
  const recoveryExpected = useRef(recoveryMode)
  const [authMessage, setAuthMessage] = useState('')
  const [authBusy, setAuthBusy] = useState(false)
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [authReady, setAuthReady] = useState(!supabase)
  const [toast, setToast] = useState('')

  useEffect(() => { save('roadmap', roadmap) }, [roadmap])
  useEffect(() => { save('sessions', sessions) }, [sessions])
  useEffect(() => { save('notes', notes) }, [notes])
  useEffect(() => { if (!runningSince) return; const id = window.setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id) }, [runningSince])
  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1))
    if (params.get('type') === 'recovery') setRecoveryMode(true)
    const errorCode = params.get('error_code')
    if (!params.has('error') && !errorCode) return

    const savedEmail = localStorage.getItem('fa27-auth-email')
    if (savedEmail) setAuthEmail(savedEmail)
    setAuthMessage(errorCode === 'otp_expired'
      ? 'Tento prihlasovací odkaz už bol použitý alebo vypršal. Zadaj e-mail a pošli si nový odkaz; otvor iba ten najnovší.'
      : 'Supabase odmietol prihlasovací odkaz. Pošli si nový odkaz a skús ho otvoriť znova.')
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}`)
  }, [])
  useEffect(() => {
    if (!supabase) return
    let active = true
    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return
      if (error) setAuthMessage('Pri overovaní prihlásenia nastala chyba. Obnov stránku a skús to znova.')
      setUserEmail(data.session?.user.email ?? null)
      if (recoveryExpected.current) setRecoveryReady(true)
      if (data.session?.user.email) localStorage.removeItem('fa27-auth-email')
      setAuthReady(true)
    }).catch(() => { if (active) setAuthReady(true) })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') { setRecoveryMode(true); setRecoveryReady(true) }
      setUserEmail(session?.user.email ?? null)
      if (session?.user.email) localStorage.removeItem('fa27-auth-email')
      setAuthReady(true)
    })
    return () => { active = false; subscription.unsubscribe() }
  }, [])
  useEffect(() => { if (toast) { const id = window.setTimeout(() => setToast(''), 2600); return () => clearTimeout(id) } }, [toast])

  const lessons = roadmap.flatMap(section => section.lessons)
  const allMinutes = sessions.reduce((sum, item) => sum + item.duration, 0)
  const todayMinutes = sessions.filter(item => new Date(item.startedAt).toDateString() === new Date().toDateString()).reduce((sum, item) => sum + item.duration, 0) + (runningSince ? Math.floor((now - runningSince) / 60000) : 0)
  const completed = lessons.filter(item => item.status === 'done').length
  const progress = lessons.length ? Math.round(completed / lessons.length * 100) : 0
  const elapsed = runningSince ? Math.floor((now - runningSince) / 1000) : 0
  const recent = [...sessions].sort((a, b) => b.startedAt.localeCompare(a.startedAt)).slice(0, 4)
  const filteredNotes = useMemo(() => notes.filter(n => `${n.text} ${n.lesson}`.toLowerCase().includes(query.toLowerCase())), [notes, query])

  const toggleTimer = () => {
    if (runningSince) {
      const duration = Math.max(1, Math.round((Date.now() - runningSince) / 60000))
      setSessions(current => [{ id: slug(), startedAt: new Date(runningSince).toISOString(), duration, lesson: selectedLesson, note: '' }, ...current])
      setRunningSince(null); localStorage.removeItem('fa27-running'); setToast(`Relácia uložená · ${duration} min`)
    } else { const stamp = Date.now(); setRunningSince(stamp); localStorage.setItem('fa27-running', String(stamp)); setNow(stamp) }
  }
  const markLesson = (id: string) => setRoadmap(old => old.map(s => ({ ...s, lessons: s.lessons.map(l => l.id === id ? { ...l, status: l.status === 'done' ? 'planned' : 'done' } : l) })))
  const addLesson = (sectionId: string) => { const title = window.prompt('Názov novej lekcie'); if (!title?.trim()) return; setRoadmap(old => old.map(s => s.id === sectionId ? { ...s, lessons: [...s.lessons, { id: slug(), title: title.trim(), description: 'Nová vlastná lekcia.', minutes: 60, status: 'planned', priority: s.lessons.length + 1 }] } : s)); setToast('Lekcia bola pridaná') }
  const addSection = () => { const title = window.prompt('Názov novej oblasti'); if (!title?.trim()) return; setRoadmap(old => [...old, { id: slug(), title: title.trim(), description: 'Vlastná študijná oblasť.', lessons: [] }]); setToast('Oblasť bola pridaná') }
  const addNote = () => { if (!draft.trim()) return; setNotes(n => [{ id: slug(), text: draft.trim(), createdAt: new Date().toISOString(), lesson: selectedLesson }, ...n]); setDraft(''); setToast('Poznámka uložená') }
  const exportJson = () => { const blob = new Blob([JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), roadmap, sessions, notes }, null, 2)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'forensic-academy-zaloha.json'; a.click(); URL.revokeObjectURL(a.href) }
  const importJson = async (file?: File) => { if (!file) return; try { const data = JSON.parse(await file.text()) as { roadmap?: Section[]; sessions?: Session[]; notes?: Note[] }; if (!Array.isArray(data.roadmap) || !Array.isArray(data.sessions) || !Array.isArray(data.notes)) throw new Error('Neplatný formát'); if (!window.confirm('Import zlúči nové záznamy s existujúcimi. Pokračovať?')) return; setRoadmap(old => [...old, ...data.roadmap!.filter(s => !old.some(x => x.id === s.id))]); setSessions(old => [...data.sessions!.filter(s => !old.some(x => x.id === s.id)), ...old]); setNotes(old => [...data.notes!.filter(n => !old.some(x => x.id === n.id)), ...old]); setToast('Záloha bola importovaná') } catch { setToast('Import zlyhal: súbor nemá platný formát') } }
  const exportCsv = () => { const rows = [['Dátum', 'Lekcia', 'Minúty'], ...sessions.map(s => [new Date(s.startedAt).toLocaleDateString('sk-SK'), s.lesson, String(s.duration)])]; const csv = '\ufeff' + rows.map(row => row.map(cell => `"${cell.replaceAll('"', '""')}"`).join(';')).join('\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'studijne-relacie.csv'; a.click(); URL.revokeObjectURL(a.href) }
  const signIn = async () => {
    const client = supabase
    if (!client) return
    const email = authEmail.trim()
    localStorage.setItem('fa27-auth-email', email)
    setAuthBusy(true)
    try {
      const { error } = await client.auth.signInWithPassword({ email, password: authPassword })
      if (error) {
        const detail = error.message.toLowerCase()
        const code = error.code?.toLowerCase() ?? ''
        const isInvalidCredentials = code.includes('invalid_credentials') || detail.includes('invalid login credentials')
        const isUnconfirmed = code.includes('email_not_confirmed') || detail.includes('email not confirmed')
        const isRateLimited = error.status === 429 || code.includes('rate_limit') || detail.includes('too many requests')
        setAuthMessage(isInvalidCredentials
          ? 'Supabase odmietol e-mail alebo heslo. Skontroluj, že heslo bolo uložené pri tomto účte a že sa prihlasuješ správnym e-mailom.'
          : isUnconfirmed
            ? 'E-mail ešte nie je potvrdený. V Supabase otvor Authentication → Users, vyber účet a potvrď e-mail.'
            : isRateLimited
              ? 'Supabase dočasne obmedzil prihlasovanie po viacerých pokusoch. Počkaj chvíľu a skús to raz znova.'
              : `Supabase prihlásenie odmietol${error.status ? ` (HTTP ${error.status})` : ''}${error.code ? ` [${error.code}]` : ''}: ${error.message}`)
      } else setAuthMessage('')
    } catch {
      setAuthMessage('Supabase sa nepodarilo kontaktovať. Skontroluj internetové pripojenie a skús to znova.')
    } finally {
      setAuthBusy(false)
    }
  }
  const sendPasswordReset = async () => {
    const client = supabase
    const email = authEmail.trim()
    if (!client || !email.includes('@')) return
    localStorage.setItem('fa27-auth-email', email)
    setAuthBusy(true)
    try {
      const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin })
      if (error) {
        const detail = error.message.toLowerCase()
        const code = error.code?.toLowerCase() ?? ''
        setAuthMessage(error.status === 429 || code.includes('rate_limit') || detail.includes('rate limit') || detail.includes('too many')
          ? 'Supabase dosiahol limit odosielania e-mailov. Predvolený odosielateľ povoľuje iba 2 e-maily za hodinu pre celý projekt. Počkaj aspoň hodinu od posledného e-mailu a skús to iba raz.'
          : code.includes('email_address_not_authorized') || detail.includes('email address not authorized')
            ? 'Predvolený odosielateľ Supabase posiela iba na e-mailové adresy členov tímu projektu. Pre iné adresy treba nastaviť vlastný SMTP.'
            : `Supabase e-mail neodoslal${error.status ? ` (HTTP ${error.status})` : ''}${error.code ? ` [${error.code}]` : ''}: ${error.message}`)
      } else setAuthMessage('Poslali sme e-mail na nastavenie nového hesla. Otvor najnovšiu správu a pokračuj cez odkaz.')
    } catch {
      setAuthMessage('Supabase sa nepodarilo kontaktovať. Skús to znova.')
    } finally {
      setAuthBusy(false)
    }
  }
  const updatePassword = async () => {
    if (!supabase || newPassword.length < 8) {
      setAuthMessage('Heslo musí mať aspoň 8 znakov.')
      return
    }
    if (!userEmail) {
      setAuthMessage('Odkaz na obnovu už nie je platný alebo neotvoril reláciu. Požiadaj o nový odkaz a otvor ho iba raz.')
      return
    }
    setAuthBusy(true)
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword })
      if (error) {
        const detail = error.message.toLowerCase()
        setAuthMessage(detail.includes('session missing') || detail.includes('session not found')
          ? 'Odkaz na obnovu sa otvoril bez platnej relácie. Požiadaj o nový odkaz a otvor ho iba raz v tom istom prehliadači.'
          : detail.includes('different')
            ? 'Zadaj nové heslo, ktoré si doteraz nepoužil.'
            : detail.includes('weak') || detail.includes('short')
              ? 'Heslo je príliš slabé alebo krátke. Skús dlhšie heslo s aspoň 8 znakmi.'
              : `Supabase heslo neuložil: ${error.message}`)
      }
      else {
        setAuthMessage('Heslo je nastavené. Si prihlásený.')
        setRecoveryMode(false)
        setNewPassword('')
      }
    } catch {
      setAuthMessage('Supabase sa nepodarilo kontaktovať. Skús to znova.')
    } finally {
      setAuthBusy(false)
    }
  }

  if (!authReady) return <main className="auth-screen"><section className="auth-card"><div className="brand-mark"><Shield size={22}/></div><p>Overujem zabezpečené prihlásenie…</p></section></main>
  if (!supabase || !userEmail || recoveryMode) return <main className="auth-screen"><section className="auth-card" aria-labelledby="auth-title"><div className="brand-mark"><Shield size={22}/></div><div className="eyebrow"><span className="live-dot"/> SÚKROMNÝ PRACOVNÝ PRIESTOR</div><h1 id="auth-title">Forensic <em>Academy</em></h1><p>{!supabase ? 'Prihlasovanie momentálne nie je dostupné. Konfigurácia Supabase chýba.' : recoveryMode ? 'Nastav si heslo k svojmu účtu.' : 'Prihlás sa do svojho súkromného účtu.'}</p>{supabase && <>
    {recoveryMode && !recoveryReady ? <p className="form-hint" role="status">Overujem odkaz na obnovu hesla…</p>
    : recoveryMode && !userEmail ? <><p className="form-hint" role="alert">Odkaz na obnovu už nie je platný alebo neotvoril reláciu.</p><label className="form-label">E-MAIL<input type="email" autoComplete="email" value={authEmail} onChange={e => setAuthEmail(e.target.value)} placeholder="meno@example.sk"/></label><button className="primary-button auth-submit" disabled={authBusy || !authEmail.includes('@')} onClick={() => void sendPasswordReset()}>{authBusy ? 'Odosielam…' : 'Poslať nový odkaz na obnovu'}</button></>
    : recoveryMode ? <><label className="form-label">NOVÉ HESLO<input type="password" autoComplete="new-password" value={newPassword} onChange={e => setNewPassword(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !authBusy) void updatePassword() }} placeholder="Aspoň 8 znakov"/></label><button className="primary-button auth-submit" disabled={authBusy || newPassword.length < 8} onClick={() => void updatePassword()}>{authBusy ? 'Ukladám…' : 'Nastaviť heslo'}</button></>
    : <><label className="form-label">E-MAIL<input type="email" autoComplete="email" value={authEmail} onChange={e => setAuthEmail(e.target.value)} placeholder="meno@example.sk"/></label><label className="form-label">HESLO<input type="password" autoComplete="current-password" value={authPassword} onChange={e => setAuthPassword(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !authBusy && authEmail.includes('@') && authPassword) void signIn() }} placeholder="Tvoje heslo"/></label><button className="primary-button auth-submit" disabled={authBusy || !authEmail.includes('@') || !authPassword} onClick={() => void signIn()}>{authBusy ? 'Prihlasujem…' : 'Prihlásiť sa'}</button><button type="button" className="auth-reset-button" disabled={authBusy || !authEmail.includes('@')} onClick={() => void sendPasswordReset()}>Zabudnuté heslo? Poslať odkaz na nastavenie</button></>}
    {authMessage && <p className="form-hint" role="status">{authMessage}</p>}<p className="auth-footnote">Prístup je dostupný iba pre vopred vytvorený účet. Odkaz na obnovu použi na nastavenie alebo zmenu hesla.</p></>}</section></main>

  const iconFor = (item: string) => ({ 'Prehľad': LayoutDashboard, 'Roadmapa': BookOpen, 'Študijný denník': Clock3, 'Poznámky': FileText, 'Nastavenia': Target }[item] ?? LayoutDashboard)
  const nav = (mobile = false) => <>{navItems.map(item => { const Icon = iconFor(item); return <button key={item} className={`nav-item ${page === item ? 'active' : ''} ${mobile ? 'mobile-nav-item' : ''}`} onClick={() => { setPage(item); setMenuOpen(false) }}><Icon size={18}/><span>{item}</span>{item === 'Roadmapa' && <span className="nav-count">{lessons.length}</span>}</button> })}</>

  return <div className="app-shell">
    <aside className="sidebar"><div className="brand"><div className="brand-mark"><Shield size={22}/></div><div><strong>FORENSIC</strong><span>ACADEMY <i>2027</i></span></div></div><div className="nav-label">PRACOVNÝ PRIESTOR</div><nav>{nav()}</nav><div className="sidebar-bottom"><div className="focus-card"><div className="focus-top"><span className="live-dot"/> <span>AKTUÁLNY CIEĽ</span></div><strong>Digitálna forenzika</strong><small>Plán štúdia · 2027</small><div className="focus-progress"><span style={{ width: `${progress}%` }}/></div><div className="focus-foot"><span>Ročný plán</span><span>{progress}%</span></div></div><div className="profile"><div className="avatar">{userEmail ? userEmail[0].toUpperCase() : 'FA'}</div><div className="profile-copy"><strong>{userEmail ? userEmail.split('@')[0] : 'Osobný profil'}</strong><span>{userEmail ? 'Synchronizovaný účet' : 'Lokálny režim'}</span></div><span className="online-dot"/></div></div></aside>
    <main className="main"><header className="topbar"><button className="mobile-menu icon-button" onClick={() => setMenuOpen(v => !v)} aria-label="Otvoriť navigáciu">{menuOpen ? <X size={20}/> : <Menu size={20}/>}</button><div className="breadcrumbs">Workspace <ChevronRight size={14}/> <strong>{page}</strong></div><div className="top-actions"><span className="today-label">{new Intl.DateTimeFormat('sk-SK', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())}</span><div className="secure-tag"><span className="live-dot"/> SÚKROMNÝ PRIESTOR</div><button className={`timer-button ${runningSince ? 'timer-on' : ''}`} onClick={toggleTimer}>{runningSince ? <Pause size={15}/> : <Play size={15} fill="currentColor"/>}{runningSince ? fmt(elapsed) : 'Spustiť štúdium'}</button></div></header>
      {menuOpen && <div className="mobile-menu-panel">{nav()}</div>}
      <div className="content">
        {(page === 'Prehľad' || page === 'Nastavenia') && <PushReminders key={userEmail}/>}
        {page === 'Prehľad' && <>
          <div className="page-heading"><div><div className="eyebrow"><span className="live-dot"/> OSOBNÝ VZDELÁVACÍ PLÁN</div><h1>Pokračuj vo svojom <em>vyšetrovaní.</em></h1><p>Tvoj prehľad štúdia a najbližší krok k digitálnej forenzike.</p></div><button className="date-chip"><Target size={15}/> Štart plánu · 4. jan 2027</button></div>
          <section className="stat-grid"><article className="stat-card"><div className="stat-label">CELKOVÝ PROGRES <Activity size={16}/></div><div className="stat-value">{progress}<span>%</span></div><div className="progress-track"><i style={{ width: `${progress}%` }}/></div><div className="stat-foot">{completed} z {lessons.length} lekcií dokončených</div></article><article className="stat-card"><div className="stat-label">ODŠTUDOVANÝ ČAS <Clock3 size={16}/></div><div className="stat-value">{(allMinutes / 60).toFixed(1)}<span> h</span></div><div className="stat-foot"><span className="stat-dot cyan"/> Spolu v študijnom denníku</div></article><article className="stat-card"><div className="stat-label">DENNÝ CIEĽ <Target size={16}/></div><div className="stat-value">{Math.min(todayMinutes, 60)}<span> / 60 min</span></div><div className="progress-track"><i style={{ width: `${Math.min(100, todayMinutes / 60 * 100)}%` }}/></div><div className="stat-foot">{todayMinutes >= 60 ? 'Denný cieľ splnený' : `Ešte ${60 - todayMinutes} min do dnešného cieľa`}</div></article><article className="stat-card"><div className="stat-label">TÝŽDENNÝ CIEĽ <Flame size={16}/></div><div className="stat-value">{(allMinutes / 60).toFixed(1)}<span> / 7 h</span></div><div className="progress-track"><i style={{ width: `${Math.min(100, allMinutes / 420 * 100)}%` }}/></div><div className="stat-foot">Ročný cieľ · 365 hodín</div></article></section>
          <section className="dashboard-grid"><article className="panel next-panel"><div className="panel-header"><div><div className="eyebrow">ODPORÚČANÝ ĎALŠÍ KROK</div><h2>Pokračuj v štúdiu</h2></div><span className="pill pill-progress">ROZPRACOVANÉ</span></div><div className="lesson-feature"><div className="lesson-icon"><Shield size={21}/></div><div><div className="lesson-category">DIGITÁLNA FORENZIKA <span>·</span> ZÁKLADY</div><h3>Zásady digitálnej forenziky</h3><p>Integrita dôkazov, dokumentácia, opakovateľnosť a reťazec zaistenia.</p><div className="lesson-meta"><span><Clock3 size={14}/> 60 min</span><span><BookOpen size={14}/> Základná úroveň</span></div></div></div><div className="lesson-actions"><button className="primary-button" onClick={() => { setSelectedLesson('Zásady digitálnej forenziky'); setPage('Študijný denník'); if (!runningSince) toggleTimer() }}><Play size={15} fill="currentColor"/> {runningSince ? 'Pokračovať v relácii' : 'Začať lekciu'}</button><button className="subtle-button" onClick={() => setPage('Roadmapa')}>Zobraziť roadmapu <ChevronRight size={15}/></button></div></article>
            <article className="panel activity-panel"><div className="panel-header"><div><div className="eyebrow">TVOJA HISTÓRIA</div><h2>Posledná aktivita</h2></div><button className="text-button" onClick={() => setPage('Študijný denník')}>Všetko <ChevronRight size={14}/></button></div>{recent.length === 0 ? <div className="empty-activity"><div className="empty-icon"><Clock3 size={18}/></div><strong>Tu sa objaví tvoja história</strong><span>Spusti časovač a prvá relácia sa uloží sem.</span></div> : <div className="activity-list">{recent.map(s => <div className="activity-row" key={s.id}><div className="activity-mark"><Check size={14}/></div><div className="activity-copy"><strong>{s.lesson}</strong><span>{new Date(s.startedAt).toLocaleDateString('sk-SK', { day: 'numeric', month: 'short' })} · študijná relácia</span></div><b>{s.duration} min</b></div>)}</div>}</article>
          </section>
          <section className="lower-grid"><article className="panel roadmap-panel"><div className="panel-header"><div><div className="eyebrow">TVÔJ PLÁN 2027</div><h2>Študijná roadmapa</h2></div><button className="text-button" onClick={() => setPage('Roadmapa')}>Všetky oblasti <ChevronRight size={14}/></button></div><div className="roadmap-summary"><div className="summary-number">{roadmap.length.toString().padStart(2, '0')}<span> oblastí</span></div><div className="summary-divider"/><div className="summary-number">{lessons.length.toString().padStart(2, '0')}<span> lekcií</span></div><div className="summary-divider"/><div className="summary-number">{lessons.filter(l => l.status === 'in-progress').length.toString().padStart(2, '0')}<span> rozpracované</span></div></div>{roadmap.slice(0, 3).map((s, i) => <div className="roadmap-row" key={s.id}><div className="roadmap-index">0{i + 1}</div><div className="roadmap-info"><strong>{s.title}</strong><span>{s.lessons.length} lekcií · {s.lessons.filter(l => l.status === 'done').length} dokončených</span></div><div className="mini-track"><i style={{ width: `${s.lessons.length ? s.lessons.filter(l => l.status === 'done').length / s.lessons.length * 100 : 0}%` }}/></div><ChevronRight size={15}/></div>)}</article><article className="panel milestones-panel"><div className="panel-header"><div><div className="eyebrow">KARIÉRNY SMER</div><h2>Najbližšie míľniky</h2></div><GraduationCap size={19} className="muted-icon"/></div><div className="milestone"><div className="milestone-dot current"/><div><strong>Začiatok študijného plánu</strong><span>4. január 2027</span></div><span className="milestone-status">PLÁN</span></div><div className="milestone"><div className="milestone-dot"/><div><strong>Základy digitálnej forenziky</strong><span>Odporúčaný prvý míľnik</span></div><span className="milestone-status">ĎALEJ</span></div><div className="milestone"><div className="milestone-dot"/><div><strong>Prvý vlastný praktický prípad</strong><span>Po osvojení základných princípov</span></div><span className="milestone-status">NESKÔR</span></div></article></section>
        </>}
        {page === 'Roadmapa' && <><div className="page-heading"><div><div className="eyebrow"><span className="live-dot"/> ŠTUDIJNÝ PLÁN</div><h1>Študijná <em>roadmapa.</em></h1><p>Upraviteľný plán sa ukladá v tomto zariadení. Pridávaj oblasti a lekcie podľa svojho tempa.</p></div><button className="primary-button" onClick={addSection}><Plus size={16}/> Pridať oblasť</button></div><div className="panel roadmap-full">{roadmap.map((section, ix) => { const open = expanded.includes(section.id); const done = section.lessons.filter(l => l.status === 'done').length; return <div className="section-block" key={section.id}><button className="section-heading" onClick={() => setExpanded(old => open ? old.filter(x => x !== section.id) : [...old, section.id])}><div className="section-num">{String(ix + 1).padStart(2, '0')}</div><div className="section-title"><strong>{section.title}</strong><span>{section.description}</span></div><div className="section-progress"><span>{done}/{section.lessons.length}</span><div className="mini-track"><i style={{ width: `${section.lessons.length ? done / section.lessons.length * 100 : 0}%` }}/></div></div>{open ? <ChevronDown size={17}/> : <ChevronRight size={17}/>}</button>{open && <div className="section-lessons">{section.lessons.map((lesson: Lesson) => <div className="lesson-row" key={lesson.id}><button className={`check-button ${lesson.status === 'done' ? 'checked' : ''}`} onClick={() => markLesson(lesson.id)} aria-label="Zmeniť stav lekcie">{lesson.status === 'done' && <Check size={13}/>}</button><div className="lesson-row-copy"><strong>{lesson.title}</strong><span>{lesson.description}</span></div><span className={`status-label ${lesson.status}`}>{lesson.status === 'done' ? 'Dokončené' : lesson.status === 'in-progress' ? 'Rozpracované' : 'Naplánované'}</span><span className="lesson-duration"><Clock3 size={13}/> {lesson.minutes} min</span></div>)}<button className="add-lesson" onClick={() => addLesson(section.id)}><Plus size={14}/> Pridať lekciu</button></div>}</div> })}</div></>}
        {page === 'Študijný denník' && <><div className="page-heading"><div><div className="eyebrow"><span className="live-dot"/> ŠTUDIJNÝ DENNÍK</div><h1>Každý krok sa <em>počíta.</em></h1><p>Relácie sa ukladajú podľa časových pečiatok, takže časovač funguje aj pri zamknutom telefóne.</p></div><button className="subtle-button" onClick={exportCsv}><Download size={15}/> Exportovať CSV</button></div><div className="journal-grid"><article className="panel timer-panel"><div className="eyebrow">{runningSince ? 'PREBIEHA ŠTUDIJNÁ RELÁCIA' : 'PRIPRAVENÝ NA ŠTÚDIUM'}</div><div className={`timer-display ${runningSince ? 'is-running' : ''}`}>{fmt(elapsed)}</div><div className="timer-caption">{runningSince ? 'Čas sa počíta od uloženého začiatku relácie.' : 'Vyber lekciu a spusti časovač.'}</div><label className="form-label">ŠTUDIJNÁ LEKCIA<select value={selectedLesson} onChange={e => setSelectedLesson(e.target.value)}>{lessons.map(l => <option key={l.id}>{l.title}</option>)}</select></label><button className={`primary-button timer-start ${runningSince ? 'stop-button' : ''}`} onClick={toggleTimer}>{runningSince ? <><Pause size={16}/> Ukončiť a uložiť reláciu</> : <><Play size={16} fill="currentColor"/> Spustiť časovač</>}</button><div className="daily-target"><Target size={16}/><span>Dnešný pokrok</span><strong>{todayMinutes} / 60 min</strong></div><div className="progress-track"><i style={{ width: `${Math.min(100, todayMinutes / 60 * 100)}%` }}/></div></article><article className="panel journal-history"><div className="panel-header"><div><div className="eyebrow">ZAZNAMENANÉ RELÁCIE</div><h2>História štúdia</h2></div><div className="history-total">{(allMinutes / 60).toFixed(1)} h spolu</div></div>{sessions.length === 0 ? <div className="empty-activity"><div className="empty-icon"><TimerReset size={18}/></div><strong>Zatiaľ bez relácií</strong><span>Ukonči prvú časovanú reláciu a uvidíš ju tu.</span></div> : <div className="activity-list">{recent.length < sessions.length && <div className="history-count">Posledné relácie · {sessions.length} celkovo</div>}{sessions.slice(0, 12).map(s => <div className="activity-row" key={s.id}><div className="activity-mark"><Check size={14}/></div><div className="activity-copy"><strong>{s.lesson}</strong><span>{new Date(s.startedAt).toLocaleString('sk-SK')}</span></div><b>{s.duration} min</b></div>)}</div>}</article></div></>}
        {page === 'Poznámky' && <><div className="page-heading"><div><div className="eyebrow"><span className="live-dot"/> OSOBNÁ DATABÁZA ZNALOSTÍ</div><h1>Študijné <em>poznámky.</em></h1><p>Vlastné poznámky sa ukladajú lokálne a sú súčasťou JSON zálohy.</p></div></div><div className="notes-grid"><article className="panel note-editor"><div className="eyebrow">NOVÁ POZNÁMKA</div><label className="form-label">PRE LEKCIU<select value={selectedLesson} onChange={e => setSelectedLesson(e.target.value)}>{lessons.map(l => <option key={l.id}>{l.title}</option>)}</select></label><textarea value={draft} onChange={e => setDraft(e.target.value)} placeholder="Zapíš si postreh, otázku alebo dôležitý postup…"/><button className="primary-button" onClick={addNote}><Plus size={15}/> Uložiť poznámku</button></article><article className="panel notes-list"><div className="panel-header"><div><div className="eyebrow">TVOJE ZÁZNAMY</div><h2>Všetky poznámky <span className="count-badge">{notes.length}</span></h2></div></div><div className="search-box"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Hľadať v poznámkach…"/></div>{filteredNotes.length ? filteredNotes.map(note => <div className="note-item" key={note.id}><div className="note-item-head"><span><BookOpen size={13}/> {note.lesson}</span><button aria-label="Odstrániť poznámku" onClick={() => setNotes(old => old.filter(n => n.id !== note.id))}><Trash2 size={14}/></button></div><p>{note.text}</p><time>{new Date(note.createdAt).toLocaleString('sk-SK')}</time></div>) : <div className="empty-activity"><div className="empty-icon"><FileText size={18}/></div><strong>{query ? 'Nenašli sa žiadne poznámky' : 'Zatiaľ bez poznámok'}</strong><span>{query ? 'Skús iné hľadané slovo.' : 'Tvoje študijné záznamy sa objavia tu.'}</span></div>}</article></div></>}
        {page === 'Nastavenia' && <><div className="page-heading"><div><div className="eyebrow"><span className="live-dot"/> NASTAVENIA A ZÁLOHA</div><h1>Tvoje dáta, <em>pod kontrolou.</em></h1><p>Osobný lokálny režim je predvolený. Supabase pripojenie je voliteľné.</p></div></div><div className="settings-grid"><article className="panel setting-card"><div className="setting-heading"><div className="setting-icon"><Shield size={18}/></div><div><h2>Účet a synchronizácia</h2><p>{userEmail ? `Prihlásený ako ${userEmail}` : 'Prihlásenie cez bezpečný e-mailový odkaz.'}</p></div></div>{supabase ? !userEmail ? <><label className="form-label">E-MAIL<input type="email" value={authEmail} onChange={e => setAuthEmail(e.target.value)} placeholder="meno@example.sk"/></label><div className="inline-actions"><button className="primary-button" disabled={authBusy || !authEmail.includes('@')} onClick={() => void signIn()}>{authBusy ? 'Odosielam…' : 'Poslať prihlasovací odkaz'}</button></div>{authMessage && <p className="form-hint">{authMessage}</p>}</> : <button className="subtle-button" onClick={() => void supabase?.auth.signOut()}>Odhlásiť sa</button> : <div className="config-hint">Supabase nie je nakonfigurované. Skopíruj .env.example do .env.local a doplň URL a publishable key.</div>}<p className="form-hint">Zatiaľ sa študijné záznamy ukladajú v tomto prehliadači; cloudová synchronizácia sa zapne po ďalšej konfigurácii.</p></article><article className="panel setting-card"><div className="setting-heading"><div className="setting-icon"><FolderOpen size={18}/></div><div><h2>Záloha a prenos dát</h2><p>Vytvor úplnú JSON zálohu alebo zlúč existujúce záznamy.</p></div></div><div className="backup-actions"><button className="primary-button" onClick={exportJson}><Download size={15}/> Exportovať JSON zálohu</button><label className="subtle-button file-button"><Upload size={15}/> Importovať zálohu<input type="file" accept="application/json,.json" onChange={e => { void importJson(e.target.files?.[0]); e.currentTarget.value = '' }}/></label><button className="subtle-button" onClick={exportCsv}><Download size={15}/> Exportovať študijné štatistiky CSV</button></div></article><article className="panel setting-card privacy-card"><div className="setting-heading"><div className="setting-icon"><Shield size={18}/></div><div><h2>Ochrana dát</h2><p>Bezpečné hranice používania</p></div></div><ul><li>Údaje patria do tvojho osobného študijného portfólia.</li><li>Neukladaj skutočné policajné dôkazy ani citlivé údaje tretích osôb.</li><li>Praktické prípady rob len na vlastných alebo výslovne autorizovaných dátach.</li><li>Supabase secret key nikdy nepatrí do aplikácie ani repozitára.</li></ul></article><article className="panel setting-card"><div className="setting-heading"><div className="setting-icon"><Activity size={18}/></div><div><h2>Stav pracovného priestoru</h2><p>Aktuálny prehľad lokálnych dát</p></div></div><div className="workspace-stats"><span><b>{lessons.length}</b> lekcií</span><span><b>{sessions.length}</b> študijných relácií</span><span><b>{notes.length}</b> poznámok</span></div></article></div></>}
      </div>
      <footer className="footer"><span><Shield size={13}/> Forensic Academy 2027</span><span>Osobný vzdelávací projekt <i>·</i> Dáta zostávajú v tvojom zariadení</span></footer>
    </main>
    <nav className="bottom-nav">{navItems.slice(0, 4).map(item => { const Icon = iconFor(item); return <button key={item} className={page === item ? 'active' : ''} onClick={() => setPage(item)}><Icon size={19}/><span>{item === 'Študijný denník' ? 'Denník' : item}</span></button> })}</nav>
    {toast && <div className="toast"><Check size={15}/>{toast}</div>}
  </div>
}
