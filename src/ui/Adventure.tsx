import { Robot } from './Robot'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import {
  Check,
  ChevronRight,
  LockKeyhole,
  MessageCircleMore,
  Orbit,
  Shield,
  ShieldOff,
  Sparkles,
  Swords,
} from 'lucide-react'
import { bosses, hues, traits, trophies, armor } from '../core/guardians'
import { priority } from '../core/review'
import { evolution } from '../core/journey'
import { worlds, syllabus, questionFor } from '../core/academy'
import { useApp, runFor } from './context'

function tint(id: number) {
  return { '--glow': hues[id] ?? '#6e94ff' } as CSSProperties
}
type Pose = 'idle' | 'cheer' | 'think'
export function Bit({ pose = 'idle' }: { pose?: Pose }) {
  const { p } = useApp()
  const stage = evolution(p.xp)
  return (
    <span
      className={
        'bit evo' +
        stage +
        ' ' +
        p.journey.equipped.map((id) => 'gear' + id).join(' ') +
        ' ' +
        pose +
        (p.aura >= 0 ? ' equipped' : '')
      }
      style={tint(p.aura)}
      aria-hidden
    >
      {stage > 0 && (
        <svg className="bitWings" viewBox="0 0 100 100">
          <path
            d="M37 48L4 33L10 51L19 53L13 57L33 69 M67 48L96 33L90 51L81 53L87 57L67 69"
            fill="currentColor"
            stroke="#151849"
            strokeWidth="3"
          />
          {stage > 1 && (
            <path d="M30 70L14 64L26 84L40 72 M70 70L86 64L74 84L60 72" fill="currentColor" />
          )}
          {stage >= 3 && <path d="M50 4L57 13L50 22L43 13Z" fill="#ffec7c" />}
        </svg>
      )}
      <i className="bitTrail" />
      <i className="bitHat" />
      <img src={'./bit-' + { idle: 0, cheer: 1, think: 2 }[pose] + '.webp'} alt="" />
    </span>
  )
}
export function HomeBit() {
  const { t, l, p } = useApp()
  const [tip, update] = useState(0)
  useEffect(() => {
    if (!tip) return
    function dismiss(e: KeyboardEvent) {
      if (e.key === 'Escape') update(0)
    }
    window.addEventListener('keydown', dismiss)
    return () => window.removeEventListener('keydown', dismiss)
  }, [tip])
  const w = Math.min(trophies(p.completed), 19)
  const missed = priority(p.journal).mistakes[0]
  const tips = [
    t('¡Hola! Soy Bit. Pulsa otra vez para ver una pista.', 'Hi, I’m Bit. Tap again for a hint.'),
    missed
      ? questionFor(p.journal[missed]!.miss!, l).hint
      : ([
          t('¡El cero de la izquierda también ocupa un bit!', 'A leading zero takes up a bit too!'),
          t(
            'Empieza por la derecha y duplica cada peso.',
            'Start on the right and double each weight.',
          ),
          t('Un dígito octal ocupa tres bits.', 'An octal digit takes three bits.'),
          t('El dígito F representa 15.', 'The digit F represents 15.'),
          t('En ASCII, A vale 65 y a vale 97.', 'In ASCII, A is 65 and a is 97.'),
          t('Para ir de octal a hexadecimal, pasa por binario.', 'Use binary to go from octal to hex.'),
          t('XOR se enciende si las entradas son distintas.', 'XOR lights up when inputs differ.'),
          t('Un KiB contiene 1024 bytes.', 'One KiB holds 1024 bytes.'),
        ][w] ?? traits(l)[w][1]),
    bosses[w] + ' · ' + traits(l)[w][0],
  ]
  return (
    <button
      className="bitSpot"
      aria-label={t('Hablar con Bit', 'Talk to Bit')}
      aria-expanded={tip > 0}
      onClick={() => update((tip + 1) % 4)}
    >
      <Robot pose={{ x: 0, y: 0, taken: [], dir: 0, win: tip === 1 }}>
        <Bit pose={tip === 1 ? 'cheer' : tip ? 'think' : 'idle'} />
      </Robot>
      {tip > 0 && (
        <b aria-hidden className={'reaction react' + tip}>
          {['', '♥', '!', '⚡'][tip]}
        </b>
      )}
      {!tip && (
        <span className="bitTalk">
          <MessageCircleMore size={20} />
        </span>
      )}
      <span aria-live="polite" className={tip ? 'speech' : 'sr-only'}>
        {tips[tip - 1]}
      </span>
    </button>
  )
}
export function Relics() {
  const { t, p, set } = useApp()
  const count = trophies(p.completed)
  return (
    <section className="card pad stack relics">
      <div className="flex items-center justify-between">
        <h2>
          <Sparkles />
          {t('Auras de Bit', 'Bit’s auras')}
        </h2>
        <strong>{count} / 20</strong>
      </div>
      <p>
        {t(
          'Cada jefe derrotado desbloquea un aura. Elige una para Bit o vuelve a pulsarla para quitarla.',
          'Each defeated boss unlocks an aura. Choose one for Bit or tap it again to remove it.',
        )}
      </p>
      <div className="collection">
        {bosses.map((boss, i) => (
          <button
            key={boss}
            disabled={i >= count}
            aria-pressed={p.aura === i}
            style={tint(i)}
            onClick={() => set((old) => ({ ...old, aura: old.aura === i ? -1 : i }))}
          >
            <img src={'./boss-' + i + (i >= 8 ? '.svg' : '.webp')} alt="" />
            {boss}
            <small>
              {i >= count ? (
                <LockKeyhole size={15} />
              ) : p.aura === i ? (
                <>
                  <Check size={14} />
                  {t('En uso', 'Equipped')}
                </>
              ) : (
                t('Equipar', 'Equip')
              )}
            </small>
          </button>
        ))}
      </div>
      {count > 0 && (
        <div className="auraPreview">
          <Bit pose="cheer" />
          <strong>{p.aura < 0 ? t('Bit original', 'Original Bit') : 'Bit · ' + bosses[p.aura]}</strong>
        </div>
      )}
    </section>
  )
}

