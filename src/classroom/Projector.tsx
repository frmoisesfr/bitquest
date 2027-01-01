import { useState } from 'react'
import { generate } from '../core/academy'
import { trans, type Lang } from '../core/engine'
import { concepts, conceptName, type Concept } from '../core/concepts'
import { focusPlan, reviewRun } from '../core/review'
export function Projector({ l, exit }: { l: Lang; exit: () => void }) {
  const t = trans(l)
  function draw(topic: Concept) {
    return generate(reviewRun(focusPlan(topic)), 0, 1, l)
  }
  const [q, set] = useState(() => draw('bin-dec')),
    [n, show] = useState(0)
  function next(c: Concept) {
    show(0)
    set(draw(c))
  }
  return (
    <main className="projector stack">
      <div className="classTools">
        <h1>BitQuest · {t('Proyector', 'Projector')}</h1>
        <button className="secondary" onClick={exit}>
          {t('Volver al panel', 'Back to dashboard')}
        </button>
      </div>
      <div className="classTools">
        <select
          aria-label={t('Concepto', 'Concept')}
          value={q.topic}
          onChange={(e) => next(e.target.value as Concept)}
        >
          {concepts.map((c) => (
            <option key={c} value={c}>
              {conceptName(c, l)}
            </option>
          ))}
        </select>
        <a href="#lab/code" target="_blank" rel="noopener" className="link">
          {t('Abrir laboratorio sin datos del aula', 'Open lab without classroom data')} ↗
        </a>
      </div>
      <section className="card pad stack">
        <p>{q.ask}</p>
        <strong>{q.value}</strong>
        {q.choices && <p>{q.choices.join(' · ')}</p>}
        {n > 0 && <p>{q.hint}</p>}
        {n > 1 &&
          q.steps.slice(0, n - 1).map((s, i) => (
            <div key={i}>
              <b>{s.title}</b>
              <p>{s.body}</p>
            </div>
          ))}
        {n > q.steps.length && <strong>{q.answer}</strong>}
        <div className="classTools">
          <button className="primary" disabled={n > q.steps.length} onClick={() => show(n + 1)}>
            {n ? t('Siguiente paso', 'Next step') : t('Mostrar pista', 'Show hint')}
          </button>
          <button className="secondary" onClick={() => next(q.topic)}>
            {t('Nuevo ejercicio', 'New exercise')}
          </button>
        </div>
      </section>
    </main>
  )
}
