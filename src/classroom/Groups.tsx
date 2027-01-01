import { useEffect, useState } from 'react'
import { trans, type Lang } from '../core/engine'
import { concepts, conceptName } from '../core/concepts'
import { day, shift, reviewRun, focusPlan } from '../core/review'
import { useApp } from '../ui/context'
import { roster, logout, rpc, type Account } from './cloud'
import { alerts, average, download, percent, score, statusOf, workspace, type Group } from './analytics'
import type { Report } from './report'
import { Projects, Verify } from './Projects'
import { Assess } from './Assess'
import { Projector } from './Projector'
import { Charts } from './Charts'
export function StudentTasks({
  alias,
  compact,
  sync,
}: {
  alias: string
  compact?: boolean
  sync: string
}) {
  const { t, l, start } = useApp()
  const [group, set] = useState<Group>(),
    [error, warn] = useState(false),
    [version, reload] = useState(0)
  useEffect(() => {
    let live = true
    if (sync === 'saved')
      workspace()
        .then(([g]) => {
          if (live) {
            set(g)
            warn(false)
          }
        })
        .catch(() => {
          if (live) warn(true)
        })
    return () => {
      live = false
    }
  }, [sync, version])
  if (error)
    return (
      <button className="link" onClick={() => reload((v) => v + 1)}>
        {t('No se pudieron leer las tareas. Reintentar', 'Could not load tasks. Retry')}
      </button>
    )
  if (!group)
    return compact ? null : (
      <p>
        {t('Sin grupo asignado. Contacta con tu profesor.', 'No group assigned. Contact your teacher.')}
      </p>
    )
  const exams = <Assess group={group} key={group.id} alias={alias} compact={compact} l={l} />
  const tasks = compact ? group.tasks.filter((a) => score(a, alias) < 3).slice(0, 1) : group.tasks
  if (compact && !tasks.length) return exams
  return (
    <section className="card pad stack assignments">
      <div className="classTools">
        <h2>
          {t('Tareas', 'Assignments')} · {group.title}
        </h2>
        {!compact && (
          <button className="link" onClick={() => reload((v) => v + 1)}>
            {t('Actualizar', 'Refresh')}
          </button>
        )}
      </div>
      {exams}
      {!compact && <Projects group={group} alias={alias} l={l} key={group.id} />}
      {!tasks.length && (
        <p>{t('No hay tareas de práctica activas.', 'No active practice assignments.')}</p>
      )}
      {tasks.map((a) => (
        <div key={a.id} className="classTools">
          <div>
            <b>{conceptName(a.topic, l)}</b>
            <p>
              {t('Consigue 3 aciertos para el ', 'Get 3 correct by ')}
              {a.due}
            </p>
            <small>{statusOf(a, alias, l)}</small>
          </div>
          <button className="secondary" onClick={() => start(reviewRun(focusPlan(a.topic)))}>
            {t('Practicar tarea', 'Practice task')}
          </button>
        </div>
      ))}
    </section>
  )
}

