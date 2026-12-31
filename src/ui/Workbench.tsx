import { useState } from 'react'
import { ArrowDownToLine, ArrowRight, Check, GripVertical, RotateCcw } from 'lucide-react'
import { encode, nameOf, visible } from '../core/engine'
import { bases, weights, byteBits, chunks, replaceByte, splitBytes } from '../core/visuals'
import { useApp } from './context'

type ByteProps = { value: number; change: (n: number) => void }
export function ByteBoard({ value, change }: ByteProps) {
  const { t } = useApp()
  return (
    <div className="byteBoard">
      <div className="bits">
        {weights.map((w) => (
          <button
            type="button"
            key={w}
            aria-label={t('Peso ', 'Weight ') + w}
            aria-pressed={Boolean(value & w)}
            onClick={() => change(value ^ w)}
          >
            <small>{w}</small>
            <b>{value & w ? 1 : 0}</b>
          </button>
        ))}
      </div>
      <div aria-live="polite" className="sum">
        {weights.filter((w) => w & value).join(' + ') || 0} = <strong>{value}</strong>
      </div>
    </div>
  )
}
export function BaseLine({ n }: { n: bigint }) {
  const { l } = useApp()
  return (
    <div className="baseLine">
      {bases.map((base) => (
        <div key={base}>
          <small>{nameOf(base, l)}</small>
          <b>{encode(n, base)}</b>
        </div>
      ))}
    </div>
  )
}
export function Register({
  n,
  edit,
  inspect,
  offset,
  choose,
}: {
  offset: number
  choose: (i: number) => void
  n: bigint
  edit: (n: bigint) => void
  inspect: (n: number) => void
}) {
  const { t } = useApp()
  const bytes = splitBytes(n)
  const index = bytes.length - 1 - Math.min(bytes.length - 1, offset)
  return (
    <section className="card pad stack register">
      <div className="benchHead">
        <h2>{t('Interruptores', 'Bit switches')}</h2>
        {bytes.length > 1 ? (
          <select
            aria-label={t('Byte activo', 'Active byte')}
            value={bytes.length - index - 1}
            onChange={(e) => choose(Number(e.target.value))}
          >
            {bytes.map((_, i) => (
              <option key={i} value={bytes.length - i - 1}>
                Byte {i + 1} / {bytes.length}
              </option>
            ))}
          </select>
        ) : (
          <small>1 byte · 8 bits</small>
        )}
      </div>
      <ByteBoard value={bytes[index]} change={(v) => edit(replaceByte(n, index, v))} />
      <BaseLine n={n} />
      <button className="link mx-auto" onClick={() => inspect(bytes[index])}>
        {t('Explorar este byte', 'Explore this byte')}
        <ArrowRight size={17} />
      </button>
    </section>
  )
}

