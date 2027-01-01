import { Robot } from './Robot'
import { useState } from 'react'
import {
  CalendarDays,
  ChevronRight,
  Coins,
  Flag,
  Heart,
  CalendarCheck,
  Check,
  Sparkles,
  Orbit,
  Crown,
  Palette,
  Glasses,
  WandSparkles,
  Star,
} from 'lucide-react'
import { goals, coins, items, claim, equip, evolution, phases } from '../core/journey'
import { day, localDate, shift } from '../core/review'
import { Meter, useApp } from './context'
import { Bit } from './Adventure'

export function MissionsPrize() {
  const { t, p, set } = useApp()
  const done = p.journey.missions >= day(),
    ready = goals(p).daily.every((d) => d.value >= d.max)
  return (
    <button
      className="link missionPay"
      disabled={done || !ready}
      onClick={() => set((old) => claim(old, 'missions'))}
    >
      {done ? <Check /> : <Coins />}
      {done
        ? t('Premio recibido', 'Prize claimed')
        : ready
          ? t('Recoger 5 monedas', 'Collect 5 coins')
          : t('Completa las tres · +5', 'Complete all three · +5')}
    </button>
  )
}
export function Challenges({ compact = false }: { compact?: boolean }) {
  const { t, p, set, start, go } = useApp()
  const { weekly, week, reviewWeek } = goals(p),
    claimed = p.journey.weekly >= week
  const play = (game: number) => start({ mode: 'game', game, unit: 0, world: 0 })
  return (
    <div className={'challenges ' + (compact ? 'miniQuests' : '')}>
      <button className="card challenge" onClick={() => play(10)}>
        <span className="questIcon">
          <Flag />
        </span>
        <span>
          <strong>{t('Reto del día', 'Daily challenge')}</strong>
          <small>
            {p.journey.daily === day()
              ? t('Premio recibido ✓', 'Prize claimed ✓')
              : t('Acierta 4 de 5 · +10 monedas', 'Get 4 of 5 · +10 coins')}
          </small>
        </span>
        <ChevronRight size={17} />
      </button>
      <button className="card challenge" onClick={() => play(11)}>
        <span className="questIcon">
          <Heart />
        </span>
        <span>
          <strong>{t('Supervivencia', 'Survival')}</strong>
          <small>{t('3 vidas · Récord ', '3 lives · Best ') + p.journey.survival + '/10'}</small>
        </span>
        <ChevronRight size={17} />
      </button>
      <section className="card weekly">
        <div className="headingRow">
          <strong>
            <CalendarCheck size={18} />
            {t('Reto semanal', 'Weekly challenge')}
          </strong>
          <small>
            {Math.min(weekly.value, weekly.max)}/{weekly.max}
          </small>
        </div>
        <small>{weekly.title}</small>
        <Meter value={weekly.value} max={weekly.max} />
        <button
          className="link"
          disabled={claimed}
          onClick={() =>
            weekly.value >= weekly.max
              ? set((old) => claim(old, 'weekly'))
              : go(reviewWeek ? 'review' : 'academy')
          }
        >
          {claimed
            ? t('Premio recibido ✓', 'Prize claimed ✓')
            : weekly.value >= weekly.max
              ? t('Recoger 25 monedas', 'Collect 25 coins')
              : t('Practicar · +25 monedas', 'Practice · +25 coins')}
          <ChevronRight />
        </button>
      </section>
    </div>
  )
}
export function Calendar() {
  const { t, l, p } = useApp()
  const today = day(),
    [selected, pick] = useState(today)
  const dates = Array.from({ length: 35 }, (_, i) => shift(today, i - 34))
  const label = (d: string) =>
    localDate(d).toLocaleDateString(l === 'es' ? 'es-ES' : 'en-GB', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    })
  const count = (d: string) => p.history.find((h) => h.date === d)?.attempts ?? 0
  return (
    <section className="card pad stack">
      <h2>
        <CalendarDays />
        {t('Calendario de actividad', 'Activity calendar')}
      </h2>
      <small>
        {t('Últimos 35 días · ', 'Last 35 days · ')}
        {dates.filter((d) => count(d) > 0).length} {t('días de práctica', 'practice days')}
      </small>
      <div className="heat">
        {dates.map((d) => (
          <button
            key={d}
            title={label(d)}
            aria-label={label(d) + ' · ' + count(d)}
            aria-pressed={selected === d}
            data-heat={Math.min(4, Math.ceil(count(d) / 3))}
            onClick={() => pick(d)}
          >
            {localDate(d).getDate()}
          </button>
        ))}
      </div>
      <div className="headingRow">
        <small aria-live="polite">
          {label(selected)} · {count(selected)} {t('ejercicios', 'exercises')}
        </small>
        <small className="heatKey">
          {t('Menos', 'Less')}
          {[0, 1, 2, 3, 4].map((v) => (
            <i data-heat={v} key={v} />
          ))}
          {t('Más', 'More')}
        </small>
      </div>
    </section>
  )
}

