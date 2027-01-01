import { useEffect, useRef, useState } from 'react'
import { EditorView, basicSetup } from 'codemirror'
import { python } from '@codemirror/lang-python'
import { oneDark } from '@codemirror/theme-one-dark'
import { EditorState } from '@codemirror/state'
import { useApp } from './context'
import { runPython, type Result } from '../core/python'
import { templates, bridge, challenges } from '../core/projects'
export default function Python() {
  const { t, l, p, set } = useApp()
  const samples = templates(l)
  const n = Number(location.hash.split('/')[2]) - 16
  const challenge = challenges(l)[n]
  const example = samples[n + 1]
  const projects = p.projects
  const draft = projects[p.draft] ?? {
    name: String(samples[0][0]),
    source: String(samples[0][1]),
    input: String(samples[0][2]),
  }
  const [revision, refresh] = useState(0)
  const [busy, wait] = useState(false),
    [error, warn] = useState(''),
    [result, show] = useState<Result>(),
    [step, go] = useState(0),
    [auto, play] = useState(false),
    [ops, blocks] = useState([0, 2, 3]),
    [line, type] = useState('')
  const mount = useRef<HTMLDivElement>(null),
    view = useRef<EditorView>(undefined),
    job = useRef<AbortController>(undefined)
  function reset() {
    job.current?.abort()
    wait(false)
    play(false)
    show(undefined)
    warn('')
  }
  function patch(delta: Partial<typeof draft>) {
    reset()
    set((old) => {
      const list = old.projects.slice()
      list[old.draft] = { ...(list[old.draft] ?? draft), ...delta }
      return { ...old, projects: list }
    })
  }
  useEffect(() => {
    const v = new EditorView({
      parent: mount.current!,
      doc: draft.source,
      extensions: [
        basicSetup,
        python(),
        oneDark,
        EditorView.lineWrapping,
        EditorState.transactionFilter.of((tr) => (tr.newDoc.length > 6000 ? [] : tr)),
        EditorView.contentAttributes.of({
          'aria-label': 'Python',
          autocapitalize: 'off',
          spellcheck: 'false',
        }),
        EditorView.updateListener.of((u) => {
          if (u.docChanged) patch({ source: u.state.doc.toString() })
        }),
      ],
    })
    view.current = v
    return () => {
      job.current?.abort()
      v.destroy()
    }
  }, [p.draft, revision])
  const last = (result?.steps.length ?? 1) - 1
  useEffect(() => {
    if (!auto || !result) return
    if (step >= last) {
      play(false)
      return
    }
    const id = setTimeout(() => go(step + 1), 540)
    return () => clearTimeout(id)
  }, [auto, result, step, last])
  function create(name: string, source: string, input: string) {
    if (projects.length >= 12) return
    reset()
    refresh((v) => v + 1)
    set((old) => {
      const list = [...old.projects, { name, source, input }]
      return { ...old, draft: list.length - 1, projects: list }
    })
  }
  async function run(mode: 'run' | 'step' | 'auto', src = draft.source) {
    if (!projects.length) patch({})
    reset()
    const controller = (job.current = new AbortController())
    wait(true)
    try {
      const [r] = await runPython(src, [draft.input], true, controller.signal)
      if (controller.signal.aborted) return
      show(r)
      go(mode === 'run' ? r.steps.length - 1 : 0)
      play(mode === 'auto')
    } catch (e) {
      if (!controller.signal.aborted)
        warn(
          t(
            'No se pudo ejecutar. Comprueba la red en la primera carga o revisa los bucles. ',
            'Check your first connection or loops. ',
          ) + (e as Error).message,
        )
    } finally {
      if (!controller.signal.aborted) wait(false)
    }
  }
  const frame = result?.steps[step]
  const guide = bridge(ops, l)
  return (
    <section className="card pad stack pythonLab">
      <div className="classTools">
        <h2>Python · {t('Mis proyectos', 'My projects')}</h2>
        <small>
          {projects.length}/12 ·{' '}
          {projects.length
            ? t('Guardado en tu perfil', 'Saved to profile')
            : t('Edita o ejecuta para guardar', 'Edit or run to save')}
        </small>
      </div>
      <div className="classAct">
        <select
          aria-label={t('Proyecto', 'Project')}
          value={p.draft}
          onChange={(e) => {
            reset()
            const draft = +e.target.value
            set((o) => ({ ...o, draft }))
          }}
        >
          {(projects.length ? projects : [draft]).map((a, i) => (
            <option value={i} key={i}>
              {i + 1} · {a.name}
            </option>
          ))}
        </select>
        <input
          aria-label={t('Nombre del archivo', 'File name')}
          value={draft.name}
          maxLength={48}
          onChange={(e) => patch({ name: e.target.value })}
        />
        <button
          className="secondary"
          disabled={projects.length >= 12}
          onClick={() => create('main.py', '', '')}
        >
          + {t('Nuevo', 'New')}
        </button>
        <button
          className="link"
          onClick={() => {
            const a = document.createElement('a')
            a.href = URL.createObjectURL(new Blob([draft.source], { type: 'text/plain' }))
            a.download = draft.name.replace(/\.py$/, '') + '.py'
            a.click()
            setTimeout(() => URL.revokeObjectURL(a.href), 2000)
          }}
        >
          ↓ .py
        </button>
        <button
          className="link"
          disabled={!projects.length}
          onClick={() => {
            if (confirm(t('¿Borrar este proyecto?', 'Delete this project?'))) {
              reset()
              refresh((v) => v + 1)
              set((o) => ({ ...o, projects: o.projects.filter((_, i) => i !== o.draft), draft: 0 }))
            }
          }}
        >
          {t('Eliminar', 'Delete')}
        </button>
      </div>
      {challenge && example && (
        <div className="resultBox stack">
          <b>
            {t('Mundo', 'World')} {n + 16} · {example[0]}
          </b>
          <p>{challenge[0]}</p>
          <button
            className="secondary"
            disabled={projects.length >= 12}
            onClick={() => create(example[0], example[1], challenge[1])}
          >
            {t('Crear proyecto del reto', 'Create challenge project')}
          </button>
          <details>
            <summary>{t('Comprobar mi predicción', 'Check my prediction')}</summary>
            <pre>{challenge[2]}</pre>
          </details>
          {draft.input === challenge[1] && result && !result.error && step === last && (
            <b role="status">
              {result.output.trim() === challenge[2]
                ? t('¡Salida correcta! Prueba con otros datos.', 'Correct output! Try different data.')
                : t('Revisa las variables con Paso.', 'Inspect variables with Step.')}
            </b>
          )}
        </div>
      )}
      {projects.length === 12 && (
        <p>
          {t(
            'Límite de 12 proyectos. Descarga y elimina uno para crear otro.',
            '12 project limit. Download and delete one to create another.',
          )}
        </p>
      )}
      <details>
        <summary>{t('Ejemplos y retos', 'Examples and challenges')}</summary>
        {samples.map(([name, src, input, out], i) => (
          <p key={name}>
            <button
              disabled={projects.length >= 12}
              className="link"
              onClick={() => create(name, src, input)}
            >
              + {name}
            </button>{' '}
            · {t('Salida esperada', 'Expected output')} <code>{out}</code>{' '}
            {i > 0 && i < 6 && (
              <b>
                {' '}
                · {t('Mundo', 'World')} {15 + i}
              </b>
            )}
          </p>
        ))}
      </details>
      <details>
        <summary>{t('De bloques a Python', 'From blocks to Python')}</summary>
        <p>
          {t(
            'Añade las acciones en orden. Cierra cada bucle o condición con FIN.',
            'Add actions in order. Close loops and conditions with END.',
          )}
        </p>
        <div className="classAct">
          {guide.lines.map(([a], i) => (
            <button
              key={i}
              disabled={ops.length >= 24}
              className="secondary"
              onClick={() => blocks([...ops, i])}
            >
              {a}
            </button>
          ))}
        </div>
        <div className="pyGrid">
          <pre>{guide.rows.map((r) => r[0]).join('\n')}</pre>
          <pre>{guide.source}</pre>
        </div>
        <button className="link" onClick={() => blocks(ops.slice(0, -1))}>
          ↶ {t('Deshacer', 'Undo')}
        </button>
        <button
          disabled={!ops.length || projects.length >= 12}
          className="secondary"
          onClick={() => create('Bit.py', guide.source, '6')}
        >
          {t('Crear programa', 'Create program')}
        </button>
      </details>
      <div className="pyGrid">
        <div>
          <div className="pyMount" ref={mount} />
          <div className="keyRow">
            {['    ', ':', '=', '+', '-', '*', '/', '(', ')', '[', ']', '"', '_', '<', '>'].map((c) => (
              <button
                className="secondary"
                key={c}
                onClick={() => {
                  const v = view.current!
                  v.dispatch(v.state.replaceSelection(c))
                  v.focus()
                }}
              >
                {c.trim() || '⇥'}
              </button>
            ))}
          </div>
          <label>
            {t('Entradas para input() · una por línea', 'Inputs for input() · one per line')}
            <textarea
              value={draft.input}
              maxLength={500}
              onChange={(e) => patch({ input: e.target.value })}
            />
          </label>
        </div>
        <div className="stack">
          <div className="classAct">
            <button
              className="primary"
              disabled={!draft.source.trim() && !busy}
              onClick={() => (busy ? reset() : void run('run'))}
            >
              {busy ? t('Detener', 'Stop') : t('Ejecutar Python', 'Run Python')}
            </button>
            <button
              className="secondary"
              disabled={busy}
              onClick={() =>
                auto ? play(false) : result && step < last ? play(true) : void run('auto')
              }
            >
              {auto ? t('Pausa', 'Pause') : t('Animar', 'Animate')}
            </button>
            <button
              className="secondary"
              disabled={busy}
              onClick={() => {
                play(false)
                if (result && step < last) go(step + 1)
                else void run('step')
              }}
            >
              {t('Paso', 'Step')}
            </button>
          </div>
          {busy && (
            <p role="status">
              {t('Iniciando Python en este dispositivo…', 'Starting Python on this device…')}
            </p>
          )}
          {error && <p role="alert">{error}</p>}
          {frame && (
            <>
              <input
                aria-label={t('Paso actual', 'Current step')}
                type="range"
                min="0"
                max={last}
                value={step}
                onChange={(e) => {
                  play(false)
                  go(+e.target.value)
                }}
              />
              <b>
                {frame[0]
                  ? 'L' + frame[0] + ' · ' + draft.source.split('\n')[frame[0] - 1]
                  : t('Fin', 'End')}
              </b>
              <small>
                {t('Variables antes del paso', 'Variables before step')} · {step + 1}/{last + 1}
                {result!.count > 300 ? ' · 300 + ' + t('fin', 'end') : ''}
              </small>
              <div className="classAct">
                {Object.entries(frame[1]).map(([k, v]) => (
                  <code className="varChip" key={k}>
                    {k} = {v}
                  </code>
                ))}
              </div>
            </>
          )}
          <b>{t('Consola', 'Console')}</b>
          <pre className="pyOut" role="status">
            {result?.output.slice(0, frame?.[2]) || '› '}
          </pre>
          {result?.error && (
            <p role="alert">
              {result.error}
              {result.error.includes('EOFError') &&
                t(' · Añade una línea en Entradas.', ' · Add an input line.')}
            </p>
          )}
          <form
            className="classAct"
            onSubmit={(e) => {
              e.preventDefault()
              if (line.trim()) void run('run', draft.source + '\nprint(' + line + ')')
            }}
          >
            <input
              aria-label={t('Expresión', 'Expression')}
              placeholder="x + 5"
              value={line}
              maxLength={150}
              onChange={(e) => type(e.target.value)}
            />
            <button className="secondary" disabled={busy}>
              {t('Evaluar', 'Evaluate')}
            </button>
          </form>
          <small>
            {t(
              'La consola vuelve a ejecutar tu programa y evalúa la expresión. Primera carga de Python ≈ 13 MB.',
              'The console reruns your program and evaluates the expression. First Python load ≈ 13 MB.',
            )}
          </small>
        </div>
      </div>
    </section>
  )
}
