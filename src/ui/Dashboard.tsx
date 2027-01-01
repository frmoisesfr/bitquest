import { Retention } from './Milestones'
import { Plan } from './Portfolio'
import { Coach } from './Coach'
import { ProgressLine } from './Learning'
import { objective } from '../core/academy'
import { goals } from '../core/journey'
import { MissionsPrize, Challenges } from './Quests'
import { SavedRounds, ReviewLink } from './Review'
import { HomeBit, Galaxy } from './Adventure'
import { bosses } from '../core/guardians'
import { useState, useEffect } from 'react'
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Clock3,
  Flag,
  Gamepad2,
  LockKeyhole,
  Map,
  Play,
  Target,
  Trophy,
  Zap,
} from 'lucide-react'
import { games, lessons, syllabus, worlds } from '../core/academy'
import { Meter, runFor, useApp } from './context'

function Hero() {
  const { t, l, p, start, go } = useApp()
  const id = Math.min(p.completed, 99),
    w = Math.floor(id / 5),
    done = p.completed - 5 * w
  return (
    <section className="hero living">
      <HomeBit />
      <div className="tag">
        <Flag size={14} fill="currentColor" />
        {t('Mundo', 'World')} {w + 1}
      </div>
      <h2>{worlds[w]}</h2>
      <p>{objective(l, p.completed)}</p>
      <div className="heroProgress">
        <Meter max={5} value={done} />
        <span>
          {done}/5 {t('etapas', 'stages')}
        </span>
      </div>
      <div className="heroChoices">
        <button className="primary" onClick={() => (done === 5 ? go('academy') : start(runFor(id)))}>
          <Play fill="currentColor" size={17} />
          {done === 5
            ? t('Repasar', 'Review')
            : p.completed
              ? t('Continuar', 'Continue')
              : t('Comenzar', 'Start')}
        </button>
        <ReviewLink />
      </div>
    </section>
  )
}

