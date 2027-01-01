import { Passport } from './Learning'
import { Portfolio } from './Portfolio'
import { Milestones } from './Milestones'
import { Calendar } from './Quests'
import { Backup } from './Backup'
import { Mastery } from './Review'
import { Relics } from './Adventure'
import { useState } from 'react'
import {
  ArrowRight,
  Award,
  Check,
  Flame,
  LockKeyhole,
  Medal,
  Moon,
  Orbit,
  Rocket,
  Star,
  Target,
  Timer,
  Trophy,
  Volume2,
  Zap,
} from 'lucide-react'
import { games } from '../core/academy'
import { badges, level, accuracy } from '../core/progress'
import { Meter, useApp } from './context'

export function Achievements() {
  const { p, t } = useApp()
  const list = badges(p)
  return (
    <>
      <Relics />
      <h2 className="mb-5 mt-7">
        {list.filter((b) => b.earned).length} / {list.length} {t('insignias', 'badges')}
      </h2>
      <div className="mapGrid">
        {list.map(({ title, desc, earned }, i) => {
          const Icon = [Star, Target, Flame, Orbit, Medal, Timer, Rocket, Trophy, Award][i % 9]
          return (
            <section
              data-rarity={i >= 80 ? 3 : i >= 45 ? 2 : i >= 15 ? 1 : 0}
              className={'card badge ' + (earned ? 'earned' : '')}
              key={title}
            >
              <Icon size={42} />
              <h3>{title}</h3>
              <p>{desc}</p>
              <small>
                {
                  [
                    t('Común', 'Common'),
                    t('Especial', 'Special'),
                    t('Épica', 'Epic'),
                    t('Legendaria', 'Legendary'),
                  ][i >= 80 ? 3 : i >= 45 ? 2 : i >= 15 ? 1 : 0]
                }
              </small>
              <small className="flex items-center gap-2">
                {earned ? (
                  <>
                    <Check size={16} />
                    {t('Conseguida', 'Earned')}
                  </>
                ) : (
                  <>
                    <LockKeyhole size={15} />
                    {t('Pendiente', 'Locked')}
                  </>
                )}
              </small>
            </section>
          )
        })}
      </div>
    </>
  )
}
export function Profile() {
  const { p, t, go } = useApp()
  const stats = [
    [p.xp, 'XP'],
    [p.attempts ? accuracy(p.correct, p.attempts) + '%' : '—', t('Precisión', 'Accuracy')],
    [p.correct + '/' + p.attempts, t('Aciertos', 'Correct')],
    [p.completed + '/100', t('Etapas', 'Stages')],
    [p.bestStreak, t('Mejor racha', 'Best streak')],
    [p.history.reduce((total, d) => total + d.reviews, 0), t('Repasos recientes', 'Recent reviews')],
  ]
  return (
    <div className="narrow">
      <section className="card pad stack">
        <div className="flex items-center gap-4">
          <img width="58" src="./avatar.svg" className="rounded-full" alt="" />
          <div className="grow">
            <h2>{p.name || t('Explorador', 'Explorer')}</h2>
            <p>
              {t('Nivel', 'Level')} {level(p)} · {p.xp % 200}/200 XP
            </p>
          </div>
          <button className="link" onClick={() => go('welcome')}>
            {t('Editar', 'Edit')}
          </button>
        </div>
        <Meter value={p.xp % 200} max={200} />
        <div className="stats">
          {stats.map(([value, key]) => (
            <div key={key}>
              <b>{value}</b>
              <small>{key}</small>
            </div>
          ))}
        </div>
        <p>
          {t(
            'La precisión cuenta el primer intento de cada ejercicio. Los repasos recientes suman ejercicios de los últimos 35 días de actividad.',
            'Accuracy counts your first attempt on each exercise. Recent reviews count exercises over the last 35 active days.',
          )}
        </p>
      </section>
      <Passport />
      <Portfolio />
      <Mastery />
      <Calendar />
      <Milestones />
      <section className="card pad stack">
        <h2>
          <Trophy />
          {t('Récords personales', 'Personal bests')}
        </h2>
        {games.map((g, i) => (
          <div className="flex items-center gap-3" key={g}>
            <img
              width="32"
              src={i === 4 ? './world-5.webp' : './game-' + i + (i >= 10 ? '.svg' : '.webp')}
              alt=""
            />
            <strong className="grow">{g}</strong>
            <small>
              {p.records[i]} {t('aciertos', 'correct')} · {p.plays[i]} {t('partidas', 'rounds')}
            </small>
          </div>
        ))}
      </section>
    </div>
  )
}
function Language() {
  const { l, set } = useApp()
  return (
    <div className="flex gap-3">
      {(['es', 'en'] as const).map((lang) => (
        <button
          type="button"
          className="secondary grow"
          key={lang}
          aria-pressed={lang === l}
          onClick={() => set((p) => ({ ...p, lang }))}
        >
          {lang === 'es' ? 'Español' : 'English'}
        </button>
      ))}
    </div>
  )
}
export function Welcome() {
  const { p, t, set, go, online } = useApp()
  const [name, change] = useState(p.name)
  return (
    <form
      className="narrow card pad stack"
      onSubmit={(e) => {
        e.preventDefault()
        set((old) => ({ ...old, name: name.trim() }))
        go('home')
      }}
    >
      <div className="hero mini">
        <h2>BitQuest</h2>
        <p>{t('Domina el lenguaje de las máquinas.', 'Master the language of machines.')}</p>
      </div>
      <h2>{t('¡Hola! Soy Bit, tu guía.', 'Hi! I’m Bit, your guide.')}</h2>
      <Language />
      {!online && (
        <label>
          {t('Tu nombre (opcional)', 'Your name (optional)')}
          <input
            maxLength={18}
            value={name}
            onChange={(e) => change(e.target.value)}
            placeholder={t('Explorador', 'Explorer')}
          />
        </label>
      )}
      <button className="primary">
        {t('Ir al inicio', 'Go home')}
        <ArrowRight size={18} />
      </button>
    </form>
  )
}
export function Settings() {
  const { p, t, set, go, online } = useApp()
  return (
    <div className="narrow card pad stack">
      <h2>{t('Idioma', 'Language')}</h2>
      <Language />
      {(
        [
          { key: 'battery', label: t('Ahorro de batería', 'Battery saver'), Icon: Zap },
          { key: 'light', label: t('Modo claro', 'Light mode'), Icon: Moon },
          { key: 'sound', label: t('Sonidos', 'Sound effects'), Icon: Volume2 },
          { key: 'motion', label: t('Animaciones', 'Animations'), Icon: Zap },
        ] as const
      ).map(({ key, label, Icon }) => (
        <button
          key={key}
          className="setting"
          role="switch"
          aria-checked={p[key]}
          onClick={() => set((old) => ({ ...old, [key]: !old[key] }))}
        >
          <Icon size={20} />
          {label}
          <span />
        </button>
      ))}
      <p>
        {online
          ? t('Cuenta de aula · Guardado en línea', 'Class account · Online saving')
          : t(
              'El progreso se guarda en este navegador. Borrar los datos del sitio también elimina tu historial.',
              'Progress is saved in this browser. Clearing site data also deletes your history.',
            )}
      </p>
      <button className="secondary" onClick={() => go('welcome')}>
        {t('Bienvenida y nombre', 'Welcome and name')}
        <ArrowRight size={18} />
      </button>
      {!online && <Backup />}
    </div>
  )
}