function Analysis({ rows, l }: { rows: Report[]; l: Lang }) {
  const t = trans(l)
  const topics = concepts.filter((c) => rows.some((r) => r.skills.some((s) => s.id === c)))
  const flagged = rows.filter((r) => alerts(r, l))
  const mean = average(rows)
  return (
    <details className="insights">
      <summary>
        {t('Mapa de conceptos', 'Concept map')} · {t('Media', 'Mean')}{' '}
        {mean === null ? '–' : mean + '%'} · {flagged.length} {t('alertas', 'alerts')}
      </summary>
      <p>
        {t(
          'Precisión individual y media de quienes han practicado. El guion indica que faltan datos.',
          'Individual accuracy and mean for active learners. A dash means no data.',
        )}
      </p>
      <div className="heat" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th>Alias</th>
              <th>%</th>
              <th>{t('Media', 'Mean')}</th>
              {topics.map((c) => (
                <th key={c}>{conceptName(c, l)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.alias}>
                <th scope="row">{r.alias}</th>
                <td>{percent(r) ?? '–'}</td>
                <td>{mean ?? '–'}</td>
                {topics.map((c) => {
                  const s = r.skills.find((s) => s.id === c),
                    n = s ? percent(s) : null
                  return (
                    <td
                      key={c}
                      className={n === null ? '' : n < 60 ? 'low' : n < 85 ? 'mid' : 'high'}
                      title={s ? s.correct + '/' + s.attempts : ''}
                    >
                      {n === null ? '–' : n + '%'}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <b>
        {t(
          'Sin actividad, 7 días sin practicar o menos del 60 % tras 5 intentos',
          'No activity, 7 days inactive or below 60% after 5 attempts',
        )}
      </b>
      {flagged.map((r) => (
        <p key={r.alias}>
          {r.alias} · {alerts(r, l)}
        </p>
      ))}
    </details>
  )
}

export function Teacher({ account }: { account: Account }) {
  const [l, lang] = useState<Lang>('es'),
    [project, display] = useState(false)
  const t = trans(l)
  const [live, watch] = useState(false)
  const [data, set] = useState<Awaited<ReturnType<typeof roster>>>(),
    [groups, list] = useState<Group[]>([]),
    [active, select] = useState(''),
    [busy, wait] = useState(false),
    [error, warn] = useState(false),
    [ticket, show] = useState('')
  const group =
    groups.find((g) => g.id === active) ?? groups.find((g) => g.code === account.code) ?? groups[0]
  const rows = data?.rows.filter((r) => group?.students.includes(r.alias)) ?? []
  async function load() {
    wait(true)
    try {
      const [r, g] = await Promise.all([roster(), workspace()])
      set(r)
      list(g)
      warn(false)
    } catch {
      warn(true)
    } finally {
      wait(false)
    }
  }
  async function manage(action: string, val: string, extra = '', gid = group.id) {
    if (busy) return
    wait(true)
    warn(false)
    show('')
    try {
      const result =
        action === 'remove'
          ? await rpc('bq_assess', { action, gid, args: { alias: val } })
          : await rpc('bq_manage', { action, gid, val, extra })
      if (action === 'recover') {
        show(val + ' · ' + result)
        return
      }
      select(action === 'create' ? result : group.id)
      await load()
    } catch {
      warn(true)
    } finally {
      wait(false)
    }
  }
  useEffect(() => {
    void load()
  }, [])
  useEffect(() => {
    document.documentElement.lang = l
  }, [l])
  useEffect(() => {
    if (ticket) {
      const timer = setTimeout(() => show(''), 900000)
      return () => clearTimeout(timer)
    }
  }, [ticket])
  useEffect(() => {
    if (!live || project || busy) return
    const i = setInterval(() => {
      if (!document.hidden) void load()
    }, 30000)
    return () => clearInterval(i)
  }, [live, project, busy])
  if (project) return <Projector l={l} exit={() => display(false)} />
  const inactive = data?.rows.filter((r) => !groups.some((g) => g.students.includes(r.alias))) ?? []
  return (
    <div className="teacher classroom">
      <div className="classTools">
        <button
          className="secondary"
          onClick={() => {
            display(true)
            show('')
          }}
        >
          {t('Modo proyector', 'Projector mode')}
        </button>
        <h1>BitQuest · {t('Panel docente', 'Teacher dashboard')}</h1>
        <button className="link" onClick={() => lang(l === 'es' ? 'en' : 'es')}>
          {l === 'es' ? 'English' : 'Español'}
        </button>
        <button className="secondary" onClick={logout}>
          {t('Cerrar sesión', 'Sign out')}
        </button>
      </div>
      <section className="card pad stack">
        <div className="classTools">
          {group && (
            <>
              <label>
                {t('Grupo', 'Group')}{' '}
                <select
                  value={group.id}
                  disabled={busy}
                  onChange={(e) => {
                    select(e.target.value)
                    show('')
                  }}
                >
                  {groups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.title} ({g.students.length})
                    </option>
                  ))}
                </select>
              </label>
              <b>
                {t('Código del grupo', 'Class code')} · <code>{group.code}</code>
              </b>
              <button
                className="link"
                disabled={busy}
                onClick={() => {
                  if (
                    confirm(
                      t(
                        '¿Cambiar el código para nuevas altas? Las cuentas se mantienen.',
                        'Replace the registration code? Existing accounts will stay.',
                      ),
                    )
                  )
                    void manage('rotate', '')
                }}
              >
                {t('Cambiar código', 'Rotate code')}
              </button>
            </>
          )}
          <button className="primary" disabled={busy} onClick={load}>
            {t('Actualizar', 'Refresh')}
          </button>
        </div>
        {error && (
          <p role="alert" className="error">
            {t(
              'Revisa la conexión, el nombre del grupo y la fecha. Actualiza para comprobar los datos.',
              'Check connection, group name and date. Refresh to check your data.',
            )}
          </p>
        )}
        {!!data?.invalid && (
          <p role="alert">
            {t('Informes inválidos omitidos', 'Invalid reports skipped')} · {data.invalid}
          </p>
        )}
        {group && (
          <div className="stack" key={group.id}>
            <details>
              <summary>{t('Gestionar grupos y alumnos', 'Manage groups and students')}</summary>
              <form
                className="classAct"
                onSubmit={(e) => {
                  e.preventDefault()
                  const title = String(new FormData(e.currentTarget).get('title')).trim()
                  const button = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement
                  if (title) void manage(button?.value || 'create', title)
                  e.currentTarget.reset()
                }}
              >
                <label>
                  {t('Nombre de grupo', 'Group name')}
                  <input name="title" required maxLength={48} />
                </label>
                <button className="secondary" disabled={busy} value="create">
                  {t('Crear grupo', 'Create group')}
                </button>
                <button className="link" disabled={busy} value="rename">
                  {t('Renombrar actual', 'Rename current')}
                </button>
              </form>
              {ticket && (
                <div role="status" className="ticket">
                  <p>
                    {t(
                      'Entrega este código en privado tras verificar al alumno. Un solo uso durante 15 minutos.',
                      'Verify the student and give them this code in private. Single use within 15 minutes.',
                    )}
                  </p>
                  <strong>{ticket}</strong>
                  <button className="link" onClick={() => show('')}>
                    {t('Ocultar', 'Hide')}
                  </button>
                </div>
              )}
              {inactive.map((r) => (
                <div key={r.alias} className="classTools">
                  {r.alias} · {t('Sin grupo', 'Unassigned')}
                  <button
                    className="secondary"
                    disabled={busy}
                    onClick={() => void manage('move', r.alias)}
                  >
                    {t('Reincorporar aquí', 'Enroll here')}
                  </button>
                </div>
              ))}
              {group.students.map((alias) => (
                <div className="classTools" key={alias}>
                  <b>{alias}</b>
                  <button
                    className="link"
                    disabled={busy}
                    onClick={() => {
                      if (
                        confirm(
                          alias +
                            ' · ' +
                            t(
                              '¿Dar de baja del grupo? Conserva la cuenta y los resultados.',
                              'Unenroll? Account and results are kept.',
                            ),
                        )
                      )
                        void manage('remove', alias)
                    }}
                  >
                    {t('Dar de baja', 'Unenroll')}
                  </button>
                  {groups.length > 1 && (
                    <select
                      disabled={busy}
                      aria-label={t('Mover a otro grupo', 'Move to class') + ' ' + alias}
                      value={group.id}
                      onChange={(e) => {
                        const target = groups.find((g) => g.id === e.target.value)!
                        if (confirm(alias + ' → ' + target.title + '?'))
                          void manage('move', alias, '', target.id)
                      }}
                    >
                      {groups.map((g) => (
                        <option value={g.id} key={g.id}>
                          {g.title}
                        </option>
                      ))}
                    </select>
                  )}
                  <button
                    className="link"
                    disabled={busy}
                    onClick={() => void manage('recover', alias)}
                  >
                    {t('Generar código de recuperación', 'Generate recovery code')}
                  </button>
                </div>
              ))}
            </details>
            <details>
              <summary>
                {t('Tareas', 'Assignments')} · {group.tasks.length}
              </summary>
              <form
                className="classAct"
                onSubmit={(e) => {
                  e.preventDefault()
                  const f = new FormData(e.currentTarget)
                  void manage('assign', String(f.get('topic')), String(f.get('due')))
                }}
              >
                <label>
                  {t('Concepto', 'Concept')}{' '}
                  <select name="topic">
                    {concepts.map((c) => (
                      <option value={c} key={c}>
                        {conceptName(c, l)}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {t('Fecha límite', 'Due date')}
                  <input type="date" name="due" required min={day()} defaultValue={shift(day(), 7)} />
                </label>
                <button className="secondary" disabled={busy}>
                  {t('Asignar', 'Assign')}
                </button>
              </form>
              <small>
                {t(
                  'Se cuentan hasta tres nuevos aciertos por concepto. Se admite entrega tardía.',
                  'Up to three new correct answers per topic. Late submissions accepted.',
                )}
              </small>
              {group.tasks.map((a) => (
                <details key={a.id}>
                  <summary>
                    {conceptName(a.topic, l)} · {a.due} ·{' '}
                    {group.students.filter((alias) => score(a, alias) === 3).length}/
                    {group.students.length}
                  </summary>
                  {group.students.map((alias) => (
                    <p key={alias}>
                      {alias} · {statusOf(a, alias, l)}
                    </p>
                  ))}
                  <button
                    className="link"
                    disabled={busy}
                    onClick={() => {
                      if (confirm(t('¿Retirar esta tarea del grupo?', 'Remove assignment from group?')))
                        void manage('archive', a.id)
                    }}
                  >
                    {t('Archivar', 'Archive')}
                  </button>
                </details>
              ))}
            </details>
            <Assess key={group.id} group={group} l={l} />
            <label className="classAct">
              <input type="checkbox" checked={live} onChange={(e) => watch(e.target.checked)} />
              {t('Seguimiento en clase · actualizar cada 30 s', 'Live class · refresh every 30 s')}
            </label>
            <Projects key={'py' + group.id} group={group} l={l} rows={rows} />
            <Verify l={l} />
            {groups.length > 1 && (
              <details>
                <summary>{t('Comparar grupos', 'Compare classes')}</summary>
                {groups.map((g) => {
                  const members = data?.rows.filter((r) => g.students.includes(r.alias)) ?? [],
                    mean = average(members)
                  return (
                    <div key={g.id} className="compare">
                      <b>
                        {g.title} · {members.length}
                      </b>
                      <meter min={0} max={100} value={mean ?? 0} />
                      <b>{mean === null ? '—' : mean + '%'}</b>
                    </div>
                  )
                })}
                <small>
                  {t(
                    'Precisión media de quienes han practicado',
                    'Mean accuracy among active learners',
                  )}
                </small>
              </details>
            )}
            {!!rows.length && (
              <>
                <Analysis rows={rows} l={l} />
                <div className="classAct">
                  {t('Descargar grupo', 'Download class')}
                  {(['CSV', 'PDF'] as const).map((f) => (
                    <button
                      className="secondary"
                      key={f}
                      onClick={() => void download(f, group, rows, l).catch(() => warn(true))}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </>
            )}
            <Charts rows={rows} l={l} group={group} />
          </div>
        )}
      </section>
    </div>
  )
}
