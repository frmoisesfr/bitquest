import { Suspense, lazy } from 'react'
const Python = lazy(() => import('./Python'))
import { Studio } from './Studio'
import { Bot, Code2 } from 'lucide-react'
import { Computer } from './Computer'
import { Workshop } from './Workshop'
import { Cpu, Palette, Plus, Scale } from 'lucide-react'
import { CodeTable, Memory, Grouping, Register } from './Workbench'
import { Player } from './Player'
import { byteBits, splitBytes } from '../core/visuals'
import { parse, encode } from '../core/engine'
import { useEffect, useState } from 'react'
import { ArrowRightLeft, Copy, Check, FlaskConical, Blocks, Table2, MemoryStick } from 'lucide-react'
import { explain, formats, nameOf, visible, type Format, type Step } from '../core/engine'
import { useApp } from './context'

export function Steps({ steps }: { steps: Step[] }) {
  return (
    <div className="steps">
      {steps.map(({ title, body, rows }, i) => (
        <section key={i}>
          <h3>
            {i + 1}. {title}
          </h3>
          <p>{body}</p>
          {rows && (
            <div className="tableBox" tabIndex={0}>
              <table>
                <tbody>
                  {rows.map((row, j) => (
                    <tr key={j}>
                      {row.map((c, k) => (
                        <td key={k}>{c}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ))}
    </div>
  )
}
function readTab() {
  return location.hash === '#lab/cpu'
    ? 8
    : location.hash === '#lab/bitbot'
      ? 9
      : location.hash === '#lab/code'
        ? 10
        : /^#lab\/python(?:\/1[6-9]|\/20)?$/.test(location.hash)
          ? 11
          : 0
}
export function Lab() {
  const { t, l } = useApp()
  const [a, A] = useState<Format>(2),
    [b, B] = useState<Format>(10),
    [s, S] = useState('101101'),
    [width, W] = useState<7 | 8>(8)
  const [copy, setCopy] = useState<string | null>('')
  const [tab, open] = useState(readTab),
    [byte, change] = useState(45)
  useEffect(() => {
    const sync = () => open(readTab())
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  const [offset, choose] = useState(0)
  const [memory, store] = useState<number[]>(() => [66, 105, 116, ...Array(13).fill(0)])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [tab])
  const tools = [
    { label: t('Conversor', 'Converter'), Icon: FlaskConical },
    { label: t('Grupos', 'Groups'), Icon: Blocks },
    { label: 'ASCII', Icon: Table2 },
    { label: 'RAM', Icon: MemoryStick },
    { label: t('Circuitos', 'Circuits'), Icon: Cpu },
    { label: t('Suma', 'Addition'), Icon: Plus },
    { label: t('Valores', 'Values'), Icon: Scale },
    { label: 'RGB', Icon: Palette },
    { label: 'CPU 3D', Icon: Cpu },
    { label: 'BitBot', Icon: Bot },
    { label: t('Programar', 'Code'), Icon: Code2 },
    { label: 'Python', Icon: Code2 },
  ]
  function convertByte() {
    A(2)
    B(10)
    S(byteBits(byte))
    open(0)
  }
  let result = '',
    steps: Step[] = [],
    error = ''
  if (s)
    try {
      ;({ result, steps } = explain(s, a, b, l, width))
    } catch (e) {
      error = (e as Error).message
    }
  const ascii = a === 'ASCII' || b === 'ASCII'
  const n = s && !error && a !== 'ASCII' && !ascii ? parse(s, a) : null
  function selectTool(i: number) {
    if (tab === 0 && n !== null) {
      const bytes = splitBytes(n)
      change(bytes[Math.max(0, bytes.length - 1 - offset)])
    }
    if (tab === 0 && ascii && result) change((a === 'ASCII' ? s : result).charCodeAt(0))
    if (i >= 8 || tab >= 8)
      history.replaceState(
        null,
        '',
        i >= 8 ? '#lab/' + ['cpu', 'bitbot', 'code', 'python'][i - 8] : '#lab',
      )
    open(i)
  }
  function swap() {
    A(b)
    B(a)
    S(result)
    setCopy('')
  }
  function select(source: boolean) {
    const selected = source ? a : b
    return (
      <label className="grow">
        {source ? t('Origen', 'From') : t('Destino', 'To')}
        <select
          value={selected}
          onChange={(e) => {
            const next = formats.find((f) => String(f) === e.target.value)!
            if (next === (source ? b : a)) swap()
            else if (source) A(next)
            else B(next)
          }}
        >
          {formats.map((f) => (
            <option key={f} value={f}>
              {nameOf(f, l)}
              {f !== 'ASCII' ? ' (' + f + ')' : ''}
            </option>
          ))}
        </select>
      </label>
    )
  }
  return (
    <div className="labView">
      <div className="toolBar">
        {tools.map(({ label, Icon }, i) => (
          <button key={label} aria-pressed={tab === i} onClick={() => selectTool(i)}>
            <Icon size={18} />
            {label}
          </button>
        ))}
      </div>
      {tab === 8 && <Computer />}
      {tab === 11 && (
        <Suspense fallback={<p>Python…</p>}>
          <Python />
        </Suspense>
      )}
      {tab >= 9 && tab <= 10 && <Studio key={tab} bot={tab === 9} />}
      {tab >= 4 && tab < 8 && <Workshop tab={tab} />}
      {tab > 0 && tab < 4 && (
        <div className="narrow">
          {tab === 1 ? (
            <Grouping value={byte} change={change} />
          ) : tab === 2 ? (
            <CodeTable value={byte} change={change} write={() => open(3)} />
          ) : (
            <Memory value={byte} change={change} memory={memory} store={store} back={convertByte} />
          )}
          {tab !== 3 && (
            <button className="link" onClick={convertByte}>
              {t('Enviar byte al conversor', 'Send byte to converter')}
            </button>
          )}
        </div>
      )}
      {tab === 0 && (
        <div className="labGrid">
          <div className="card pad stack converter">
            <h2>
              <FlaskConical />
              {t('Conversor', 'Converter')}
            </h2>
            <div className="formats">
              {select(true)}
              <button className="icon" aria-label={t('Intercambiar', 'Swap')} onClick={swap}>
                <ArrowRightLeft />
              </button>
              {select(false)}
            </div>
            {a === 'ASCII' && b === 2 && (
              <label>
                {t('Ancho de salida', 'Output width')}
                <select value={width} onChange={(e) => W(e.target.value === '7' ? 7 : 8)}>
                  <option value="7">7 bits</option>
                  <option value="8">8 bits</option>
                </select>
              </label>
            )}
            <label>
              {t('Entrada', 'Input')}
              <textarea
                value={s}
                onChange={(e) => S(e.target.value)}
                maxLength={256}
                spellCheck="false"
                placeholder={
                  a === 'ASCII'
                    ? 'ABC'
                    : b === 'ASCII'
                      ? { 2: '01000001 01000010', 8: '101 102', 10: '65 66', 16: '41 42' }[a]
                      : '101'
                }
              />
            </label>
            {ascii && (
              <p>
                {t(
                  'Un código por carácter, separado del siguiente por un espacio. Los grupos binarios deben tener todos 7 u 8 bits.',
                  'Use one code per character, separated by a space. Binary groups must all be 7 or all be 8 bits.',
                )}
              </p>
            )}
            {error ? (
              <p role="alert" className="error">
                {error}
              </p>
            ) : (
              <div className="resultBox">
                <div className="flex items-center justify-between">
                  <span>{t('Resultado', 'Result')}</span>
                  <button
                    className="link"
                    disabled={!result}
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(result)
                        setCopy(result)
                        setTimeout(() => setCopy(''), 1800)
                      } catch {
                        setCopy(null)
                        setTimeout(() => setCopy(''), 1800)
                      }
                    }}
                  >
                    {copy === result && copy ? <Check /> : <Copy />}
                    {copy === null
                      ? t('Selecciona el texto', 'Select the text')
                      : copy === result && copy
                        ? t('Copiado', 'Copied')
                        : t('Copiar', 'Copy')}
                  </button>
                </div>
                <output>{result ? (b === 'ASCII' ? visible(result) : result) : '—'}</output>
              </div>
            )}
          </div>
          {n !== null && a !== 'ASCII' && (
            <Register
              offset={offset}
              choose={choose}
              n={n}
              edit={(value) => S(encode(value, a))}
              inspect={(value) => {
                change(value)
                open(1)
              }}
            />
          )}
          {steps.length > 0 && (
            <div className="development">
              {s.length <= 32 && result.length <= 64 && (
                <Player key={[s, a, b, width].join(':')} example={{ s, a, b }} width={width} />
              )}
              <div className="card pad stack">
                <h2>{t('Paso a paso', 'Step by step')}</h2>
                <Steps steps={steps} />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