export function Wardrobe() {
  const { p, t, l, set, go } = useApp()
  const stage = evolution(p.xp)
  const [confirm, ask] = useState<number>()
  const names = [
    t('Bit inicial', 'Base Bit'),
    t('Bit alado', 'Winged Bit'),
    t('Bit orbital', 'Orbital Bit'),
    t('Bit estelar', 'Stellar Bit'),
    t('Bit cuántico', 'Quantum Bit'),
    t('Bit cósmico', 'Cosmic Bit'),
    t('Bit solar', 'Solar Bit'),
    t('Bit infinito', 'Infinite Bit'),
  ]
  const icons = [
    Palette,
    Palette,
    Palette,
    Glasses,
    Crown,
    WandSparkles,
    Orbit,
    Star,
    Palette,
    Palette,
    Crown,
    Palette,
    WandSparkles,
    Sparkles,
  ]
  return (
    <div className="closet">
      <section className="bitShow">
        <div className="headingRow">
          <span className="tag">
            {t('Evolución', 'Evolution')} {stage + 1}/{phases.length}
          </span>
          <strong className="coin">
            <Coins size={18} />
            {coins(p)}
          </strong>
        </div>
        <div className={'showcase room' + p.room}>
          <Robot>
            <Bit pose="idle" />
          </Robot>
        </div>
        <h2>{names[stage]}</h2>
        <label>
          {t('Mi laboratorio', 'My lab')}{' '}
          <select
            value={p.room}
            onChange={(e) => {
              const room = +e.target.value
              set((o) => ({ ...o, room }))
            }}
          >
            {[
              t('Órbita', 'Orbit'),
              t('Volcán', 'Volcano'),
              t('Océano', 'Ocean'),
              t('Neón', 'Neon'),
            ].map((r, i) => (
              <option value={i} key={r}>
                {r}
              </option>
            ))}
          </select>
        </label>
        <div className="phaseBar">
          {phases.map((xp, i) => (
            <div key={i} className={p.xp >= xp ? 'lit' : ''}>
              <i />
              {xp} XP
            </div>
          ))}
        </div>
        <p>
          {stage === phases.length - 1
            ? t('¡Evolución completa!', 'Fully evolved!')
            : phases[stage + 1] - p.xp + ' XP · ' + names[stage + 1]}
        </p>
        <button className="secondary" onClick={() => go('achievements')}>
          <Sparkles size={16} />
          {t('Cambiar aura', 'Change aura')}
        </button>
      </section>
      <div className="card pad stack">
        <h2>{t('Inventario', 'Inventory')}</h2>
        <p>
          {t(
            'Ganas una moneda por cada acierto inicial. Combina un color, un accesorio y un efecto. Puedes retirar cualquier objeto equipado.',
            'Earn one coin per first-try hit. Mix one color, one accessory and one effect. You can remove equipped items.',
          )}
        </p>
        {(['skin', 'hat', 'trail'] as const).map((kind, k) => (
          <section key={kind}>
            <h3>
              {[t('Colores', 'Colors'), t('Accesorios', 'Accessories'), t('Efectos', 'Effects')][k]}
            </h3>
            <div className="shop">
              {items.map((item, i) => {
                if (item.kind !== kind) return null
                const Icon = icons[i],
                  owned = p.journey.owned.includes(i),
                  active = p.journey.equipped.includes(i)
                return (
                  <button
                    key={i}
                    className={'object obj' + i}
                    disabled={!owned && coins(p) < item.cost}
                    aria-pressed={active}
                    onClick={() => {
                      if (!owned) {
                        ask(i)
                        return
                      }
                      ask(undefined)
                      set((old) => equip(old, i))
                    }}
                  >
                    <Icon size={28} />
                    <strong>{item[l]}</strong>
                    <small>
                      {owned ? (
                        active ? (
                          t('Quitar', 'Remove')
                        ) : (
                          t('Equipar', 'Equip')
                        )
                      ) : (
                        <>
                          <Coins size={14} />
                          {item.cost}
                        </>
                      )}
                    </small>
                  </button>
                )
              })}
            </div>
            {confirm !== undefined && items[confirm].kind === kind && (
              <div className="restorePreview" role="group">
                <strong>
                  {items[confirm][l]} · {items[confirm].cost} {t('monedas', 'coins')}
                </strong>
                <div className="backupActions">
                  <button className="secondary" onClick={() => ask(undefined)}>
                    {t('Cancelar', 'Cancel')}
                  </button>
                  <button
                    className="primary"
                    onClick={() => {
                      set((old) => equip(old, confirm))
                      ask(undefined)
                    }}
                  >
                    {t('Obtener y equipar', 'Get and equip')}
                  </button>
                </div>
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  )
}
