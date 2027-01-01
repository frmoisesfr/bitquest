import { average, download, type Group } from './analytics'
import type { Concept } from '../core/concepts'
import { useState } from 'react'
import { conceptName } from '../core/concepts'
import { worlds } from '../core/academy'
import { accuracy, rankIndex, ranks } from '../core/progress'
import { trans, type Lang } from '../core/engine'
import { day, shift } from '../core/review'
import { advice, trend, type Report } from './report'
import { Meter } from '../ui/context'

export function Charts({ rows, l, group }: { rows: Report[]; l: Lang; group?: Group }) {
  const t = trans(l)
  const [selected, select] = useState('')
  const [query, filter] = useState('')
  const list = rows.filter((r) => r.alias.toLowerCase().includes(query.toLowerCase().trim()))
  const r = list.find((r) => r.alias === selected) ?? list[0]
  if (!rows.length)
    return (
      <p>
        {t(
          'Aún no hay alumnos. Comparte el código del grupo para empezar.',
          'No students yet. Share the class code to get started.',
        )}
      </p>
    )
  return (
    <section className="classChart">
      <div className="roster">
        <label>
          {t('Alumnos', 'Students')} · {rows.length}
          <input
            type="search"
            placeholder={t('Buscar alias', 'Find alias')}
            value={query}
            onChange={(e) => filter(e.target.value)}
          />
        </label>
        <div>
          {list.map((a) => (
            <button key={a.alias} onClick={() => select(a.alias)} aria-pressed={a === r}>
              <b>{a.alias}</b>{' '}
              <small>
                {a.completed}/100 · {a.attempts ? accuracy(a.correct, a.attempts) + '%' : '—'}
              </small>
              <Meter value={a.completed} max={100} />
            </button>
          ))}
        </div>
      </div>
      {r ? (
        <Detail mean={average(rows)} group={group} key={r.alias} r={r} l={l} />
      ) : (
        <p>{t('Sin coincidencias', 'No results')}</p>
      )}
    </section>
  )
}

function Detail({ r, l, group, mean }: { r: Report; l: Lang; group?: Group; mean: number | null }) {
  const t = trans(l)
  const [index, select] = useState(6)
  const delta = trend(r.history)
  const dates = Array.from({ length: 7 }, (_, i) => shift(day(), i - 6))
  const week = dates.map(
    (date) => r.history.find((a) => a.date === date) ?? { date, attempts: 0, correct: 0, reviews: 0 },
  )
  const max = Math.max(1, ...week.map((a) => a.attempts))
  const current = week[index]
  const labels = {
    secure: t('Afianzado', 'Consolidated'),
    learning: t('En curso', 'Learning'),
    miss: t('Error pendiente', 'Missed'),
    review: t('Repasar', 'Review'),
  }
  return (
    <div className="studentData stack">
      <div className="classTools">
        <h2>{r.alias}</h2>
        {group && (
          <button className="secondary" onClick={() => void download('PDF', group, [r], l, mean)}>
            {t('Informe individual PDF', 'Individual PDF report')}
          </button>
        )}
      </div>
      {!!r.events?.length && (
        <details>
          <summary>
            {t('Historial de ejercicios', 'Exercise history')} · {r.events.length}
          </summary>
          <div className="heat">
            {r.events
              .slice()
              .reverse()
              .map((e, i) => {
                const [date, c, mark] = e.split(' ')
                return (
                  <p key={i}>
                    {date} · {conceptName(c as Concept, l)} · {mark === '1' ? '✓' : t('Error', 'Miss')}
                  </p>
                )
              })}
          </div>
        </details>
      )}
      <small>
        {ranks(l)[rankIndex(r.xp)]} · {r.xp} XP · {t('Última actividad', 'Last activity')}{' '}
        {r.last || '—'}
      </small>
      <div className="stats">
        <div>
          <b>{r.completed}/100</b>
          <small>{t('Etapas', 'Stages')}</small>
        </div>
        <div>
          <b>
            {r.correct}/{r.attempts}
          </b>
          <small>{t('Aciertos', 'Correct')}</small>
        </div>
        <div>
          <b>{r.attempts ? accuracy(r.correct, r.attempts) + '%' : '—'}</b>
          <small>{t('Primer intento', 'First try')}</small>
        </div>
      </div>
      <p>
        {worlds[Math.min(19, Math.floor(r.completed / 5))]} · {t('Etapas superadas', 'Stages passed')}{' '}
        {Math.min(5, r.completed - Math.min(19, Math.floor(r.completed / 5)) * 5)}/5
      </p>
      <div className="resultBox">
        <b>{t('Siguiente paso', 'Next step')}</b>
        <p>{advice(r, l)}</p>
      </div>
      <h3>{t('Últimos siete días', 'Last seven days')}</h3>
      <div className="classWeek">
        {week.map((a, i) => (
          <button
            key={a.date}
            aria-label={a.date + ' · ' + a.correct + '/' + a.attempts}
            aria-pressed={i === index}
            onClick={() => select(i)}
          >
            <span>{a.attempts}</span>
            <div>
              <i style={{ height: (100 * a.attempts) / max + '%' }}>
                <i style={{ height: a.attempts ? (100 * a.correct) / a.attempts + '%' : 0 }} />
              </i>
            </div>
            <small>{a.date.slice(-2)}</small>
          </button>
        ))}
      </div>
      <small aria-live="polite">
        {current.date} ·{' '}
        <strong className="good">
          {current.correct} {current.correct === 1 ? t('acierto', 'correct') : t('aciertos', 'correct')}
        </strong>{' '}
        · {current.attempts - current.correct}{' '}
        {current.attempts - current.correct === 1 ? t('error', 'miss') : t('errores', 'misses')} ·{' '}
        {current.reviews} {current.reviews === 1 ? t('repaso', 'review') : t('repasos', 'reviews')}
      </small>
      <p>
        {delta === null
          ? t(
              'Para comparar la precisión hacen falta cinco intentos en cada periodo de siete días.',
              'Accuracy trends need five attempts in each seven-day period.',
            )
          : (delta > 0 ? '+' : '') +
            delta +
            t(
              ' puntos de precisión frente a los siete días anteriores.',
              ' accuracy points vs. the previous seven days.',
            )}
      </p>
      {r.skills.length > 0 && <h3>{t('Precisión por concepto', 'Accuracy by skill')}</h3>}
      {r.skills.map((s) => (
        <div key={s.id}>
          <b>{conceptName(s.id, l)}</b>
          <small>
            {' '}
            · {labels[s.status]} · {s.correct}/{s.attempts}
          </small>
          <Meter value={s.correct} max={s.attempts} />
        </div>
      ))}
    </div>
  )
}