export function Games({ all = false }: { all?: boolean }) {
  const { t, start, p } = useApp()
  const descriptions = [
    t('Construye en binario', 'Build in binary'),
    t('Convierte entre bases', 'Convert across bases'),
    t('Reto de 60 segundos', '60-second challenge'),
    t('Descifra mensajes', 'Decode messages'),
    t('Combina todos los sistemas', 'Combine every system'),
    t('Convierte antes de que caiga', 'Convert before it lands'),
    t('Memoriza y empareja bases', 'Remember and match bases'),
    t('Abre cerraduras ASCII', 'Unlock ASCII messages'),
    t('Conecta las puertas', 'Connect the gates'),
    t('Repara conversiones', 'Fix faulty conversions'),
    t('Sigue el reloj de la CPU', 'Follow the CPU clock'),
    t('Dirige las señales', 'Route signals'),
    t('Rescata una celda', 'Rescue a cell'),
    t('Ordena instrucciones', 'Order instructions'),
    t('Monta tu equipo', 'Build your PC'),
    t('Escapa del laberinto', 'Escape the maze'),
    t('Actualiza las cajas', 'Update the boxes'),
    t('Controla el semáforo', 'Control the lights'),
    t('Calcula cada vuelta', 'Trace each iteration'),
    t('Repara la línea', 'Repair the line'),
    t('Ordena el podio', 'Sort the podium'),
    t('Localiza la celda', 'Find the cell'),
    t('Encadena funciones', 'Chain functions'),
    t('Detecta intercambios', 'Spot swaps'),
    t('Predice la salida', 'Predict the output'),
  ]
  return (
    <>
      {all && <Challenges />}
      <div className={'games ' + (all ? 'all' : '')}>
        {games.slice(0, all ? games.length : 4).map((g, i) => (
          <button
            key={g}
            className={'card game game' + i}
            onClick={() => start({ mode: 'game', game: i < 10 ? i : i + 2, world: 0, unit: 0 })}
          >
            <img
              src={i === 4 ? './world-5.webp' : './game-' + i + (i >= 10 ? '.svg' : '.webp')}
              alt=""
            />
            <span>
              <strong>{g}</strong>
              <small>{descriptions[i]}</small>
              {all && (
                <small>
                  {t('Récord', 'Best')} · {p.records[i]}
                </small>
              )}
            </span>
            <ChevronRight size={19} />
          </button>
        ))}
      </div>
    </>
  )
}
function Countdown() {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10000)
    return () => clearInterval(timer)
  }, [])
  return (
    <span className="time">
      <Clock3 size={14} />
      {23 - now.getHours()}h {59 - now.getMinutes()}m
    </span>
  )
}
function Missions() {
  const { t, p } = useApp()
  return (
    <section className="card missions">
      <div className="sectionTitle">
        <h2>{t('Misiones diarias', 'Daily missions')}</h2>
        <Countdown />
      </div>
      {goals(p).daily.map(({ title, value, max }, i) => {
        const Icon = [BookOpen, Target, Zap][i]
        return (
          <div className={'mission m' + i} key={title}>
            <div className="tint">{value >= max ? <Check /> : <Icon size={21} />}</div>
            <div className="grow">
              <div className="flex items-center justify-between gap-1">
                <strong>{title}</strong>
                <small>
                  {Math.min(value, max)}/{max}
                </small>
              </div>
              <Meter max={max} value={value} />
            </div>
          </div>
        )
      })}
      <MissionsPrize />
    </section>
  )
}
export function Dashboard() {
  const { go, t } = useApp()
  return (
    <div className="dashboard">
      <Hero />
      <ProgressLine />
      <div className="launchpad">
        <a href="#lab/python" className="card pyLink">
          <b>Py</b>
          <span>
            Python<small>{t('Editor y proyectos', 'Editor & projects')}</small>
          </span>
        </a>
        <a href="#lab/bitbot">
          <Gamepad2 />
          <span>
            BitBot <small>3D · 80 {t('niveles', 'levels')}</small>
          </span>
          <ChevronRight />
        </a>
        <a href="#lab/code">
          <BookOpen />
          <span>
            {t('Programar', 'Code')} <small>{t('Editor y diagramas', 'Editor and charts')}</small>
          </span>
          <ChevronRight />
        </a>
      </div>
      <SavedRounds />
      <Coach />
      <Plan />
      <Retention />
      <div className="middle">
        <section className="flex flex-col">
          <div className="sectionTitle">
            <h2>
              <Gamepad2 />
              {t('Modos de juego', 'Game modes')}
            </h2>
            <button className="link" onClick={() => go('games')}>
              {t('Ver todos', 'View all')}
              <ChevronRight />
            </button>
          </div>
          <Games />
        </section>
        <Missions />
      </div>
      <Challenges compact />
      <section>
        <div className="sectionTitle">
          <h2>
            <Map />
            {t('Ruta de aprendizaje', 'Learning path')}
          </h2>
          <button className="link" onClick={() => go('academy')}>
            {t('Ver mapa', 'View map')}
            <ChevronRight />
          </button>
        </div>
        <Worlds compact />
      </section>
    </div>
  )
}
export function Worlds({ compact = false }: { compact?: boolean }) {
  const { go, p } = useApp()
  if (!compact) return <Galaxy />
  return (
    <div className="route card">
      {worlds.map((title, i) => {
        const locked = i * 5 > p.completed,
          done = Math.min(5, Math.max(0, p.completed - i * 5))
        return (
          <button
            key={title}
            className={'planet ' + (locked ? 'locked' : done === 5 ? 'done' : 'current')}
            disabled={locked}
            onClick={() => go('world', i)}
          >
            <span className="orb">
              <img src={'./world-' + i + (i >= 8 ? '.svg' : '.webp')} alt="" />
              {(locked || done === 5) && (
                <span>{locked ? <LockKeyhole size={15} /> : <Check size={16} />}</span>
              )}
            </span>
            <strong>{title}</strong>
          </button>
        )
      })}
    </div>
  )
}
export function World() {
  const { t, l, world: w, p, start } = useApp()
  return (
    <div className="narrow">
      <div className="card pad flex items-center gap-5">
        <img src={'./world-' + w + (w >= 8 ? '.svg' : '.webp')} width="78" alt="" />
        <div>
          <span className="eyebrow">
            {t('Mundo', 'World')} {w + 1}
          </span>
          <h2>{syllabus(l)[w]}</h2>
        </div>
      </div>
      {[...lessons(l, w), [t('Desafío final', 'Final challenge')]].map(([title], i) => {
        const id = 5 * w + i
        return (
          <button
            disabled={id > p.completed}
            key={title}
            className={'card lesson ' + (id === p.completed ? 'current' : '')}
            onClick={() => start(runFor(id))}
          >
            <span className="tint">
              {i === 4 ? (
                <img src={'./boss-' + w + (w >= 8 ? '.svg' : '.webp')} alt="" />
              ) : id < p.completed ? (
                <Check />
              ) : (
                i + 1
              )}
            </span>
            {i === 4 ? (
              <span>
                {title} · {bosses[w]}
                <small className="flex items-center gap-1">
                  <Trophy size={14} />
                  {id < p.completed
                    ? t('Aura conseguida', 'Aura earned')
                    : t('Aura de Bit + 30 XP', 'Bit aura + 30 XP')}
                </small>
              </span>
            ) : (
              title
            )}
            {id > p.completed ? <LockKeyhole /> : <ChevronRight />}
          </button>
        )
      })}
      <button
        className="link mx-auto"
        onClick={() => start({ world: w, mode: 'practice', game: -1, unit: 0 })}
      >
        {t('Práctica libre', 'Free practice')}
        <ArrowRight />
      </button>
    </div>
  )
}
