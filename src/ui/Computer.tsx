import { useEffect, useRef, useState } from 'react'
import { Cpu, Maximize2, Minimize2, RotateCcw } from 'lucide-react'
import { examples, simulate, type FrameCPU, type Unit } from '../core/machine'
import type { board } from './board'
import { useApp } from './context'

function Model({ frame, duration }: { frame: FrameCPU; duration: number }) {
  const { t } = useApp()
  const ref = useRef<HTMLCanvasElement>(null)
  const api = useRef<ReturnType<typeof board>>(undefined)
  const [ready, setReady] = useState(false),
    [selected, select] = useState<Unit>()
  const names = { rom: 'ROM', control: 'CU', alu: 'ALU', acc: 'ACC', ram: 'RAM' }
  const info = {
    rom: t(
      'Memoria del programa. PC indica qué instrucción leer.',
      'Program memory. PC selects the instruction.',
    ),
    ram: t('Guarda 16 bytes de datos en esta placa.', 'Stores 16 bytes of data on this board.'),
    alu: t('Calcula sumas y restas de 8 bits.', 'Computes 8-bit sums and differences.'),
    control: t(
      'La unidad de control dirige el ciclo de ejecución.',
      'The control unit directs the instruction cycle.',
    ),
    acc: t('Registro de trabajo con el último resultado.', 'Working register with the latest result.'),
  }
  useEffect(() => {
    let live = true
    const c = ref.current!
    const lost = () => setReady(false)
    c.addEventListener('webglcontextlost', lost)
    import('./board')
      .then(({ board }) => {
        if (live) {
          api.current = board(c, select)
          setReady(!!api.current)
        }
      })
      .catch(lost)
    return () => {
      live = false
      c.removeEventListener('webglcontextlost', lost)
      api.current?.dispose()
    }
  }, [])
  useEffect(() => {
    if (ready) api.current?.update(frame, duration)
  }, [frame, ready, duration])
  return (
    <div className="boardModel">
      <canvas aria-hidden ref={ref} hidden={!ready} />
      <div className="busLabel">
        {names[frame.from]} → {names[frame.to]}{' '}
        {ready && (
          <button
            className="icon"
            aria-label={t('Centrar placa', 'Center board')}
            onClick={() => api.current?.reset()}
          >
            <RotateCcw size={16} />
          </button>
        )}
      </div>
      <div className="unitKeys">
        {(Object.keys(names) as Unit[]).map((id) => (
          <button
            key={id}
            aria-pressed={selected === id}
            className={id === frame.to ? 'hot' : ''}
            onClick={() => select(id === selected ? undefined : id)}
          >
            {names[id]}
          </button>
        ))}
      </div>
      <small>
        {selected
          ? info[selected]
          : t(
              'Selecciona un componente para entender su función.',
              'Select a component to learn its role.',
            )}
      </small>
    </div>
  )
}
export function Computer() {
  const { t, l, p } = useApp()
  const [code, edit] = useState(examples[0]),
    [frames, load] = useState(() => simulate(code, l)),
    [index, jump] = useState(0),
    [running, play] = useState(false),
    [speed, rate] = useState(1),
    [full, expand] = useState(false),
    [error, warn] = useState('')
  const last = frames.length - 1,
    frame = frames[index],
    duration = 1500 / speed
  useEffect(() => {
    if (!running) return
    if (index === last) {
      play(false)
      return
    }
    const timer = setTimeout(() => jump(index + 1), duration)
    return () => clearTimeout(timer)
  }, [index, running, last, duration])
  useEffect(() => {
    if (!full) return
    const exit = (e: KeyboardEvent) => {
      if (e.key === 'Escape') expand(false)
    }
    document.addEventListener('keydown', exit)
    return () => document.removeEventListener('keydown', exit)
  }, [full])
  function move(i: number) {
    play(false)
    jump(i)
  }
  function run(src: string) {
    play(false)
    edit(src)
    try {
      const next = simulate(src, l)
      jump(0)
      load(next)
      warn('')
    } catch (e) {
      warn((e as Error).message)
    }
  }
  return (
    <section className={'computer card pad stack ' + (full ? 'immersive' : '')}>
      <div className="classTools">
        <h2>
          <Cpu /> CPU · 8 bits
        </h2>
        <button className="secondary" onClick={() => expand(!full)}>
          {full ? <Minimize2 /> : <Maximize2 />}
          {full ? t('Salir', 'Exit') : t('Pantalla completa', 'Full screen')}
        </button>
      </div>
      <div className="cpuGrid">
        <div className="stack">
          <Model frame={frame} duration={p.motion ? duration * 0.76 : 0} />
          <div className="cpuValues">
            {['PC ' + frame.pc, 'IR ' + frame.ir, 'ACC ' + frame.acc].map((s) => (
              <b key={s}>{s}</b>
            ))}
          </div>
          <div className="resultBox">
            <b className="goal">
              {index + 1}/{frames.length} ·{' '}
              {
                [t('Búsqueda', 'Fetch'), t('Decodificación', 'Decode'), t('Ejecución', 'Execute')][
                  frame.phase
                ]
              }
            </b>
            <p aria-live={running ? 'off' : 'polite'}>{frame.detail}</p>
          </div>
          <div className="cpuControls">
            <button className="secondary" disabled={!index} onClick={() => move(index - 1)}>
              {t('Atrás', 'Prev')}
            </button>
            <button
              className="primary"
              onClick={() => {
                if (index === last) jump(0)
                play(!running)
              }}
            >
              {running
                ? t('Pausa', 'Pause')
                : index === last
                  ? t('Repetir', 'Replay')
                  : t('Ejecutar', 'Run')}
            </button>
            <button className="secondary" disabled={index === last} onClick={() => move(index + 1)}>
              {t('Paso', 'Step')}
            </button>
            <select
              aria-label={t('Velocidad', 'Speed')}
              value={speed}
              onChange={(e) => rate(+e.target.value)}
            >
              {[0.5, 1, 2, 4].map((v) => (
                <option key={v} value={v}>
                  {v}×
                </option>
              ))}
            </select>
          </div>
          <input
            aria-label={t('Paso de CPU', 'CPU step')}
            type="range"
            min="0"
            max={last}
            value={index}
            onChange={(e) => move(+e.target.value)}
          />
        </div>
        <div className="stack">
          <label>
            {t('Programa · líneas desde 0', 'Program · lines from 0')}
            <select value={examples.indexOf(code)} onChange={(e) => run(examples[+e.target.value])}>
              <option disabled value={-1}>
                {t('Personalizado', 'Custom')}
              </option>
              {examples.map((_, i) => (
                <option value={i} key={i}>
                  {
                    [
                      t('Escribir y leer RAM', 'Write and read RAM'),
                      t('Cuenta atrás', 'Countdown'),
                      t('Desbordamiento', 'Overflow'),
                    ][i]
                  }
                </option>
              ))}
            </select>
          </label>
          <textarea
            aria-label={t('Código de CPU', 'CPU code')}
            rows={6}
            maxLength={260}
            value={code}
            spellCheck={false}
            onChange={(e) => {
              edit(e.target.value)
              play(false)
              warn(
                t(
                  'Aplica los cambios para actualizar la simulación.',
                  'Apply changes to update the simulation.',
                ),
              )
            }}
          />
          <button className="secondary" onClick={() => run(code)}>
            {t('Cargar programa', 'Load program')}
          </button>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <small>
            {t('Línea activa', 'Active line')} {frame.line} · {frame.ir}
          </small>
          <details>
            <summary>{t('Guía de instrucciones', 'Instruction guide')}</summary>
            <p>
              {t(
                'SET, ADD y SUB usan valores de 0 a 255. LOAD y STORE leen y escriben en las posiciones 0 a 15. JMP salta a una línea. JZ solo salta si ACC vale 0. Termina con HALT. Máximo 16 líneas y 64 instrucciones ejecutadas.',
                'SET, ADD and SUB take values from 0 to 255. LOAD and STORE read and write positions 0 to 15. JMP jumps to a line. JZ jumps if ACC is zero. End with HALT. Maximum 16 lines and 64 executed instructions.',
              )}
            </p>
          </details>
          <b>RAM · 16 B</b>
          <div className="microRam">
            {frame.ram.map((value, i) => (
              <div
                key={i}
                className={
                  /^(LOAD|STORE) /.test(frame.ir) && +frame.ir.split(' ')[1] === i ? 'hot' : ''
                }
              >
                <small>{i}</small>
                <b>{value}</b>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
