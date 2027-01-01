import { useMemo, useEffect, useState } from 'react'
import { Bot, Code2, ChevronLeft, ChevronRight, RotateCcw, Play, Pause, Star } from 'lucide-react'
import { useApp } from './context'
import { islands, design, validBoard, initialBoard } from '../core/isle'
import base from '../core/islands.json'
import { starTargets, instructionCount, execute, examplesFor, type Frame } from '../core/program'
import { Robot } from './Robot'
import type { Island } from './island'
const maps: Island[] = [...base, ...islands.map((v) => v.map)]
type Trace = ReturnType<typeof execute>
const origin: Frame = { x: 0, y: 0, taken: [], line: -1, vars: {}, output: '', note: '', dir: 0 }
function Flat({ map, f }: { map: Island; f: Frame }) {
  return (
    <span className="flat" style={{ gridTemplateColumns: 'repeat(' + map.size + ',1fr)' }}>
      {Array.from({ length: map.size ** 2 }, (_, i) => (
        <b key={i} className={map.walls.includes(i) ? 'wall' : map.target === i ? 'finish' : ''}>
          {f.y * map.size + f.x === i
            ? '🤖' + ['→', '↓', '←', '↑'][f.dir]
            : f.buddy === i
              ? '🛸'
              : map.door === i
                ? f.open
                  ? '✓'
                  : 'D'
                : map.plate === i
                  ? 'S'
                  : map.portal?.includes(i)
                    ? 'P'
                    : map.platform === i
                      ? f.raised
                        ? '↑'
                        : 'M'
                      : map.walls.includes(i)
                        ? '×'
                        : map.chips.includes(i) && !f.taken.includes(i)
                          ? '◆'
                          : map.target === i
                            ? '◎'
                            : '·'}
        </b>
      ))}
    </span>
  )
}
function Flow({ trace, line, move }: { trace: Trace; line: number; move: (n: number) => void }) {
  const { t } = useApp()
  return (
    <div className="flow">
      <b>{t('Inicio', 'Start')}</b>
      {trace.lines.map((s, i) => {
        const next = trace.links[i],
          op = trace.op[i],
          test = ['IF', 'REPEAT', 'WHILE'].includes(op)
        const destination = next === undefined ? undefined : next + (op === 'ENDWHILE' ? 1 : 2)
        const label = (n: number) => (n > trace.lines.length ? '■' : String(n))
        const pos = trace.frames.findIndex((f) => f.line === i)
        return (
          <div key={i}>
            <span>↓</span>
            <button
              className={test ? 'decision' : op === 'PRINT' || op === 'READ' ? 'io' : ''}
              aria-current={line === i ? 'step' : undefined}
              disabled={pos < 0}
              onClick={() => move(pos)}
            >
              {i + 1} · {s}
            </button>
            {destination !== undefined && (
              <small>
                {test
                  ? t('Sí', 'True') + ' → ' + label(i + 2) + ' · ' + t('No', 'False') + ' → '
                  : '↪ '}
                {label(destination)}
              </small>
            )}
          </div>
        )
      })}
      <b>↓ {t('Fin', 'End')}</b>
    </div>
  )
}
export function Studio({ bot }: { bot: boolean }) {
  const { t, p, l, set } = useApp()
  const available = Math.min(
    79,
    p.stars.findIndex((s) => !s) === -1 ? 79 : p.stars.findIndex((s) => !s),
  )
  const [level, choose] = useState(
    p.botLevel >= 0 && (p.botLevel === 80 || p.botLevel <= available) && !p.stars[p.botLevel]
      ? p.botLevel
      : available,
  )
  const [tile, paint] = useState('#'),
    [top, view] = useState(false)
  const board = p.board || initialBoard
  const custom = useMemo(() => design(board), [board])
  const map = bot ? (level === 80 ? custom : maps[level]) : undefined
  const samples = examplesFor(l),
    moveWord = t('AVANZAR', 'MOVE')
  const [source, write] = useState(
      bot ? (p.botLevel === level ? p.botDraft : level === 0 ? moveWord : '') : samples[0],
    ),
    [input, read] = useState('6')
  const [trace, load] = useState<Trace>(),
    [index, select] = useState(0),
    [running, play] = useState(false),
    [error, warn] = useState(''),
    [delay, rate] = useState(620),
    [drag, pick] = useState(-1),
    [blocks, toggle] = useState(bot)
  const f =
      trace?.frames[index] ?? (map?.helper !== undefined ? { ...origin, buddy: map.helper } : origin),
    last = (trace?.frames.length ?? 1) - 1
  const lines = source ? source.split('\n') : []
  const par = starTargets[level] ?? 90
  const budget = trace ? instructionCount(trace.op) : 0
  const win = !!(bot && f.win && index === last)
  const stars = win ? 1 + Number(budget <= par + 3) + Number(budget <= par) : 0
  useEffect(() => {
    if (!running) return
    if (index >= last) {
      play(false)
      return
    }
    const id = setTimeout(() => select((i) => Math.min(last, i + 1)), delay)
    return () => clearTimeout(id)
  }, [running, index, last, delay])
  useEffect(() => {
    if (level < 80 && stars > p.stars[level])
      set((old) => {
        const next = old.stars.slice()
        next[level] = Math.max(next[level], stars)
        return { ...old, stars: next }
      })
  }, [level, stars, p.stars, set])
  function reset() {
    load(undefined)
    select(0)
    play(false)
    warn('')
  }
  function edit(s: string) {
    reset()
    write(s)
    if (bot) set((o) => ({ ...o, botDraft: s.slice(0, 3500), botLevel: level }))
  }
  function go(n: number) {
    play(false)
    select(n)
  }
  function change(i: number) {
    choose(i)
    reset()
    write(i === 0 ? moveWord : '')
    set((o) => ({ ...o, botLevel: i, botDraft: i === 0 ? moveWord : '' }))
    toggle(true)
  }
  function run(auto: boolean) {
    if (level === 80 && !validBoard(board)) {
      warn(
        t(
          'Indica una meta, dos portales o ninguno y un interruptor para la puerta.',
          'Set a goal, use paired portals and provide a switch for the door.',
        ),
      )
      return
    }
    if (trace && index < last) {
      if (auto) play(true)
      else go(index + 1)
      return
    }
    reset()
    try {
      const result = execute(source, l, input, map)
      load(result)
      select(1)
      play(auto)
    } catch (e) {
      warn((e as Error).message)
    }
  }
  function place(i: number, j: number) {
    const list = lines.slice()
    if (i < 0 || j < 0 || i >= list.length || j >= list.length) return
    list.splice(j, 0, list.splice(i, 1)[0])
    edit(list.join('\n'))
    pick(-1)
  }
  const palette = [
    moveWord,
    t('GIRAR DERECHA', 'RIGHT'),
    t('GIRAR IZQUIERDA', 'LEFT'),
    t('RECOGER', 'TAKE'),
    t('SALTAR', 'JUMP'),
    t('REPETIR 2 VECES', 'REPEAT 2 TIMES'),
    t('FIN REPETIR', 'ENDREPEAT'),
    t('SI HAY OBSTÁCULO', 'IF BLOCKED'),
    t('SI HAY CRISTAL', 'IF GEM'),
    t('SINO', 'ELSE'),
    t('FIN SI', 'ENDIF'),
    ...(level >= 30
      ? [
          t('ESPERAR', 'WAIT'),
          t('CAMBIAR ROBOT', 'SWITCH'),
          t('SI HAY PUERTA', 'IF DOOR'),
          t('SI PUERTA ABIERTA', 'IF OPEN'),
          t('SI HAY PLATAFORMA', 'IF PLATFORM'),
        ]
      : []),
  ]
  function add(token: string, i = lines.length) {
    if (lines.length >= 90) return
    const list = lines.slice()
    list.splice(i, 0, token)
    edit(list.join('\n'))
  }
  return (
    <section className="studio card pad stack">
      <div className="classTools">
        <h2>
          {bot ? (
            <>
              <Bot /> BitBot
            </>
          ) : (
            <>
              <Code2 />
              {t('Programación', 'Programming')}
            </>
          )}
        </h2>
        {bot ? (
          <label>
            {t('Nivel', 'Level')}{' '}
            <select
              aria-label={t('Nivel de BitBot', 'BitBot level')}
              value={level}
              onChange={(e) => change(+e.target.value)}
            >
              <option value={80}>{t('Mi isla', 'My island')}</option>
              {p.stars.map((s, i) => (
                <option key={i} value={i} disabled={i > available}>
                  {i + 1} / 80 · {i > available ? '🔒' : '★'.repeat(s) + '☆'.repeat(3 - s)}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <label>
            {t('Biblioteca', 'Library')}{' '}
            <select value={samples.indexOf(source)} onChange={(e) => edit(samples[+e.target.value])}>
              <option disabled value={-1}>
                {t('Personalizado', 'Custom')}
              </option>
              {[
                t('Entrada y decisión', 'Input and branch'),
                t('Suma de 1 a 5', 'Sum 1 to 5'),
                t('Cuenta atrás', 'Countdown'),
              ].map((s, i) => (
                <option value={i} key={i}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      {bot && (
        <div className="classAct">
          <button className="link" onClick={() => change(level === 80 ? available : 80)}>
            {level === 80 ? t('Volver a la ruta', 'Back to track') : t('Diseñar isla', 'Design island')}
          </button>
          <button className="secondary" aria-pressed={top} onClick={() => view(!top)}>
            {top ? t('Vista 3D', '3D view') : t('Vista cenital', 'Top view')}
          </button>
        </div>
      )}
      {bot && level === 80 && (
        <div className="builder">
          <select value={tile} aria-label={t('Pieza', 'Tile')} onChange={(e) => paint(e.target.value)}>
            {Array.from('.#GTSDPMK', (v, i) => (
              <option key={v} value={v}>
                {v} ·{' '}
                {
                  [
                    t('Camino', 'Path'),
                    t('Muro', 'Wall'),
                    t('Cristal', 'Gem'),
                    t('Meta', 'Goal'),
                    t('Interruptor', 'Switch'),
                    t('Puerta', 'Door'),
                    t('Portal', 'Portal'),
                    t('Plataforma', 'Platform'),
                    t('Robot auxiliar', 'Helper robot'),
                  ][i]
                }
              </option>
            ))}
          </select>
          <div>
            {Array.from(board, (v, i) => (
              <button
                key={i}
                disabled={!i}
                aria-label={i + ' ' + v}
                onClick={() => {
                  const cells = Array.from(board, (c) => (c === tile && 'TSDMK'.includes(c) ? '.' : c))
                  cells[i] = tile
                  reset()
                  set((o) => ({ ...o, board: cells.join('') }))
                }}
              >
                {i ? v : '🤖'}
              </button>
            ))}
          </div>
          <button
            className="link"
            onClick={() => {
              reset()
              set((o) => ({ ...o, board: '' }))
            }}
          >
            {t('Restablecer diseño', 'Reset design')}
          </button>
        </div>
      )}
      {map && (
        <div className="studioGoal">
          <strong>
            {level === 80
              ? t('Mi isla', 'My island')
              : level >= 30
                ? [
                    t('Órbita', 'Orbit'),
                    t('Volcán', 'Volcano'),
                    t('Océano', 'Ocean'),
                    t('Neón', 'Neon'),
                  ][map.theme ?? 0]
                : level < 5
                  ? t('Rumbo a la base', 'Head for the base')
                  : level < 10
                    ? t('Recoge los cristales', 'Collect the crystals')
                    : level < 20
                      ? t('Acorta con bucles', 'Shorten with loops')
                      : t('Salta los obstáculos', 'Jump over obstacles')}
          </strong>
          <p>
            {t(
              'Empiezas mirando a la derecha. Llega a la casilla verde ',
              'Start facing right. Reach the green tile ',
            )}
            ◎
            {map.chips.length > 0 &&
              t(
                ' con todos los cristales. Usa RECOGER sobre cada uno.',
                ' with all crystals. Use TAKE on each one.',
              )}
            {level >= 10 &&
              level < 20 &&
              t(
                ' Para ahorrar bloques, coloca las acciones entre REPETIR y FIN REPETIR.',
                'Save blocks by placing the actions between REPEAT and ENDREPEAT.',
              )}
            {map.plate !== undefined && t(' Pisa S para abrir D.', ' Step on S to open D.')}
            {map.platform !== undefined && t(' ESPERAR sube o baja M.', ' WAIT raises or lowers M.')}
            {!!map.portal?.length && t(' P enlaza dos casillas.', ' P links two tiles.')}
            {map.helper !== undefined &&
              t(
                ' CAMBIAR ROBOT activa el auxiliar. Regresa al principal para terminar.',
                ' SWITCH controls the helper. Return to the main robot to finish.',
              )}
            {level >= 20 && t(' SALTAR avanza dos celdas.', ' JUMP moves two tiles.')}
          </p>
          <small>
            ★★★ · {t('Hasta ', 'Up to ')}
            {par}{' '}
            {par === 1
              ? t('instrucción', 'instruction')
              : t('instrucciones sin contar cierres', 'instructions excluding ends')}{' '}
            · ◆ {f.taken.length}/{map.chips.length}
          </small>
        </div>
      )}
      <div className="studioGrid">
        <div className="stack controlsCode">
          {map && (
            <div className={'island room' + (map.theme ?? p.room)}>
              <Robot top={top} map={map} pose={f} delay={delay * 0.8}>
                <Flat map={map} f={f} />
              </Robot>
              <small>
                {f.secondary ? t('Auxiliar · ', 'Helper · ') : ''}
                {f.x}, {f.y} · {['→', '↓', '←', '↑'][f.dir]} ·{' '}
                {t('Arrastra para girar', 'Drag to orbit')}
              </small>
            </div>
          )}
          <div className="programControls">
            <button
              className="secondary"
              disabled={!index}
              aria-label={t('Reiniciar', 'Reset')}
              onClick={() => go(0)}
            >
              <RotateCcw size={17} />
            </button>
            <button
              className="secondary"
              disabled={!index}
              aria-label={t('Paso anterior', 'Previous step')}
              onClick={() => go(index - 1)}
            >
              <ChevronLeft size={17} />
            </button>
            <button
              className="primary"
              disabled={!source.trim()}
              onClick={() => (running ? play(false) : run(true))}
            >
              {running ? <Pause size={15} /> : <Play size={15} />}
              {running ? t('Pausa', 'Pause') : t('Ejecutar', 'Run')}
            </button>
            <button
              className="secondary"
              disabled={!source.trim() || (!!trace && last === index)}
              onClick={() => run(false)}
            >
              {t('Paso', 'Step')}
              <ChevronRight size={16} />
            </button>
            <select
              aria-label={t('Velocidad', 'Speed')}
              value={delay}
              onChange={(e) => rate(+e.target.value)}
            >
              {[1240, 620, 310, 155].map((v, i) => (
                <option value={v} key={v}>
                  {[0.5, 1, 2, 4][i]}×
                </option>
              ))}
            </select>
          </div>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          {trace && (
            <>
              <input
                aria-label={t('Paso actual', 'Current step')}
                type="range"
                min={0}
                max={last}
                value={index}
                onChange={(e) => go(+e.target.value)}
              />
              <div className="resultBox">
                <b>
                  {index}/{last} · {f.line >= 0 && t('Línea ', 'Line ') + (f.line + 1)}
                </b>
                <p>{f.note}</p>
              </div>
            </>
          )}
          {win ? (
            <div className="studioWin" role="status">
              <strong>
                {t('¡Misión cumplida!', 'Mission complete!')}{' '}
                {level < 80 &&
                  Array.from({ length: stars }, (_, i) => (
                    <Star key={i} fill="currentColor" size={18} />
                  ))}
              </strong>
              <small>
                {budget} {t('instrucciones', 'instructions')}
              </small>
              {level < 79 && (
                <button className="primary" onClick={() => change(level + 1)}>
                  {t('Siguiente nivel', 'Next level')}
                </button>
              )}
            </div>
          ) : map && trace && last === index ? (
            <p role="status">
              {t(
                'Revisa la ruta y los cristales que faltan.',
                'Check your route and remaining crystals.',
              )}
            </p>
          ) : null}
          <div className="inspector">
            <b>{t('Variables', 'Variables')}</b>
            <div>
              {Object.entries(f.vars).map(([k, v]) => (
                <code key={k}>
                  {k} = {v}
                </code>
              ))}
              {map && (
                <code>
                  X = {f.x} · Y = {f.y}
                </code>
              )}
              {!map && !Object.keys(f.vars).length && ' —'}
            </div>
            {(!bot || f.output) && (
              <>
                <b>{t('Consola', 'Console')}</b>
                <pre>{f.output || '›'}</pre>
              </>
            )}
          </div>
        </div>
        <div className="stack">
          {bot ? (
            <>
              <div className="classTools">
                <b>{t('Instrucciones', 'Instructions')}</b>
                <button className="link" onClick={() => toggle(!blocks)}>
                  {blocks ? t('Editar texto', 'Edit text') : t('Ver bloques', 'Show blocks')}
                </button>
              </div>
              {blocks && (
                <div className="palette">
                  {palette.map((word, i) => (
                    <button
                      key={word}
                      draggable
                      onDragStart={(e) => {
                        pick(-1)
                        e.dataTransfer.setData('text/plain', word)
                      }}
                      className={'op' + (i < 5 ? 0 : i < 7 ? 1 : 2)}
                      onClick={() => add(word)}
                    >
                      {word}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <label>
              {t('Entrada · enteros separados por espacios', 'Input · space-separated integers')}
              <input
                value={input}
                maxLength={150}
                onChange={(e) => {
                  reset()
                  read(e.target.value)
                }}
              />
            </label>
          )}
          {bot && blocks && (
            <div
              className="codeBlocks"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                const token = e.dataTransfer.getData('text/plain')
                if (palette.includes(token)) add(token)
              }}
            >
              {!lines.length && (
                <p>{t('Pulsa o arrastra una instrucción aquí.', 'Tap or drag an instruction here.')}</p>
              )}
              {lines.map((s, i) => (
                <div
                  key={i}
                  className={i === f.line ? 'active' : ''}
                  draggable
                  onDragStart={(e) => {
                    pick(i)
                    e.dataTransfer.setData('text/plain', 'line')
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    const token = e.dataTransfer.getData('text/plain')
                    if (token === 'line') place(drag, i)
                    else if (palette.includes(token)) add(token, i)
                  }}
                >
                  <code>
                    {i + 1} {s}
                  </code>
                  {/^REPETIR |^REPEAT /i.test(s) && (
                    <select
                      aria-label={t('Vueltas', 'Iterations') + ' ' + (i + 1)}
                      value={s.trim().split(' ')[1]}
                      onChange={(e) =>
                        edit(
                          lines
                            .map((x, j) => (i === j ? palette[5].replace('2', e.target.value) : x))
                            .join('\n'),
                        )
                      }
                    >
                      {Array.from({ length: 10 }, (_, k) => (
                        <option key={k}>{k + 1}</option>
                      ))}
                    </select>
                  )}
                  <button
                    aria-label={t('Subir ', 'Move up ') + (i + 1)}
                    disabled={!i}
                    onClick={() => place(i, i - 1)}
                  >
                    ↑
                  </button>
                  <button
                    aria-label={t('Bajar ', 'Move down ') + (i + 1)}
                    disabled={i === lines.length - 1}
                    onClick={() => place(i, i + 1)}
                  >
                    ↓
                  </button>
                  <button
                    aria-label={t('Quitar ', 'Remove ') + (i + 1)}
                    onClick={() => edit(lines.filter((_, j) => i !== j).join('\n'))}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
          <label>
            {t('Pseudocódigo', 'Pseudocode')}
            <textarea
              aria-label={t('Pseudocódigo', 'Pseudocode')}
              value={source}
              readOnly={bot && blocks}
              onChange={(e) => edit(e.target.value)}
              maxLength={3500}
              spellCheck={false}
              rows={bot && blocks ? 4 : 10}
            />
          </label>
          <div className="classTools">
            <button className="link" onClick={() => edit('')}>
              {t('Vaciar', 'Clear')}
            </button>
            <button
              className="secondary"
              disabled={!source.trim()}
              onClick={() => {
                try {
                  const result = execute(source, l, input, map)
                  reset()
                  load(result)
                } catch (e) {
                  warn((e as Error).message)
                }
              }}
            >
              {t('Crear diagrama', 'Build diagram')}
            </button>
          </div>
          <details>
            <summary>{t('Guía rápida', 'Quick guide')}</summary>
            <p>
              {t(
                'Una instrucción por línea. Usa enteros, +, -, *, / (división entera), %, paréntesis y comparaciones con ==, !=, >, <, >= o <=. AND y OR combinan pruebas. Usa ← o = para guardar. Máximo 400 pasos.',
                'One instruction per line. Use integers, +, -, *, / (integer division), %, brackets and ==, !=, >, <, >= or <=. AND and OR combine tests. Store with ← or =. Maximum 400 steps.',
              )}
            </p>
            <pre>
              {bot
                ? t(
                    'SI HAY OBSTÁCULO\n SALTAR\nSINO\n AVANZAR\nFIN SI',
                    'IF BLOCKED\n JUMP\nELSE\n MOVE\nENDIF',
                  )
                : samples[1]}
            </pre>
          </details>
        </div>
      </div>
      {trace && (
        <details open={!bot}>
          <summary>
            {t('Diagrama de flujo · pulsa un paso para depurar', 'Flowchart · tap a step to debug')}
          </summary>
          <Flow trace={trace} line={f.line} move={go} />
        </details>
      )}
    </section>
  )
}
