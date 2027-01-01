import { useEffect, useState } from 'react'
import { conceptName, type Concept } from '../core/concepts'
import { trans, type Lang } from '../core/engine'
import { day, shift } from '../core/review'
import { rpc } from './cloud'
import { type Group } from './analytics'
const pool = [
  'length',
  'ones',
  'bin-dec',
  'bytes',
  'alu',
  'math',
  'sequence',
  'input',
  'trace',
  'assign',
  'operator',
  'swap',
  'branch',
  'times',
  'counter',
  'sum',
  'while',
] as const
type TaskTopic = (typeof pool)[number]
type Entry = { topic: TaskTopic; weight: number }
type Parameters = [number | string, number, number]
type Mark = {
  grade: number
  date: string
  marks: boolean[]
  questions: Parameters[]
  answers: string[]
}
type Sheet = {
  id: string
  title: string
  level: number
  spec: Entry[]
  due: string
  exam: boolean
  results: Record<string, Mark>
}
const ask = (gid: string, action: string, args: object = {}) => rpc('bq_assess', { action, gid, args })
export function paperText(key: TaskTopic, params: Parameters, l: Lang) {
  const [a, b, c] = params,
    t = trans(l)
  return {
    length: t('Número de bits', 'Bit count') + ' · ' + a,
    ones: t('Bits a uno', 'Set bits') + ' · ' + a,
    'bin-dec': a + '₂ → ?₁₀',
    bytes: a + ' B → ? bits',
    alu: 'ACC = ' + a + ' · ADD ' + b + ' · ACC = ?',
    math: 'SET ' + a + ' · ADD ' + b + ' · SUB ' + c + ' · ACC (8 bits) = ?',
    sequence: a + ' → + ' + b + ' → × ' + c + ' → ?',
    input: t('LEER ', 'READ ') + a + ' · + ' + b + t(' · MOSTRAR · + ', ' · PRINT · + ') + c,
    trace: a + ' → + ? → ' + b,
    assign: 'x ← ' + a + ' · x ← x + ' + b + ' · x = ?',
    operator: a + ' + ' + b + ' × ' + c + ' = ?',
    swap: 'x ← ' + a + ' · y ← ' + b + ' · aux ← x · x ← y · y ← aux · y = ?',
    branch: t('SI ', 'IF ') + a + ' ≥ ' + b + ' → ' + (b + 1) + t(' · SINO ', ' · ELSE ') + (b + 2),
    times: c + ' × (' + t('avanzar ', 'move ') + b + ') · ' + t('¿Pasos?', 'Steps?'),
    counter: 'i ← ' + a + ' · ' + c + ' × (i ← i + ' + b + ') · i = ?',
    sum: 's ← 0 · i = 1 … ' + c + ' · s ← s + i · s = ?',
    while: 'x ← ' + a + ' · ' + t('MIENTRAS ', 'WHILE ') + 'x < ' + (+a + c) + ' · x ← x + 1 · x = ?',
  }[key]
}
function Editor({ l, submit, busy }: { l: Lang; submit: (v: object) => void; busy: boolean }) {
  const t = trans(l)
  const [spec, modify] = useState<Entry[]>([
    { topic: 'length', weight: 1 },
    { topic: 'ones', weight: 1 },
    { topic: 'bin-dec', weight: 1 },
  ])
  return (
    <details>
      <summary>{t('Crear tarea o examen', 'Create assignment or exam')}</summary>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault()
          const f = new FormData(e.currentTarget)
          submit({
            title: String(f.get('title')).trim(),
            level: +String(f.get('difficulty')),
            due: f.get('due'),
            exam: f.get('type') === 'exam',
            spec,
          })
        }}
      >
        <label>
          {t('Título', 'Title')}
          <input required name="title" maxLength={60} />
        </label>
        <div className="classAct">
          <label>
            {t('Modalidad', 'Mode')}{' '}
            <select name="type">
              <option value="exam">{t('Examen', 'Exam')}</option>
              <option value="work">{t('Tarea', 'Assignment')}</option>
            </select>
          </label>
          <label>
            {t('Dificultad', 'Difficulty')}{' '}
            <select name="difficulty">
              {[1, 2, 3].map((i) => (
                <option key={i}>{i}</option>
              ))}
            </select>
          </label>
          <label>
            {t('Entrega', 'Due')}
            <input type="date" name="due" required min={day()} defaultValue={shift(day(), 7)} />
          </label>
        </div>
        <small>
          {t(
            'Cada alumno recibe valores aleatorios. La nota sobre 10 se pondera con los pesos de cada pregunta. Una entrega por alumno.',
            'Each learner receives randomized values. Scores out of 10 use each question’s weight. One submission per learner.',
          )}
        </small>
        {spec.map((q, i) => (
          <div className="classAct" key={i}>
            <label>
              {t('Ejercicio ', 'Exercise ')}
              {i + 1}{' '}
              <select
                value={q.topic}
                onChange={(e) =>
                  modify(
                    spec.map((a, j) => (i === j ? { ...a, topic: e.target.value as TaskTopic } : a)),
                  )
                }
              >
                {pool.map((k) => (
                  <option key={k} value={k}>
                    {conceptName(k, l)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t('Peso', 'Weight')}{' '}
              <select
                value={q.weight}
                onChange={(e) =>
                  modify(spec.map((a, j) => (i === j ? { ...a, weight: +e.target.value } : a)))
                }
              >
                {Array.from({ length: 10 }, (_, i) => (
                  <option key={i}>{i + 1}</option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className="link"
              disabled={spec.length === 1}
              onClick={() => modify(spec.filter((_, j) => i !== j))}
            >
              {t('Quitar', 'Remove')}
            </button>
          </div>
        ))}
        <div className="classAct">
          <button
            type="button"
            className="secondary"
            disabled={spec.length >= 20}
            onClick={() => modify([...spec, { topic: 'assign', weight: 1 }])}
          >
            {t('Añadir ejercicio', 'Add exercise')}
          </button>
          <button className="primary" disabled={busy}>
            {t('Publicar al grupo', 'Publish to group')}
          </button>
        </div>
      </form>
    </details>
  )
}
export function Assess({
  group,
  l,
  alias,
  compact,
}: {
  group: Group
  l: Lang
  alias?: string
  compact?: boolean
}) {
  const t = trans(l)
  const [sheets, list] = useState<Sheet[]>([]),
    [busy, wait] = useState(false),
    [error, warn] = useState(false),
    [version, reload] = useState(0),
    [paper, show] = useState<{ id: string; qs: Parameters[] }>()
  const gid = group.id
  useEffect(() => {
    let live = true
    ask(gid, 'list')
      .then((data) => {
        if (live) {
          list(data)
          warn(false)
        }
      })
      .catch(() => {
        if (live) warn(true)
      })
    return () => {
      live = false
    }
  }, [group, version])
  async function send(action: string, args: { id?: string; answers?: string[] }) {
    if (busy) return
    wait(true)
    warn(false)
    try {
      const result = await ask(gid, action, args)
      if (action === 'start') show({ id: args.id!, qs: result })
      else {
        show(undefined)
        reload((v) => v + 1)
      }
    } catch {
      warn(true)
    } finally {
      wait(false)
    }
  }
  const visible = compact ? sheets.filter((s) => !Object.hasOwn(s.results, alias!)).slice(0, 1) : sheets
  if (!visible.length && alias && !error) return null
  return (
    <section className={'assess stack ' + (compact ? 'card pad assignments' : '')}>
      {!alias && <Editor l={l} submit={(args) => void send('create', args)} busy={busy} />}
      {error && (
        <button className="link" onClick={() => reload((v) => v + 1)}>
          {t(
            'Comprueba tu conexión y actualiza las entregas',
            'Check your connection and refresh submissions',
          )}
        </button>
      )}
      {visible.map((s) => {
        const title = (s.exam ? t('Examen', 'Exam') : t('Tarea', 'Assignment')) + ' · ' + s.title
        const overdue = day() > s.due
        return (
          <div key={s.id} className="examBox">
            <div className="classTools">
              <b>{title}</b>
              <small>
                {s.due} · {t('Nivel', 'Level')} {s.level} · {s.spec.length}{' '}
                {t('ejercicios', 'exercises')}
              </small>
              {!alias && (
                <button
                  className="link"
                  disabled={busy}
                  onClick={() => {
                    if (confirm(t('¿Archivar esta actividad?', 'Archive activity?')))
                      void send('archive', { id: s.id })
                  }}
                >
                  {t('Archivar actividad', 'Archive activity')}
                </button>
              )}
            </div>
            {!alias && (
              <p>
                {Object.keys(s.results).length}/{group.students.length} {t('entregas', 'submissions')}
              </p>
            )}
            {(alias ? [alias] : group.students).map((name) => {
              const r = Object.hasOwn(s.results, name) ? s.results[name] : undefined
              if (!r)
                return (
                  <p key={name}>
                    {name} · {overdue ? t('Vencida', 'Overdue') : t('Pendiente', 'Pending')}
                  </p>
                )
              return (
                <details key={name}>
                  <summary>
                    {name} · {r.grade}/10 ·{' '}
                    {day(new Date(r.date)) > s.due
                      ? t('Entrega tardía', 'Late submission')
                      : t('Entregada', 'Submitted')}
                  </summary>
                  {s.spec.map(({ topic, weight }, i) => (
                    <div key={i} className="examLine">
                      <small>
                        {i + 1} · {conceptName(topic as Concept, l)} × {weight}
                      </small>
                      <p>{paperText(topic, r.questions[i], l)}</p>
                      <b>
                        {r.answers[i]} {r.marks[i] ? '✓' : '✗ ' + t('Repasar', 'Review')}
                      </b>
                    </div>
                  ))}
                </details>
              )
            })}
            {alias &&
              !Object.hasOwn(s.results, alias) &&
              (compact ? (
                <a className="link" href="#classroom">
                  {t('Ir a la actividad', 'Open activity')} →
                </a>
              ) : paper?.id !== s.id ? (
                <button
                  className="secondary"
                  disabled={busy}
                  onClick={() => void send('start', { id: s.id })}
                >
                  {t('Abrir actividad', 'Start activity')}
                </button>
              ) : (
                <form
                  className="stack"
                  onSubmit={(e) => {
                    e.preventDefault()
                    const values = new FormData(e.currentTarget)
                    if (
                      confirm(
                        t(
                          '¿Entregar para corregir? Solo se permite una entrega.',
                          'Submit for grading? Only one submission is allowed.',
                        ),
                      )
                    )
                      void send('submit', {
                        id: s.id,
                        answers: s.spec.map((_, i) => String(values.get('q' + i))),
                      })
                  }}
                >
                  {s.spec.map(({ topic, weight }, i) => (
                    <label className="examLine" key={i}>
                      {i + 1} · {conceptName(topic, l)} × {weight}
                      <p>{paperText(topic, paper.qs[i], l)}</p>
                      <input
                        required
                        name={'q' + i}
                        inputMode="numeric"
                        pattern="[0-9]{1,6}"
                        maxLength={6}
                        autoComplete="off"
                      />
                    </label>
                  ))}
                  <button className="primary" disabled={busy}>
                    {t('Entregar para corregir', 'Submit for grading')}
                  </button>
                </form>
              ))}
          </div>
        )
      })}
    </section>
  )
}
