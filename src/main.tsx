import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Bot,
  ArrowLeft,
  ChartNoAxesColumn,
  ChevronDown,
  FlaskConical,
  Gamepad2,
  House,
  Telescope,
  Map,
  Moon,
  Settings as Gear,
  Sun,
  Trophy,
  Menu,
  X,
} from 'lucide-react'
import { MotionConfig, motion } from 'framer-motion'
import '@fontsource-variable/plus-jakarta-sans'
import './styles.css'
import './adventure.css'
import './review.css'
import { Review } from './ui/Review'
import { priority } from './core/review'
import './laboratory.css'
import './update.css'
import { Wardrobe } from './ui/Quests'
import { trans } from './core/engine'
import { worlds, type Run } from './core/academy'
import { day, initial, level, refresh, type Progress } from './core/progress'
import { localStore, storageKey } from './core/storage'
import { Context, Meter, Pixel, type Page } from './ui/context'
import { Dashboard, Games, Worlds, World } from './ui/Dashboard'
import { Profile, Achievements, Welcome, Settings } from './ui/Account'
import { Lab } from './ui/Lab'
import { Session } from './ui/Session'

let storageOK = true
function load() {
  try {
    return localStore.load()
  } catch {
    storageOK = false
    return initial()
  }
}
const icons = {
  home: House,
  academy: Map,
  review: Telescope,
  games: Gamepad2,
  lab: FlaskConical,
  achievements: Trophy,
  bit: Bot,
  profile: ChartNoAxesColumn,
  settings: Gear,
}
function route(completed: number) {
  const [raw, num] = location.hash.slice(1).split('/')
  if (raw === 'world' && /^[0-7]$/.test(num) && Number(num) * 5 <= completed)
    return { page: 'world' as Page, world: Number(num) }
  return { page: (Object.hasOwn(icons, raw) || raw === 'welcome' ? raw : 'home') as Page, world: 0 }
}
function App() {
  const [p, set] = useState(load),
    [saved, save] = useState(storageOK)
  const incoming = useRef<Progress | null>(null)
  const [external, showExternal] = useState(false)
  const [screen, navigate] = useState(() => route(p.completed)),
    [run, play] = useState<Run | null>(null)
  const [round, roundSet] = useState(0),
    [drawer, open] = useState(false),
    [drop, show] = useState(false)
  const { page, world } = screen,
    t = trans(p.lang),
    head = useRef<HTMLHeadingElement>(null)
  const menuRef = useRef<HTMLDivElement>(null),
    sideRef = useRef<HTMLElement>(null)
  const titles = {
    home: t('Inicio', 'Home'),
    academy: t('Academia', 'Academy'),
    review: t('Repaso', 'Review'),
    games: t('Juegos', 'Games'),
    lab: t('Laboratorio', 'Laboratory'),
    achievements: t('Logros', 'Achievements'),
    bit: t('Mi Bit', 'My Bit'),
    profile: t('Mi progreso', 'My progress'),
    settings: t('Configuración', 'Settings'),
    welcome: t('Bienvenida', 'Welcome'),
    world: worlds[world],
    session:
      run?.mode === 'review'
        ? t('Repaso', 'Review')
        : run?.mode === 'game'
          ? t('Juegos', 'Games')
          : t('Academia', 'Academy'),
  }
  const active =
    page === 'session'
      ? run?.mode === 'review'
        ? 'review'
        : run?.mode === 'game'
          ? 'games'
          : 'academy'
      : page === 'world'
        ? 'academy'
        : page
  useEffect(() => {
    document.documentElement.lang = p.lang
    document.documentElement.className = (p.light ? 'light' : 'dark') + (p.motion ? '' : ' still')
    if (incoming.current === p) return
    if (storageOK)
      try {
        localStore.save(p)
        save(true)
      } catch {
        save(false)
      }
  }, [p])
  useEffect(() => {
    // Other tabs may restore a backup or answer the same saved question. Read
    // the latest snapshot once and leave stale rounds before they can score again.
    function onStorage(event: StorageEvent) {
      if (event.key !== storageKey && event.key !== null) return
      try {
        if (event.storageArea !== localStorage) return
        const remote = localStore.load()
        incoming.current = remote
        storageOK = true
        save(true)
        set(remote)
        showExternal(true)
        navigate(route(remote.completed))
        play(null)
        roundSet((n) => n + 1)
      } catch {
        storageOK = false
        save(false)
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])
  useEffect(() => {
    function sync() {
      navigate(route(p.completed))
      open(false)
      show(false)
    }
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [p.completed])
  useEffect(() => {
    let today = day()
    const timer = setInterval(() => {
      if (today !== day()) {
        today = day()
        set((old) => refresh(old))
      }
    }, 10000)
    function close(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        open(false)
        show(false)
      }
    }
    function outside(e: PointerEvent) {
      if (!menuRef.current?.contains(e.target as Node)) show(false)
    }
    function resize() {
      if (window.innerWidth > 1110) open(false)
    }
    window.addEventListener('resize', resize)
    window.addEventListener('keydown', close)
    document.addEventListener('pointerdown', outside)
    return () => {
      window.removeEventListener('resize', resize)
      clearInterval(timer)
      window.removeEventListener('keydown', close)
      document.removeEventListener('pointerdown', outside)
    }
  }, [])
  useEffect(() => {
    window.scrollTo(0, 0)
    if (!document.activeElement?.closest('form')) head.current?.focus({ preventScroll: true })
  }, [page, world, round])
  useEffect(() => {
    if (drawer) sideRef.current?.querySelector('button')?.focus()
  }, [drawer])
  function go(to: Page, id = 0) {
    open(false)
    show(false)
    const hash = to + (to === 'world' ? '/' + id : '')
    if (location.hash !== '#' + hash) history.pushState(null, '', '#' + hash)
    navigate({ page: to, world: id })
  }
  function restore(profile: Progress) {
    const next = refresh(profile)
    localStore.save(next)
    storageOK = true
    save(true)
    set(next)
  }
  function start(r: Run) {
    play(r)
    roundSet((n) => n + 1)
    if (page !== 'session') history.pushState(null, '', '#session')
    navigate({ page: 'session', world: r.world })
  }
  const due = priority(p.journal).due.length
  const name = p.name || t('explorador', 'explorer')
  const content = {
    home: <Dashboard />,
    academy: <Worlds />,
    review: <Review />,
    games: <Games all />,
    lab: <Lab />,
    achievements: <Achievements />,
    profile: <Profile />,
    bit: <Wardrobe />,
    settings: <Settings />,
    welcome: <Welcome />,
    world: <World />,
    session: run && <Session key={round} run={run} />,
  }
  const nav = (item: keyof typeof icons) => {
    const Icon = icons[item]
    return (
      <button
        key={item}
        className="navItem"
        aria-current={active === item ? 'page' : undefined}
        onClick={() => go(item)}
      >
        <Icon />
        {titles[item]}
        {item === 'review' && due > 0 && (
          <span className="dueBadge" aria-hidden>
            {due}
          </span>
        )}
      </button>
    )
  }
  return (
    <MotionConfig
      reducedMotion={p.motion ? 'never' : 'always'}
      transition={{ duration: p.motion ? 0.22 : 0 }}
    >
      <Context.Provider value={{ p, set, go, start, world, restore }}>
        <a
          href="#main"
          className="skip"
          onClick={(e) => {
            e.preventDefault()
            head.current?.focus()
          }}
        >
          {t('Saltar al contenido', 'Skip to content')}
        </a>
        {drawer && <div className="shade" onClick={() => open(false)} />}
        <aside className={drawer ? 'shown' : ''} ref={sideRef}>
          <div className="flex items-center justify-between">
            <button className="brand" onClick={() => go('home')}>
              <img src="./logo.svg" alt="" />
              Bit<span>Quest</span>
            </button>
            <button
              aria-label={t('Cerrar', 'Close')}
              className="mobile icon"
              onClick={() => open(false)}
            >
              <X />
            </button>
          </div>
          <nav>
            {(
              ['home', 'academy', 'review', 'games', 'lab', 'bit', 'achievements', 'profile'] as const
            ).map(nav)}
          </nav>
          <div className="sideFoot">
            <button className="card rank" onClick={() => go('profile')}>
              <span className="flex items-center gap-3">
                <span className="medal">
                  <Pixel type="star" />
                </span>
                <span>
                  <strong>
                    {t('Nivel', 'Level')} {level(p)}
                  </strong>
                  <small>
                    {
                      [
                        t('Aprendiz', 'Learner'),
                        t('Explorador', 'Explorer'),
                        t('Especialista', 'Specialist'),
                        t('Experto', 'Expert'),
                      ][Math.min(3, Math.floor((level(p) - 1) / 3))]
                    }
                  </small>
                </span>
              </span>
              <Meter value={p.xp % 200} max={200} />
              <small>{p.xp % 200} / 200 XP</small>
            </button>
            {nav('settings')}
          </div>
        </aside>
        <main id="main" inert={drawer}>
          <div className="wrap">
            <header>
              <button aria-label={t('Menú', 'Menu')} className="mobile icon" onClick={() => open(true)}>
                <Menu />
              </button>
              {(page === 'session' || page === 'world') && (
                <button
                  className="icon back"
                  aria-label={t('Volver', 'Back')}
                  onClick={() =>
                    page === 'world'
                      ? go('academy')
                      : run?.mode === 'review'
                        ? go('review')
                        : run?.mode === 'game'
                          ? go('games')
                          : go('world', world)
                  }
                >
                  <ArrowLeft />
                </button>
              )}
              <h1 ref={head} tabIndex={-1}>
                {page === 'home' ? (
                  <>
                    {t('¡Hola, ', 'Hello, ')}
                    {name}! <span className="wave">👋</span>
                  </>
                ) : (
                  titles[page]
                )}
              </h1>
              <div className="tools">
                <button
                  className="metric orange"
                  onClick={() => go('profile')}
                  aria-label={t('Racha de días', 'Day streak') + ' ' + p.streak}
                >
                  <Pixel type="fire" />
                  {p.streak}
                  <span>{p.streak === 1 ? t('día', 'day') : t('días', 'days')}</span>
                </button>
                <button className="metric gold" onClick={() => go('profile')}>
                  <Pixel type="zap" />
                  {p.xp} XP
                </button>
                <div className="divider" />
                <button
                  className="icon theme"
                  aria-label={p.light ? t('Modo oscuro', 'Dark mode') : t('Modo claro', 'Light mode')}
                  onClick={() => set({ ...p, light: !p.light })}
                >
                  {p.light ? <Moon /> : <Sun />}
                </button>
                <div className="relative" ref={menuRef}>
                  <button
                    className="avatar"
                    aria-label={t('Perfil', 'Profile')}
                    aria-expanded={drop}
                    onClick={() => show(!drop)}
                  >
                    <img alt="" src="./avatar.svg" />
                    <ChevronDown size={16} />
                  </button>
                  {drop && (
                    <div className="card dropdown">
                      <button onClick={() => go('profile')}>{titles.profile}</button>
                      <button onClick={() => go('welcome')}>
                        {t('Bienvenida e idioma', 'Welcome and language')}
                      </button>
                      <button onClick={() => go('settings')}>{titles.settings}</button>
                    </div>
                  )}
                </div>
              </div>
            </header>
            {external && (
              <div role="status" className="externalUpdate">
                <span>
                  {t(
                    'Perfil actualizado desde otra pestaña. Puedes retomar las rondas en Inicio.',
                    'Profile updated in another tab. Resume paused rounds from Home.',
                  )}
                </span>
                <button
                  className="icon"
                  aria-label={t('Cerrar aviso', 'Dismiss notice')}
                  onClick={() => showExternal(false)}
                >
                  <X size={18} />
                </button>
              </div>
            )}
            {!saved && (
              <p role="alert" className="error">
                {t(
                  'No se puede guardar. El progreso de esta sesión es temporal.',
                  'Cannot save. Progress in this session is temporary.',
                )}
              </p>
            )}
            <motion.div
              key={page + world + '-' + round}
              initial={p.motion ? { opacity: 0, y: 6 } : false}
              animate={{ opacity: 1, y: 0 }}
            >
              {content[page]}
            </motion.div>
          </div>
        </main>
      </Context.Provider>
    </MotionConfig>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
