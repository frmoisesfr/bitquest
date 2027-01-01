import { useEffect, useState } from 'react'
import { Cpu, Cable, Database, MemoryStick, Monitor, Power, Fan, HardDrive } from 'lucide-react'
import type { Question } from '../core/academy'
import { useApp } from './context'

export function HardwareGame({
  q,
  input,
  write,
  locked,
  index,
  game,
}: {
  q: Question
  input: string
  write: (v: string) => void
  locked: boolean
  index: number
  game: number
}) {
  const { t } = useApp()
  const rush = game === 12
  const choices = q.choices!
  const puzzle = q.topic === 'assembly',
    parts = q.topic === 'parts',
    bus = q.topic === 'bus'
  const queue = input ? input.split(' → ') : []
  const [elapsed, time] = useState(0)
  useEffect(() => {
    if (!rush || locked) return
    const start = Date.now()
    const id = setInterval(() => time(Math.floor((Date.now() - start) / 1000)), 250)
    return () => clearInterval(id)
  }, [rush, locked])
  const place = (c: string) => {
    if (!locked && choices.includes(c) && (!puzzle || !queue.includes(c)))
      write(puzzle ? [...queue, c].join(' → ') : c)
  }
  return (
    <div className={'hardwareGame ' + q.topic}>
      {rush && (
        <div className="classTools">
          <span>
            ⏱ {elapsed}s · {t('Meta opcional', 'Optional target')} 5s
          </span>
          <strong>{index + 1}/6</strong>
        </div>
      )}
      {(game === 16 || bus || puzzle) && (
        <div
          className="socket"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault()
            place(e.dataTransfer.getData('text/plain'))
          }}
        >
          {parts ? (
            <>
              <div className="boardSlots">
                {choices.map((c, i) => (
                  <b
                    key={c}
                    className={index > i || (index === i && locked && input === c) ? 'fit' : ''}
                  >
                    {i < index ? c : i === index ? input || '?' : '·'}
                  </b>
                ))}
              </div>
              <small>
                {t('Coloca la pieza en el hueco activo', 'Fit the part in the active slot')}
              </small>
            </>
          ) : bus ? (
            <div className="busRun">
              <Cpu />
              <span>{input || '?'}</span>
              <Database />
            </div>
          ) : (
            <>
              <div className="orderTiles">
                {choices.map((_, i) => (
                  <b key={i}>{queue[i] ?? '·'}</b>
                ))}
              </div>
              <button
                type="button"
                className="link"
                disabled={locked || !input}
                onClick={() => write(queue.slice(0, -1).join(' → '))}
              >
                {t('Deshacer', 'Undo')}
              </button>
            </>
          )}
        </div>
      )}
      <div className="hardwareChoices">
        {(parts ? [3, 0, 4, 1, 5, 2] : choices.map((_, i) => i)).map((i) => {
          const c = choices[i]
          const Icon = (
            parts
              ? [Cpu, MemoryStick, HardDrive, Monitor, Power, Fan]
              : bus
                ? [Cable, Cpu, Database]
                : []
          )[i]
          return (
            <button
              key={c}
              type="button"
              draggable={!locked}
              onDragStart={(e) => e.dataTransfer.setData('text/plain', c)}
              aria-pressed={puzzle ? queue.includes(c) : c === input}
              onClick={() => place(c)}
              disabled={locked || (puzzle && queue.includes(c))}
            >
              {Icon && <Icon size={21} />}
              {c}
            </button>
          )
        })}
      </div>
    </div>
  )
}
