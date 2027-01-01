import { useEffect, useState } from 'react'
import { type Lang, trans } from '../core/engine'
import { day, shift } from '../core/review'
import { rpc } from './cloud'
import { alerts, type Group } from './analytics'
import { advice, type Report } from './report'
import { runPython, type Result } from '../core/python'
import { useApp } from '../ui/context'
type Case = { input: string; out: string }
type Work = {
  alias: string
  source: string
  attempt: number
  stamp: string
  grade: number | null
  feedback: string | null
}
type Project = {
  id: string
  title: string
  level: number
  brief: string
  due: string
  tries: number
  rubric: string
  samples: Case[]
  hidden: Case[]
  work: Work[]
}
type Award = { alias: string; token: string; track: number; score: number; issued: string }
type Album = { projects: Project[]; awards: Award[]; ranking: { alias: string; xp: number }[] }
type Send = (action: string, args: object) => Promise<boolean>
type Exam = { title: string; due: string; results: Record<string, { grade: number; date: string }> }
export const tracks = (l: Lang) => {
  const t = trans(l)
  return [
    t('Fundamentos de informática', 'Computing basics'),
    t('Sistemas de numeración', 'Number systems'),
    t('Arquitectura de computadores', 'Computer architecture'),
    t('Pensamiento computacional', 'Computational thinking'),
    t('Fundamentos de programación', 'Programming basics'),
    t('Introducción a Python', 'Introduction to Python'),
    'BitQuest Master',
  ]
}
const skills = (l: Lang) => {
  const t = trans(l)
  return [
    t('Bits, texto y memoria', 'Bits, text and memory'),
    t('Binario, octal, decimal y hexadecimal', 'Binary, octal, decimal and hexadecimal'),
    t('CPU, buses y ensamblador', 'CPU, buses and assembly'),
    t('Secuencias, datos y decisiones', 'Sequences, data and decisions'),
    t('Bucles, funciones, listas y búsqueda', 'Loops, functions, lists and search'),
    t('Entradas, control de flujo y salida', 'Input, control flow and output'),
    t('Sistemas, algoritmos y programación', 'Systems, algorithms and programming'),
  ]
}
export async function diploma(a: Award, l: Lang) {
  const { jsPDF } = await import('jspdf'),
    d = new jsPDF({ orientation: 'landscape' }),
    t = trans(l)
  d.setFillColor('#101935')
    .rect(0, 0, 297, 210, 'F')
    .setDrawColor('#49dabb')
    .setLineWidth(1)
    .roundedRect(12, 12, 273, 186, 6, 6)
  const put = (v: string, y: number, n: number, c = '#ffffff') =>
    d.setTextColor(c).setFontSize(n).text(v, 148, y, { align: 'center' })
  put('BITQUEST   /   ' + String(a.track + 1).padStart(2, '0'), 35, 17, '#73ffe3')
  put(tracks(l)[a.track], 66, 30)
  put(a.alias, 94, 24)
  put(skills(l)[a.track], 116, 17)
  put(a.score + '%    /    ' + a.issued, 134, 16)
  put(
    a.token
      ? t('Certificado interno emitido por el docente', 'Internal certificate issued by teacher')
      : t('Certificado de práctica del perfil', 'Profile practice certificate'),
    156,
    13,
  )
  if (a.token) {
    put(a.token, 171, 11)
    d.textWithLink(t('Verificar en BitQuest', 'Verify on BitQuest'), 148, 184, {
      align: 'center',
      url: location.href.split('#')[0] + '#classroom/' + a.token,
    })
  }
  d.save('BitQuest-Track-' + (a.track + 1) + '.pdf')
}
export function Verify({ l }: { l: Lang }) {
  const t = trans(l),
    [id, set] = useState(location.hash.split('/')[1] ?? ''),
    [result, show] = useState('')
  async function verify() {
    show('…')
    try {
      const a = await rpc('bq_verify', { ticket: id.trim() })
      show(
        a
          ? [t('Válido', 'Valid'), a.alias, tracks(l)[a.track], a.score + '%', a.issued].join(' · ')
          : t('Código sin emitir o revocado', 'Unknown or revoked code'),
      )
    } catch {
      show(t('Comprueba el código y la conexión', 'Check code and connection'))
    }
  }
  return (
    <details className="card pad" open={!!location.hash.split('/')[1]}>
      <summary>{t('Verificar certificado', 'Verify certificate')}</summary>
      <input
        aria-label={t('Código de verificación', 'Verification code')}
        value={id}
        onChange={(e) => {
          set(e.target.value)
          show('')
        }}
      />
      <button className="secondary" onClick={() => void verify()}>
        {t('Verificar', 'Verify')}
      </button>
      <p role="status">{result}</p>
    </details>
  )
}
function Editor({ l, send }: { l: Lang; send: Send }) {
  const t = trans(l),
    [pub, add] = useState(1),
    [priv, hide] = useState(0)
  return (
    <details>
      <summary>{t('Asignar proyecto Python', 'Assign Python project')}</summary>
      <form
        className="stack"
        onSubmit={async (e) => {
          e.preventDefault()
          const form = e.currentTarget,
            f = new FormData(form)
          const cases = (key: string, n: number) =>
            Array.from({ length: n }, (_, i) => ({
              input: String(f.get(key + i)),
              out: String(f.get(key + 'out' + i)),
            }))
          if (
            await send('create', {
              title: f.get('title'),
              brief: f.get('brief'),
              level: +String(f.get('level')),
              tries: +String(f.get('tries')),
              due: f.get('due'),
              rubric: f.get('rubric'),
              samples: cases('pub', pub),
              hidden: cases('priv', priv),
            })
          ) {
            form.reset()
            add(1)
            hide(0)
          }
        }}
      >
        <label>
          {t('Título del proyecto', 'Project title')}
          <input name="title" required maxLength={60} />
        </label>
        <label>
          {t('Enunciado y objetivos', 'Brief and objectives')}
          <textarea name="brief" required maxLength={1500} />
        </label>
        <div className="classAct">
          <label>
            {t('Nivel', 'Level')}
            <select name="level">
              {[1, 2, 3].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <label>
            {t('Intentos', 'Attempts')}
            <input type="number" min="1" max="10" name="tries" required defaultValue="3" />
          </label>
          <label>
            {t('Fecha de entrega', 'Due date')}
            <input type="date" name="due" required defaultValue={shift(day(), 7)} />
          </label>
        </div>
        <label>
          {t('Criterios de evaluación', 'Grading rubric')}
          <textarea
            name="rubric"
            maxLength={500}
            defaultValue={t(
              'Funcionamiento 40%, pruebas 30%, eficiencia 20%, legibilidad 10%.',
              'Correctness 40%, tests 30%, efficiency 20%, readability 10%.',
            )}
          />
        </label>
        {['pub', 'priv'].map((key, i) => {
          const n = i ? priv : pub,
            change = i ? hide : add
          return (
            <div key={key}>
              <b>{i ? t('Casos privados', 'Private cases') : t('Casos públicos', 'Public cases')}</b>
              {Array.from({ length: n }, (_, j) => (
                <div className="pyGrid" key={j}>
                  <label>
                    {t('Entrada', 'Input')} {j + 1}
                    <textarea name={key + j} maxLength={350} />
                  </label>
                  <label>
                    {t('Salida esperada', 'Expected output')} {j + 1}
                    <textarea name={key + 'out' + j} maxLength={350} />
                  </label>
                </div>
              ))}
              <button type="button" className="link" disabled={n === 5} onClick={() => change(n + 1)}>
                + {i ? t('Caso privado', 'Private case') : t('Caso público', 'Public case')}
              </button>
              <button
                type="button"
                className="link"
                disabled={n <= (i ? 0 : 1)}
                onClick={() => change(n - 1)}
              >
                − {t('Quitar', 'Remove')}
              </button>
            </div>
          )
        })}
        <button className="primary">{t('Publicar proyecto', 'Publish project')}</button>
      </form>
    </details>
  )
}
function Check({ source, cases, l }: { source: string; cases: Case[]; l: Lang }) {
  const t = trans(l),
    [out, set] = useState<Result[]>(),
    [busy, wait] = useState(false),
    [error, warn] = useState(false)
  const ok = (r: Result, i: number) => !r.error && r.output.trim() === cases[i].out.trim()
  return (
    <div className="runCases">
      <button
        className="secondary"
        disabled={busy || !source.trim()}
        onClick={async () => {
          wait(true)
          warn(false)
          set(undefined)
          try {
            set(
              await runPython(
                source,
                cases.map((c) => c.input),
              ),
            )
          } catch {
            warn(true)
          } finally {
            wait(false)
          }
        }}
      >
        {busy ? '…' : t('Probar código', 'Run tests')}
      </button>
      {error && (
        <p role="alert">
          {t('Revisa la conexión o el tiempo de ejecución.', 'Check connection or execution time.')}
        </p>
      )}
      {out && (
        <div role="status">
          <b>
            {out.filter(ok).length}/{out.length} · {t('Pruebas superadas', 'Tests passed')}
          </b>
          {out.map((r, i) => (
            <div key={i}>
              {ok(r, i) ? '✓' : '✗'} {i + 1} · {r.count} {t('pasos', 'steps')}
              <pre>{r.error || r.output.slice(0, 500)}</pre>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
function Submit({ p, l, send }: { p: Project; l: Lang; send: Send }) {
  const { p: profile } = useApp(),
    t = trans(l)
  const [slot, pick] = useState(profile.draft),
    source = profile.projects[slot]?.source ?? ''
  return (
    <div className="stack">
      <a href="#lab/python" className="link">
        {t('Abrir el editor de Python', 'Open Python editor')} →
      </a>
      {profile.projects.length > 0 && p.work.length < p.tries && (
        <>
          <select
            aria-label={t('Programa que entregar', 'Program to submit')}
            value={slot}
            onChange={(e) => pick(+e.target.value)}
          >
            {profile.projects.map((v, i) => (
              <option key={i} value={i}>
                {v.name}
              </option>
            ))}
          </select>
          <pre>{source}</pre>
          <Check key={slot} source={source} cases={p.samples} l={l} />
          <button
            className="primary"
            disabled={!source.trim()}
            onClick={() => {
              if (
                confirm(
                  t(
                    '¿Enviar este programa al docente? Se usará un intento.',
                    'Send this program to the teacher? This uses an attempt.',
                  ),
                )
              )
                void send('submit', { id: p.id, source })
            }}
          >
            {t('Entregar proyecto', 'Submit project')} · {p.work.length + 1}/{p.tries}
          </button>
        </>
      )}
    </div>
  )
}
async function quarterly(l: Lang, students: string[], data: Album, exams: Exam[], period: string) {
  const t = trans(l),
    [year, quarter] = period.split('-').map(Number),
    { jsPDF } = await import('jspdf'),
    doc = new jsPDF()
  const inPeriod = (date: string) => {
    const d = new Date(date)
    return d.getFullYear() === year && Math.floor(d.getMonth() / 3) + 1 === quarter
  }
  let y = 25
  function line(s: string) {
    for (const part of doc.splitTextToSize(s, 175)) {
      if (y > 276) {
        doc.addPage()
        y = 22
      }
      doc.text(part, 17, y)
      y += 7
    }
  }
  doc.setFontSize(18)
  line('BitQuest   /   ' + year + '   /   T' + quarter)
  doc.setFontSize(11)
  line(t('Notas registradas por fecha de entrega', 'Grades by submission date'))
  for (const alias of students) {
    y += 5
    line(alias)
    const results = [
      ...exams.flatMap((e) => {
        const r = e.results[alias]
        return r && inPeriod(r.date) ? [[e.title, r.grade] as const] : []
      }),
      ...data.projects.flatMap((p) =>
        p.work
          .filter((w) => w.alias === alias && inPeriod(w.stamp))
          .map((w) => [p.title + ' #' + w.attempt, w.grade] as const),
      ),
    ]
    if (!results.length) line(t('Sin entregas', 'No submissions'))
    for (const [name, n] of results)
      line('   ' + name + '   /   ' + (n === null ? t('Pendiente', 'Pending') : n + '/10'))
  }
  doc.save('BitQuest-' + period + '.pdf')
}
export function Projects({
  group,
  l,
  alias,
  rows = [],
}: {
  group: Group
  l: Lang
  alias?: string
  rows?: Report[]
}) {
  const t = trans(l),
    [album, set] = useState<Album>(),
    [exams, sheets] = useState<Exam[]>([]),
    [busy, wait] = useState(false),
    [error, warn] = useState(false),
    [v, reload] = useState(0),
    [notice, note] = useState('')
  const now = new Date(),
    [period, choose] = useState(now.getFullYear() + '-' + (Math.floor(now.getMonth() / 3) + 1))
  useEffect(() => {
    let live = true
    Promise.all([
      rpc('bq_studio', { action: 'list', gid: group.id }),
      rpc('bq_assess', { action: 'list', gid: group.id }),
    ])
      .then(([a, e]) => {
        if (live) {
          set(a)
          sheets(e)
          warn(false)
        }
      })
      .catch(() => {
        if (live) warn(true)
      })
    return () => {
      live = false
    }
  }, [group, v])
  const send: Send = async (action, args) => {
    if (busy) return false
    wait(true)
    note('')
    try {
      await rpc('bq_studio', { action, args, gid: group.id })
      reload((i) => i + 1)
      note(t('Guardado en el aula', 'Saved to classroom'))
      return true
    } catch {
      warn(true)
      return false
    } finally {
      wait(false)
    }
  }
  if (error)
    return (
      <button className="link" onClick={() => reload(v + 1)}>
        {t('Revisar datos y volver a cargar proyectos', 'Check fields and reload projects')}
      </button>
    )
  if (!album) return <p>…</p>
  const { projects, awards, ranking } = album
  const dates = [...group.tasks, ...projects, ...exams].sort((a, b) => a.due.localeCompare(b.due))
  const joined = ranking.some((r) => r.alias === alias)
  const grades = [
    ...exams.flatMap((e) => Object.values(e.results).map((r) => r.grade)),
    ...projects.flatMap((p) => p.work.flatMap((w) => (w.grade === null ? [] : [w.grade]))),
  ]
  return (
    <section className="projectHub stack">
      <h2>
        {t('Proyectos de programación', 'Coding projects')} · {projects.length}
      </h2>
      {notice && <p role="status">{notice}</p>}
      {!alias && <Editor send={send} l={l} />}
      {projects.map((p) => (
        <details key={p.id}>
          <summary>
            {p.title} · {p.due} · {p.work.length} {t('entregas', 'submissions')}
          </summary>
          <p>
            {t('Nivel', 'Level')} {p.level} · {p.tries} {t('intentos permitidos', 'attempts allowed')} ·{' '}
            {day() > p.due ? t('Entrega tardía', 'Late submission') : t('En plazo', 'Open')}
          </p>
          <p>{p.brief}</p>
          <small>{p.rubric}</small>
          {[...p.samples, ...p.hidden].map((c, i) => (
            <pre key={i}>
              {i >= p.samples.length ? '🔒 ' : ''}
              {c.input} → {c.out}
            </pre>
          ))}
          {alias && <Submit l={l} p={p} send={send} />}
          {p.work.map((w) => (
            <details key={w.alias + w.attempt}>
              <summary>
                {w.alias} · #{w.attempt} · {day(new Date(w.stamp))} ·{' '}
                {w.grade === null ? t('Pendiente', 'Pending') : w.grade + '/10'}
              </summary>
              <pre>{w.source}</pre>
              <p>{w.feedback}</p>
              {!alias && (
                <>
                  <Check source={w.source} cases={[...p.samples, ...p.hidden]} l={l} />
                  <form
                    className="stack"
                    onSubmit={(e) => {
                      e.preventDefault()
                      const f = new FormData(e.currentTarget)
                      void send('grade', {
                        id: p.id,
                        alias: w.alias,
                        attempt: w.attempt,
                        grade: f.get('grade'),
                        feedback: f.get('feedback'),
                      })
                    }}
                  >
                    <label>
                      {t('Nota sobre 10', 'Grade out of 10')}
                      <input
                        type="number"
                        min="0"
                        max="10"
                        step=".01"
                        name="grade"
                        required
                        defaultValue={w.grade ?? ''}
                      />
                    </label>
                    <label>
                      {t('Comentario privado', 'Private feedback')}
                      <textarea name="feedback" defaultValue={w.feedback ?? ''} maxLength={1200} />
                    </label>
                    <button disabled={busy} className="primary">
                      {t('Guardar corrección', 'Save feedback')}
                    </button>
                  </form>
                </>
              )}
            </details>
          ))}
          {!alias && (
            <button
              className="link"
              onClick={() => {
                if (
                  confirm(
                    t(
                      '¿Archivar el proyecto y ocultar sus entregas?',
                      'Archive project and hide its submissions?',
                    ),
                  )
                )
                  void send('archive', { id: p.id })
              }}
            >
              {t('Archivar proyecto', 'Archive project')}
            </button>
          )}
        </details>
      ))}
      <details>
        <summary>
          {t('Calendario de entregas', 'Submission calendar')} · {dates.length}
        </summary>
        {dates.map((d, i) => (
          <p key={i}>
            <time>{d.due}</time> · {'title' in d ? d.title : d.topic}
          </p>
        ))}
      </details>
      {!alias && (
        <>
          <details>
            <summary>
              {t('Necesitan atención', 'Needs attention')} · {rows.filter((r) => alerts(r, l)).length}
            </summary>
            {rows
              .filter((r) => alerts(r, l))
              .map((r) => (
                <p key={r.alias}>
                  <strong>{r.alias}</strong> · {alerts(r, l)} → {advice(r, l)}
                </p>
              ))}
          </details>
          <details>
            <summary>
              {t(
                'Distribución de notas e informe trimestral',
                'Grade distribution and quarterly report',
              )}
            </summary>
            <p>
              {t(
                'Todas las entregas calificadas de actividades activas',
                'All graded submissions for active activities',
              )}
            </p>
            {[0, 5, 7, 9].map((a, i) => {
              const b = [5, 7, 9, 11][i],
                n = grades.filter((g) => g >= a && g < b).length
              return (
                <p key={i}>
                  {a} – {i === 3 ? 10 : '< ' + b} <progress max={grades.length || 1} value={n} /> {n}
                </p>
              )
            })}
            <select
              aria-label={t('Trimestre', 'Quarter')}
              value={period}
              onChange={(e) => choose(e.target.value)}
            >
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i} value={now.getFullYear() - Math.floor(i / 4) + '-' + (1 + (i % 4))}>
                  {now.getFullYear() - Math.floor(i / 4)} · T{1 + (i % 4)}
                </option>
              ))}
            </select>
            <button
              className="secondary"
              onClick={() => void quarterly(l, group.students, album, exams, period)}
            >
              {t('PDF trimestral', 'Quarterly PDF')}
            </button>
          </details>
        </>
      )}
      <details>
        <summary>
          {t('Certificados docentes', 'Teacher certificates')} · {awards.length}
        </summary>
        {!alias && !!group.students.length && (
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault()
              const f = new FormData(e.currentTarget)
              void send('award', Object.fromEntries(f))
            }}
          >
            <p>
              {t(
                'Emite tras revisar las evidencias. El código permite consultar alias, itinerario, nota y fecha.',
                'Review evidence before issuing. Anyone with the code can see alias, track, score and date.',
              )}
            </p>
            <select name="alias" aria-label={t('Alumno', 'Student')}>
              {group.students.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <select name="track" aria-label={t('Itinerario', 'Track')}>
              {tracks(l).map((a, i) => (
                <option key={i} value={i}>
                  {a}
                </option>
              ))}
            </select>
            <label>
              {t('Rendimiento', 'Performance')} %
              <input required type="number" name="score" min="0" max="100" />
            </label>
            <button className="primary" disabled={busy}>
              {t('Emitir certificado', 'Issue certificate')}
            </button>
          </form>
        )}
        {awards.map((a) => (
          <div key={a.token}>
            <b>
              {tracks(l)[a.track]} · {a.alias} · {a.score}%
            </b>
            <p>{a.token}</p>
            <button className="secondary" onClick={() => void diploma(a, l)}>
              {t('Descargar certificado', 'Download certificate')}
            </button>
            {!alias && (
              <button
                className="link"
                onClick={() => {
                  if (confirm(t('¿Invalidar el código?', 'Revoke this code?')))
                    void send('revoke', { token: a.token, alias: a.alias })
                }}
              >
                {t('Revocar', 'Revoke')}
              </button>
            )}
          </div>
        ))}
      </details>
      <details>
        <summary>{t('Clasificación voluntaria', 'Opt-in ranking')}</summary>
        {alias && (
          <button className="secondary" onClick={() => void send('rank', { join: !joined })}>
            {joined
              ? t('Salir de la clasificación', 'Leave ranking')
              : t('Compartir alias y XP con participantes', 'Share alias and XP with participants')}
          </button>
        )}
        {ranking
          .slice()
          .sort((a, b) => b.xp - a.xp)
          .map((r, i) => (
            <p key={r.alias}>
              {i + 1} · {r.alias} · {r.xp} XP
            </p>
          ))}
      </details>
    </section>
  )
}
