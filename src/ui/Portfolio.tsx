import { useApp } from './context'
import { tracks, diploma } from '../classroom/Projects'
import { day, focusPlan, reviewRun, shift } from '../core/review'
import { badges, accuracy } from '../core/progress'
import { groupOf, conceptName, concepts } from '../core/concepts'
import { Robot } from './Robot'
import { Bit } from './Adventure'
export function Portfolio() {
  const { p, t, l, set, go } = useApp()
  const earned = badges(p).filter((b) => b.earned)
  return (
    <section className="card pad stack">
      <h2>{t('Vitrina personal', 'Showcase')}</h2>
      <button
        className={'personal room' + p.room}
        onClick={() => go('bit')}
        aria-label={t('Personalizar avatar', 'Customise avatar')}
      >
        <Robot>
          <Bit pose="idle" />
        </Robot>
      </button>
      <div className="classAct">
        {earned.slice(-4).map((b) => (
          <span className="varChip" key={b.title}>
            ★ {b.title}
          </span>
        ))}
      </div>
      <h3>
        {t('Mis programas', 'My programs')} · {p.projects.length}
      </h3>
      {p.projects.map((f, i) => (
        <a key={i} href="#lab/python" className="link" onClick={() => set((o) => ({ ...o, draft: i }))}>
          {f.name} · {f.source.split('\n').length} {t('líneas', 'lines')} ↗
        </a>
      ))}
      <a className="link" href="#lab/python">
        + {t('Crear en Python', 'Create in Python')}
      </a>
      <h3>{t('Itinerarios de práctica', 'Practice tracks')}</h3>
      {tracks(l).map((name, i) => {
        const [first, end] = [
          [0, 8],
          [0, 6],
          [8, 11],
          [11, 15],
          [15, 19],
          [19, 20],
          [0, 20],
        ][i]
        const skills = concepts
          .filter((c) => groupOf(c) >= first && groupOf(c) < end)
          .map((c) => p.journal[c])
        const score = accuracy(
          skills.reduce((a, s) => a + (s?.correct ?? 0), 0),
          skills.reduce((a, s) => a + (s?.attempts ?? 0), 0),
        )
        return (
          <button
            className="secondary"
            key={name}
            disabled={p.completed < end * 5}
            onClick={() =>
              void diploma(
                {
                  issued: day(),
                  score,
                  track: i,
                  alias: p.name || t('Explorador', 'Explorer'),
                  token: '',
                },
                l,
              )
            }
          >
            {name} ·{' '}
            {p.completed >= end * 5
              ? 'PDF'
              : Math.max(0, p.completed - first * 5) + '/' + (end - first) * 5}
          </button>
        )
      })}
    </section>
  )
}
export function Plan() {
  const { p, t, l, start } = useApp()
  const ordered = concepts
    .filter((c) => p.journal[c])
    .map((id) => {
      const s = p.journal[id]!,
        correct = s.recent.filter(Boolean).length
      return { id, s, estimate: Math.round(((correct + 1) * 100) / (s.recent.length + 2)) }
    })
    .sort((a, b) => a.estimate - b.estimate || a.s.due.localeCompare(b.s.due))
  if (!ordered.length) return null
  const first = ordered[0],
    again = p.last && p.last <= shift(day(), -7)
  return (
    <details className="card pad">
      <summary>
        {t('Mi plan de estudio', 'My study plan')} ·{' '}
        {again ? t('Volver en 3 pasos', 'Return in 3 steps') : conceptName(first.id, l)}
      </summary>
      <p>
        {t(
          'Estimación del siguiente acierto según los últimos diez intentos. Empieza por el concepto más débil y repasa los demás en su fecha.',
          'Next-answer estimate based on your last ten attempts. Start with the weakest skill and review the others on their due dates.',
        )}
      </p>
      {ordered.slice(0, 3).map(({ id, s, estimate }) => (
        <button key={id} className="link" onClick={() => start(reviewRun(focusPlan(id)))}>
          {conceptName(id, l)} · {estimate}% · {s.due <= day() ? t('Hoy', 'Today') : s.due} →
        </button>
      ))}
      {first.estimate >= 80 && (
        <a href="#lab/bitbot" className="link">
          {t(
            'Reto especial · resuelve una isla con tres estrellas',
            'Special challenge · earn three stars on an island',
          )}
        </a>
      )}
    </details>
  )
}