function node(i: number, columns: number) {
  const row = Math.floor(i / columns),
    column = row % 2 ? columns - 1 - (i % columns) : i % columns
  return [((column + 0.5) * 1000) / columns, (row + 0.48) * 220]
}
function paths(cols: number) {
  return worlds.slice(1).map((_, i) => {
    const [x, y] = node(i, cols),
      [a, b] = node(i + 1, cols)
    return (
      'M' +
      x +
      ' ' +
      y +
      ' Q' +
      (x === a ? x + (x < 500 ? -175 : 175) : (x + a) / 2) +
      ' ' +
      (y === b ? y - 65 : (y + b) / 2) +
      ' ' +
      a +
      ' ' +
      b
    )
  })
}
const curves = paths(4),
  mobileCurves = paths(2)
function Trails({ mobile = false }: { mobile?: boolean }) {
  const { p } = useApp()
  return (
    <svg
      className={mobile ? 'trails vertical' : 'trails horizontal'}
      viewBox={mobile ? '0 0 1000 2200' : '0 0 1000 1100'}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {(mobile ? mobileCurves : curves).map((d, i) => (
        <path
          d={d}
          key={i}
          className={trophies(p.completed) > i ? 'charted' : ''}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  )
}
export function Galaxy() {
  const { p, t, go, start, l } = useApp()
  const current = Math.min(19, trophies(p.completed))
  const [index, select] = useState(current)
  const info = useRef<HTMLDivElement>(null)
  function inspect(i: number) {
    select(i)
    info.current?.scrollIntoView({ block: 'nearest', behavior: p.motion ? 'smooth' : 'instant' })
  }
  const locked = index * 5 > p.completed
  const next = Math.min(p.completed, index * 5 + 4)
  return (
    <section className="atlas">
      <div className="atlasBar">
        <h2>
          <Orbit />
          {t('Mapa estelar', 'Star map')}
        </h2>
        <button className="link" onClick={() => go('achievements')}>
          <Sparkles size={16} /> {trophies(p.completed)}/20 auras
          <ChevronRight />
        </button>
      </div>
      <div className="galaxy">
        <Trails />
        <Trails mobile />
        {worlds.map((title, i) => {
          const done = Math.max(0, Math.min(p.completed - i * 5, 5)),
            closed = i * 5 > p.completed
          return (
            <div
              key={title}
              className={'starNode node' + i + (index === i ? ' selected' : '')}
              style={tint(i)}
            >
              <button
                className={'planet ' + (closed ? 'locked' : done === 5 ? 'done' : 'current')}
                disabled={closed}
                onClick={() => go('world', i)}
                onFocus={() => select(i)}
                aria-label={title + ' · ' + done + '/5'}
              >
                <span className="orb">
                  <img src={'./world-' + i + (i >= 8 ? '.svg' : '.webp')} alt="" />
                  {(closed || done === 5) && (
                    <span>{closed ? <LockKeyhole size={15} /> : <Check size={16} />}</span>
                  )}
                  {current === i && (
                    <span className="pilot">
                      <Bit />
                    </span>
                  )}
                </span>
                <strong>{title}</strong>
              </button>
              <button
                className="inspect"
                onClick={() => inspect(i)}
                aria-pressed={i === index}
                aria-label={t('Examinar ', 'Inspect ') + title}
              >
                {closed ? (
                  <>
                    <LockKeyhole size={12} />
                    {t('Mundo', 'World')} {i + 1}
                  </>
                ) : (
                  <>
                    {Array.from({ length: 5 }, (_, k) => (
                      <span key={k} className={k < done ? 'lit' : ''} />
                    ))}{' '}
                    {done}/5
                  </>
                )}
              </button>
              {i === current && (
                <button
                  className="satellite"
                  aria-label={t('Práctica del mundo actual', 'Practice current world')}
                  title={t('Práctica libre', 'Free practice')}
                  onClick={() => start({ world: i, mode: 'practice', unit: 0, game: -1 })}
                >
                  <img src="./satellite.svg" alt="" />
                  <span>{t('Practicar', 'Practice')}</span>
                </button>
              )}
              {closed && (
                <button
                  className="lockedTarget"
                  aria-hidden="true"
                  tabIndex={-1}
                  onClick={() => inspect(i)}
                />
              )}
            </div>
          )
        })}
      </div>
      <div ref={info} className="planetInfo" aria-live="polite" style={tint(index)}>
        <img src={'./boss-' + index + (index >= 8 ? '.svg' : '.webp')} alt="" />
        <div className="grow">
          <span className="eyebrow">
            {t('Mundo', 'World')} {index + 1} · {t('Jefe', 'Boss')} {bosses[index]}
          </span>
          <h3>{syllabus(l)[index]}</h3>
          <small>
            {locked
              ? t('Completa ', 'Complete ') + worlds[index - 1] + t(' para entrar.', ' to enter.')
              : t('Habilidad especial', 'Special ability') + ' · ' + traits(l)[index][0]}
          </small>
        </div>
        {locked ? (
          <button className="secondary" onClick={() => select(current)}>
            {t('Volver a mi mundo', 'My world')}
          </button>
        ) : (
          <button
            className="primary"
            onClick={() => (p.completed > index * 5 + 4 ? go('world', index) : start(runFor(next)))}
          >
            {p.completed > index * 5 + 4
              ? t('Repasar', 'Review')
              : p.completed
                ? t('Continuar', 'Continue')
                : t('Comenzar', 'Start')}
            <ChevronRight size={17} />
          </button>
        )}
      </div>
    </section>
  )
}

export function Duel({
  world: w,
  score = 0,
  phase = 'intro',
  special = false,
  hit = false,
}: {
  world: number
  score?: number
  phase?: 'intro' | 'playing' | 'won' | 'lost'
  special?: boolean
  hit?: boolean
}) {
  const { t, l } = useApp()
  const remaining = armor(score)
  const [power, hint] = traits(l)[w]
  return (
    <div className={'duel ' + phase + (special ? ' special' : '')} style={tint(w)}>
      <div className="duelScene">
        <Bit pose={hit || phase === 'won' ? 'cheer' : phase === 'lost' ? 'think' : 'idle'} />
        <div className="shield">
          <span>
            {phase === 'intro'
              ? t('Jefe final', 'Final boss')
              : phase === 'won'
                ? t('Jefe vencido', 'Boss defeated')
                : phase === 'lost'
                  ? t('Escudo restante', 'Shield remaining')
                  : special
                    ? t('Ataque especial', 'Special attack')
                    : t('Escudo', 'Shield')}
          </span>
          <b>{bosses[w]}</b>
          <div
            className="shields"
            role="img"
            aria-label={t('Escudo restante ', 'Shield remaining ') + remaining + '/4'}
          >
            {[0, 1, 2, 3].map((i) =>
              i < remaining ? (
                <Shield key={i} size={20} fill="currentColor" />
              ) : (
                <ShieldOff size={20} key={i} />
              ),
            )}
          </div>
        </div>
        <img
          className={'enemy ' + (hit ? 'hit' : '')}
          src={'./boss-' + w + (w >= 8 ? '.svg' : '.webp')}
          alt=""
        />
        {hit && <i className="laser" key={score} />}
      </div>
      {(phase === 'intro' || special) && (
        <div className="power">
          <b>
            <Swords size={16} />
            {power}
          </b>{' '}
          {hint}
        </div>
      )}
    </div>
  )
}