export function Grouping({ value, change }: ByteProps) {
  const { t } = useApp()
  const [size, resize] = useState<3 | 4>(4)
  const [placed, place] = useState<(number | null)[]>([null, null])
  const [picked, pick] = useState<number | null>(null)
  const [report, check] = useState(false)
  const groups = chunks(value, size),
    base = size === 3 ? 8 : 16
  const order = size === 3 ? [1, 2, 0] : [1, 0]
  const complete = placed.every((i) => i !== null)
  const right = (slot: number) => placed[slot] !== null && groups[placed[slot]!] === groups[slot]
  const won = complete && placed.every((_, j) => right(j))
  function clear(k: 3 | 4) {
    place(Array(k === 3 ? 3 : 2).fill(null))
    pick(null)
    check(false)
  }
  function drop(slot: number, id: number | null) {
    check(false)
    if (id === null) {
      const from = placed[slot]
      place(placed.map((x, j) => (j === slot ? null : x)))
      pick(from)
    } else if (order.includes(id)) {
      const displaced = placed[slot]
      place(placed.map((x, j) => (j === slot ? id : x === id ? displaced : x)))
      pick(null)
    }
  }
  return (
    <div className="card pad stack">
      <div className="benchHead">
        <h2>{t('Agrupa los bits', 'Group the bits')}</h2>
        <div className="picker">
          {([3, 4] as const).map((k) => (
            <button
              key={k}
              aria-pressed={size === k}
              onClick={() => {
                resize(k)
                clear(k)
              }}
            >
              {k === 3 ? 'Octal' : 'Hex'}
            </button>
          ))}
        </div>
      </div>
      <ByteBoard
        value={value}
        change={(n) => {
          change(n)
          clear(size)
        }}
      />
      <p>
        {t(
          'Arrastra cada bloque a su lugar o toca el bloque y después la casilla. Agrupa desde la derecha de ',
          'Drag each block into place or tap the block and then its slot. Group from the right in sets of ',
        )}
        {size}
        {t(' en ', ', ')}
        {size === 3
          ? t(
              '3. Añade un cero a la izquierda para completar nueve bits.',
              'padding the left with one zero to get nine bits.',
            )
          : t('4. Cada grupo forma un dígito hexadecimal.', 'using one hex digit per group.')}
      </p>
      <div className="puzzle">
        <div className="tiles">
          {order.map((id, i) => (
            <button
              draggable
              key={id}
              disabled={placed.includes(id)}
              aria-pressed={picked === id}
              aria-label={t('Bloque ', 'Block ') + (i + 1) + ' · ' + groups[id]}
              onDragStart={(e) => {
                e.dataTransfer.setData('text/plain', String(id))
                pick(id)
              }}
              onClick={() => pick(picked === id ? null : id)}
            >
              <GripVertical size={16} />
              {groups[id]}
            </button>
          ))}
        </div>
        <div className="tiles slots">
          {placed.map((id, i) => (
            <button
              key={i}
              className={report ? (right(i) ? 'matched' : 'unmatched') : ''}
              aria-label={t('Casilla ', 'Slot ') + (i + 1) + (id === null ? '' : ' · ' + groups[id])}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                const s = e.dataTransfer.getData('text/plain')
                if (/^[012]$/.test(s)) drop(i, Number(s))
              }}
              onClick={() => drop(i, picked)}
            >
              {id === null ? '·'.repeat(size) : groups[id]}
              {id !== null && <small>{parseInt(groups[id], 2).toString(base).toUpperCase()}</small>}
            </button>
          ))}
        </div>
      </div>
      {report && (
        <p role="status" className={won ? 'good' : 'error'}>
          {won
            ? t('¡Correcto! ', 'Correct! ') +
              groups.join(' ') +
              ' → ' +
              groups.map((g) => parseInt(g, 2).toString(base).toUpperCase()).join('') +
              (base === 8 ? '₈' : '₁₆')
            : t(
                'Compara el último grupo con los bits de la derecha. Toca una casilla para recuperar el bloque.',
                'Compare the last group with the rightmost bits. Tap a slot to take its block back.',
              )}
        </p>
      )}
      <div className="flex items-center gap-3">
        <button
          className="secondary"
          onClick={() => clear(size)}
          aria-label={t('Reiniciar grupos', 'Reset groups')}
        >
          <RotateCcw size={18} />
        </button>
        <button
          className="primary grow"
          disabled={!complete}
          onClick={() => {
            if (won && report) {
              change((value + 73) % 256)
              clear(size)
            } else check(true)
          }}
        >
          {won && report ? t('Otro byte', 'Another byte') : t('Comprobar', 'Check')}
        </button>
      </div>
    </div>
  )
}
const asciiName = (n: number) => visible(String.fromCharCode(n))
export function CodeTable({
  value,
  change,
  write,
}: {
  value: number
  change: (n: number) => void
  write: () => void
}) {
  const { t } = useApp()
  const [search, filter] = useState('')
  const entries = Array.from({ length: 128 }, (_, n) => n).filter(
    (n) =>
      !search ||
      String.fromCharCode(n) === search ||
      String(n) === search ||
      '0X' + n.toString(16).toUpperCase() === search.toUpperCase(),
  )
  return (
    <section className="card pad stack">
      <div className="benchHead">
        <h2>{t('Tabla ASCII', 'ASCII table')}</h2>
        <small>0 – 127</small>
      </div>
      <ByteBoard value={value} change={change} />
      <div className="asciiSelection">
        {value < 128 ? (
          <>
            <b>{asciiName(value)}</b>
            <div>
              {value} · 0x{value.toString(16).padStart(2, '0').toUpperCase()}
              <small>
                {byteBits(value).slice(1)} → {byteBits(value)}
              </small>
            </div>
          </>
        ) : (
          <p>
            {t(
              'El primer bit está a 1. Apágalo para volver al intervalo ASCII.',
              'The high bit is on. Switch it off to return to the ASCII range.',
            )}
          </p>
        )}
      </div>
      <button className="secondary" onClick={write}>
        <ArrowDownToLine size={17} />
        {t('Llevar a RAM', 'Send to RAM')}
      </button>
      <label>
        {t('Busca por carácter, decimal o hexadecimal', 'Find by character, decimal or hex')}
        <input
          placeholder="A · 65 · 0x41"
          maxLength={5}
          value={search}
          onChange={(e) => filter(e.target.value)}
        />
      </label>
      <div className="charGrid">
        {entries.map((n) => (
          <button
            key={n}
            aria-label={'ASCII ' + n + ' · ' + asciiName(n)}
            aria-pressed={value === n}
            onClick={() => change(n)}
          >
            <strong>{asciiName(n)}</strong>
            <small>{n}</small>
          </button>
        ))}
      </div>
      {!entries.length && <p>{t('No hay coincidencias. Prueba con 65.', 'No match. Try 65.')}</p>}
    </section>
  )
}
export function Memory({
  value,
  change,
  memory,
  store,
  back,
}: {
  value: number
  change: (n: number) => void
  memory: number[]
  store: (m: number[]) => void
  back: () => void
}) {
  const { t } = useApp()
  const [address, select] = useState(0)
  const [message, tell] = useState('')
  const addr = (n: number) => '0x' + n.toString(16).toUpperCase().padStart(2, '0')
  return (
    <section className="card pad stack">
      <div className="benchHead">
        <h2>{t('Memoria RAM', 'RAM simulator')}</h2>
        <small>16 bytes</small>
      </div>
      <p>
        {t(
          'Selecciona una dirección. Escribe el byte de los interruptores o lee el que guardaste. La memoria se reinicia al salir del laboratorio.',
          'Pick an address. Write the byte from the switches or read the stored value. Memory resets when you leave the lab.',
        )}
      </p>
      <div className="ramGrid">
        {memory.map((v, i) => (
          <button
            key={i}
            aria-pressed={address === i}
            onClick={() => {
              select(i)
              tell('')
            }}
          >
            <small>{addr(i)}</small>
            <b>{addr(v).slice(2)}</b>
            <small>{v < 128 ? asciiName(v) : '—'}</small>
          </button>
        ))}
      </div>
      <div className="memoryRead">
        {addr(address)} → {byteBits(memory[address])} · {memory[address]}
      </div>
      <ByteBoard
        value={value}
        change={(v) => {
          change(v)
          tell('')
        }}
      />
      <div className="memActions">
        <button
          className="primary"
          onClick={() => {
            store(memory.map((v, i) => (i === address ? value : v)))
            tell(t('Escrito', 'Written') + ' · ' + addr(address) + ' ← ' + value)
          }}
        >
          {t('Escribir', 'Write')}
        </button>
        <button
          className="secondary"
          onClick={() => {
            change(memory[address])
            tell(t('Leído', 'Read') + ' · ' + addr(address) + ' → ' + memory[address])
          }}
        >
          {t('Leer', 'Read')}
        </button>
      </div>
      <div role="status" className="good">
        {message}
      </div>
      <button className="link" onClick={back}>
        {t('Enviar byte al conversor', 'Send byte to converter')}
        <Check size={18} />
      </button>
    </section>
  )
}
