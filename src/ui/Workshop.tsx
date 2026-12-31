import { useEffect, useState } from 'react'
import { ArrowRight, Lightbulb, Play, Pause, RotateCcw } from 'lucide-react'
import {
  gate,
  gates,
  basic,
  bits,
  runCircuit,
  truth,
  addBits,
  signed,
  unitBits,
  storageSize,
  type Wiring,
  type Unit,
} from '../core/electronics'
import { useApp } from './context'

export function Circuit({
  target,
  submit,
  locked = false,
  solution,
}: {
  target?: string
  solution?: string
  submit?: (value: string) => void
  locked?: boolean
}) {
  const { t } = useApp()
  const [w, set] = useState<Wiring>(
    solution
      ? {
          ...basic,
          one: solution.split(' ')[0] as Wiring['one'],
          two: solution.split(' ')[1] as Wiring['two'],
        }
      : target
        ? { ...basic, one: 'NOT', two: 'NOT' }
        : basic,
  )
  const [n, input] = useState(5)
  const { inputs, mid, out } = runCircuit(w, n),
    names = ['A', 'B', 'C']
  const path = (d: string, on: number) => <path d={d} className={on ? 'powered' : ''} />
  const node = (x: number, y: number, title: string, val: number) => (
    <g className={val ? 'powered' : ''}>
      <rect x={x - 35} y={y - 22} width="70" height="44" rx="10" />
      <text x={x} y={y + 6}>
        {title}
      </text>
    </g>
  )
  const select = (key: keyof Wiring, options: readonly string[], label: string, disabled = false) => (
    <label>
      {label}
      <select
        aria-label={label}
        disabled={disabled || locked}
        value={w[key]}
        onChange={(e) => {
          const updated = {
            ...w,
            [key]: typeof w[key] === 'number' ? Number(e.target.value) : e.target.value,
          }
          set(updated)
          submit?.(truth(updated))
        }}
      >
        {options.map((v, i) => (
          <option key={v} value={typeof w[key] === 'number' ? i : v}>
            {v}
          </option>
        ))}
      </select>
    </label>
  )
  const route = (idx: number, x: number, y: number, k: number) =>
    path('M85 ' + (40 + idx * 78) + ' H' + k + ' V' + y + ' H' + x, inputs[idx])
  const result = truth(w)
  return (
    <section className={'logicLab stack ' + (target ? '' : 'card pad')}>
      {!target && (
        <h2>
          <Lightbulb />
          {t('Editor de circuitos', 'Circuit editor')}
        </h2>
      )}
      <p>
        {target
          ? t(
              'Conecta las entradas y cambia las dos puertas hasta que Y coincida con el objetivo en las ocho filas.',
              'Wire the inputs and change both gates until Y matches all eight target rows.',
            )
          : t(
              'Elige las conexiones de cada puerta y pulsa A, B o C. La lámpara se enciende cuando Y vale 1.',
              'Choose the gate connections and toggle A, B or C. The lamp lights up when Y is 1.',
            )}
      </p>
      <div className="schematic">
        <div className="switchRow">
          {inputs.map((v, i) => (
            <button
              type="button"
              className="secondary"
              key={i}
              aria-pressed={!!v}
              onClick={() => input(n ^ (4 >> i))}
            >
              {names[i]} · {v}
            </button>
          ))}
        </div>
        <svg viewBox="0 0 550 240" aria-hidden="true">
          {route(w.x, 182, w.one === 'NOT' ? 79 : 68, 117)}
          {w.one !== 'NOT' && route(w.y, 182, 90, 145)}
          {path('M252 79 H305 V112 H346', mid)}
          {w.two !== 'NOT' && route(w.z, 346, 134, 279)}
          {path('M416 123 H475', out)}
          {inputs.map((v, i) => (
            <g key={i}>{node(50, 40 + 78 * i, names[i] + ' ' + v, v)}</g>
          ))}
          {node(217, 79, w.one, mid)}
          {node(381, 123, w.two, out)}
          <text x="217" y="40">
            X · {mid}
          </text>
          <text x="381" y="83">
            Y · {out}
          </text>
          <circle className={out ? 'lit' : ''} cx="505" cy="123" r="28" />
          <text x="505" y="130">
            {out}
          </text>
        </svg>
        <div className="formula">
          X = {w.one === 'NOT' ? 'NOT ' + names[w.x] : names[w.x] + ' ' + w.one + ' ' + names[w.y]}
          　→　Y = {w.two === 'NOT' ? 'NOT X' : 'X ' + w.two + ' ' + names[w.z]}
        </div>
      </div>
      <div className="wiring">
        {select('x', names, 'X₁')}
        {select('one', gates, t('Puerta X', 'Gate X'))}
        {select('y', names, 'X₂', w.one === 'NOT')}
      </div>
      <div className="wiring">
        <span>Y₁ = X</span>
        {select('two', gates, t('Puerta Y', 'Gate Y'))}
        {select('z', names, 'Y₂', w.two === 'NOT')}
      </div>
      <h3>
        {t('Tabla de verdad', 'Truth table')}{' '}
        {target && (
          <span className="good">{Array.from(result).filter((v, i) => v === target[i]).length}/8</span>
        )}
      </h3>
      <div className="tableBox">
        <table>
          <thead>
            <tr>
              {['A', 'B', 'C', 'X', 'Y', ...(target ? [t('Meta', 'Goal')] : [])].map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 8 }, (_, i) => {
              const row = runCircuit(w, i)
              return (
                <tr key={i} className={i === n ? 'chosenRow' : ''}>
                  {[...row.inputs, row.mid, row.out].map((v, k) => (
                    <td key={k}>{v}</td>
                  ))}
                  {target && (
                    <td className={target[i] === result[i] ? 'good' : 'error'}>
                      {target[i]} {target[i] === result[i] ? '✓' : '×'}
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {!target && (
        <div className="gateGuide">
          {gates.map((op) => (
            <div key={op}>
              <strong>{op}</strong>
              <small>
                {(op === 'NOT' ? [0, 1] : [0, 1, 2, 3])
                  .map((i) =>
                    op === 'NOT'
                      ? i + ' → ' + gate(op, i, 0)
                      : bits(i, 2) + ' → ' + gate(op, i >> 1, i & 1),
                  )
                  .join(' · ')}
              </small>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

function Addition() {
  const { t } = useApp()
  const [width, size] = useState(4),
    [a, setA] = useState(7),
    [b, setB] = useState(1),
    [step, jump] = useState(0),
    [auto, play] = useState(false)

  const { rows, result, overflow, carry } = addBits(a, b, width)
  useEffect(() => {
    if (!auto) return
    if (step >= width) {
      play(false)
      return
    }
    const tick = setTimeout(() => jump(step + 1), 1050)
    return () => clearTimeout(tick)
  }, [step, auto, width])
  const row = rows[step - 1]
  const reset = () => {
    jump(0)
    play(false)
  }
  return (
    <section className="card pad stack">
      <h2>{t('Suma binaria y desbordamiento', 'Binary addition and overflow')}</h2>
      <div className="switchRow">
        {[4, 8].map((n) => (
          <button
            key={n}
            className="secondary"
            aria-pressed={width === n}
            onClick={() => {
              size(n)
              setA(a % 2 ** n)
              setB(b % 2 ** n)
              reset()
            }}
          >
            {n} bits
          </button>
        ))}
      </div>
      <p>
        {t(
          'Pulsa los bits de A y B. Empieza por la derecha y pasa el acarreo a la siguiente columna.',
          'Toggle the bits of A and B. Start on the right and carry into the next column.',
        )}
      </p>
      <div className="sums" style={{ gridTemplateColumns: 'auto repeat(' + width + ',minmax(0,1fr))' }}>
        <small>{t('Llevo', 'Carry')}</small>
        {[...rows].reverse().map((r, i) => (
          <small key={i}>{width - i <= step + 1 ? r.carry : '·'}</small>
        ))}
        {[a, b].map((v, j) => (
          <div key={j} className="contents">
            <b>{j ? 'B' : 'A'}</b>
            {bits(v, width)
              .split('')
              .map((bit, i) => (
                <button
                  key={i}
                  aria-label={(j ? 'B' : 'A') + ' · ' + 2 ** (width - 1 - i)}
                  aria-pressed={bit === '1'}
                  onClick={() => {
                    ;(j ? setB : setA)(v ^ (1 << (width - i - 1)))
                    reset()
                  }}
                >
                  {bit}
                </button>
              ))}
          </div>
        ))}
        <b>Σ</b>
        {[...rows].reverse().map((r, i) => (
          <b key={i} className={step === width - i ? 'hot' : ''}>
            {width - i <= step ? r.out : '·'}
          </b>
        ))}
      </div>
      <div className="sumStory" aria-live="polite">
        {step
          ? row.x +
            ' + ' +
            row.y +
            ' + ' +
            row.carry +
            ' = ' +
            (row.x + row.y + row.carry) +
            ' → ' +
            row.out +
            ' · ' +
            t('acarreo ', 'carry ') +
            row.next
          : t('Listo para sumar', 'Ready to add')}
      </div>
      <div className="switchRow">
        <button className="icon" aria-label={t('Reiniciar', 'Reset')} onClick={reset}>
          <RotateCcw size={18} />
        </button>
        <button
          className="secondary"
          onClick={() => {
            if (step === width) jump(0)
            play(!auto)
          }}
        >
          {auto ? <Pause size={15} /> : <Play size={15} />}
          {auto ? t('Pausar', 'Pause') : t('Animar', 'Animate')}
        </button>
        <button
          className="link"
          disabled={step === width}
          onClick={() => {
            play(false)
            jump(step + 1)
          }}
        >
          {t('Paso', 'Step')} {step}/{width}
          <ArrowRight />
        </button>
      </div>
      <div className="readouts">
        {[false, true].map((s) => {
          const show = (n: number) => (s ? signed(n, width) : n)
          const excess = s ? overflow : carry
          return (
            <div key={String(s)}>
              <small>{s ? t('Con signo', 'Signed') : t('Sin signo', 'Unsigned')}</small>
              <strong>
                {show(a)} + {show(b)} = {show(a) + show(b)}
              </strong>
              <p>
                {t('Registro', 'Register')} · {show(result)}
              </p>
              <small className={excess ? 'error' : 'good'}>
                {excess ? t('Desbordamiento', 'Overflow') : t('Dentro del rango', 'In range')}
              </small>
            </div>
          )
        })}
      </div>
      <p>
        {t(
          'Sin signo, el acarreo final indica desbordamiento. Con signo ocurre si dos operandos del mismo signo producen un resultado de signo distinto.',
          'For unsigned values, the last carry indicates overflow. Signed overflow occurs when two values of the same sign produce a result of the opposite sign.',
        )}
      </p>
    </section>
  )
}

function Numbers() {
  const { t } = useApp()
  const [v, set] = useState(251),
    [width, size] = useState(8)
  const [amount, write] = useState('1'),
    [from, source] = useState<Unit>('KiB'),
    [to, target] = useState<Unit>('KB')
  const unit = (name: string, value: Unit, change: (s: Unit) => void) => (
    <label>
      {name}
      <select value={value} onChange={(e) => change(e.target.value as Unit)}>
        {Object.keys(unitBits).map((k) => (
          <option key={k}>{k}</option>
        ))}
      </select>
    </label>
  )
  const result = storageSize(amount, from, to)
  return (
    <>
      <section className="card pad stack">
        <h2>{t('Complemento a dos', 'Two’s complement')}</h2>
        <div className="switchRow">
          {[4, 8].map((n) => (
            <button
              key={n}
              className="secondary"
              aria-pressed={width === n}
              onClick={() => {
                size(n)
                set(v % 2 ** n)
              }}
            >
              {n} bits
            </button>
          ))}
        </div>
        <div className="sums" style={{ gridTemplateColumns: 'repeat(' + width + ',minmax(0,1fr))' }}>
          {bits(v, width)
            .split('')
            .map((b, i) => (
              <button key={i} aria-pressed={b === '1'} onClick={() => set(v ^ (1 << (width - i - 1)))}>
                <small>{(i ? 1 : -1) * 2 ** (width - i - 1)}</small>
                {b}
              </button>
            ))}
        </div>
        <label>
          {t('Valor con signo', 'Signed value')} · {signed(v, width)}
          <input
            type="range"
            min={-(2 ** (width - 1))}
            max={2 ** (width - 1) - 1}
            value={signed(v, width)}
            onChange={(e) => set((2 ** width + Number(e.target.value)) % 2 ** width)}
          />
        </label>
        <div className="sumStory">
          {bits(v, width)} → {v}
          {v >= 2 ** (width - 1) ? ' − ' + 2 ** width : ''} = {signed(v, width)}
        </div>
        <p>
          {t(
            'El bit izquierdo tiene peso negativo. Rango',
            'The leftmost bit has negative weight. Range',
          )}{' '}
          · {-(2 ** (width - 1))} … {2 ** (width - 1) - 1}
        </p>
      </section>
      <section className="card pad stack">
        <h2>{t('Unidades de almacenamiento', 'Storage units')}</h2>
        <div className="wiring">
          <label>
            {t('Cantidad', 'Amount')}
            <input
              inputMode="decimal"
              maxLength={24}
              value={amount}
              onChange={(e) => write(e.target.value)}
            />
          </label>
          {unit(t('De', 'From'), from, source)}
          {unit(t('A', 'To'), to, target)}
        </div>
        <output className="sumStory">
          {result !== null
            ? result + ' ' + to
            : t(
                'Introduce hasta 15 enteros y 8 decimales.',
                'Enter up to 15 integer digits and 8 decimal places.',
              )}
        </output>
        <p>1 B = 8 bits · 1 KB = 1000 B · 1 KiB = 1024 B</p>
      </section>
    </>
  )
}
function Colors() {
  const { t } = useApp()
  const [hex, set] = useState('6952FF'),
    [draft, write] = useState(hex)
  const change = (v: string) => {
    write(v)
    if (/^[0-9A-F]{6}$/.test(v)) set(v)
  }
  return (
    <section className="card pad stack">
      <h2>{t('Color RGB y hexadecimal', 'RGB and hexadecimal color')}</h2>
      <div className="swatch" style={{ background: '#' + hex }} />
      <label>
        HEX #
        <input
          value={draft}
          maxLength={7}
          onChange={(e) => change(e.target.value.toUpperCase().replace(/^#/, ''))}
        />
      </label>
      {draft !== hex && (
        <p role="alert" className="error">
          {t('Usa seis dígitos hexadecimales.', 'Use six hexadecimal digits.')}
        </p>
      )}
      {[t('Rojo', 'Red'), t('Verde', 'Green'), t('Azul', 'Blue')].map((label, i) => {
        const pair = hex.slice(i * 2, i * 2 + 2),
          n = parseInt(pair, 16)
        return (
          <label className="channel" key={i}>
            {label} · {n} → {pair} · {bits(n)}
            <input
              type="range"
              min={0}
              max={255}
              value={n}
              onChange={(e) =>
                change(
                  hex.slice(0, i * 2) +
                    Number(e.target.value).toString(16).padStart(2, '0').toUpperCase() +
                    hex.slice(2 * i + 2),
                )
              }
            />
          </label>
        )
      })}
      <p>
        {t(
          'Cada par hexadecimal representa un byte de intensidad de 0 a 255.',
          'Each hexadecimal pair represents one intensity byte from 0 to 255.',
        )}
      </p>
    </section>
  )
}
export function Workshop({ tab }: { tab: number }) {
  return (
    <div className="narrow workshop">
      {tab === 4 ? <Circuit /> : tab === 5 ? <Addition /> : tab === 6 ? <Numbers /> : <Colors />}
    </div>
  )
}
