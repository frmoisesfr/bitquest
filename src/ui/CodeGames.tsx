import { useApp } from './context'
import type { Question } from '../core/academy'
export function CodeGame({
  q,
  value,
  game,
  input,
  locked,
  write,
}: {
  q: Question
  value: string
  game: number
  input: string
  locked: boolean
  write: (s: string) => void
}) {
  const { t } = useApp()
  const [a, b, c] = value.split(':').map(Number),
    n = (c % 5) + 2
  const order = ['↑', '→', '↓', '←']
  const route = game === 17
  const selected = order.indexOf(input)
  const base = +q.answer
  const numbers = [0, 1, 2, 3].map((i) => String(base + ((i + a + c) % 4)))
  if (base >= 3) for (let i = 0; i < 4; i++) numbers[i] = String(+numbers[i] - (b % 3))
  const choices = q.choices ?? numbers
  return (
    <div className={'codeGame g' + game}>
      {route && (
        <>
          <small>
            {t(
              'Programa un paso hacia la salida tras el giro.',
              'Program one step toward the exit after turning.',
            )}
          </small>
          <div className="maze">
            {Array.from({ length: 9 }, (_, i) => (
              <span key={i} className={i % 2 === 0 && i !== 4 ? 'wall' : ''}>
                {i === 4 && selected === -1
                  ? '🤖'
                  : i === [1, 5, 7, 3][selected]
                    ? '🤖'
                    : i === 4
                      ? order[a % 4]
                      : i % 2
                        ? '◇'
                        : '×'}
              </span>
            ))}
          </div>
        </>
      )}
      {game === 18 && (
        <div
          className="factory"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            const s = e.dataTransfer.getData('text/plain')
            if (!locked && choices.includes(s)) write(s)
          }}
        >
          <span>x · {a}</span>
          <b>+ {b} →</b>
          <span>x · {input || '?'}</span>
        </div>
      )}
      {game === 19 && (
        <div className="signal">
          {choices.map((v, i) => (
            <i
              key={v}
              style={{
                background: ['#ff5361', '#ffbc43', '#14e7a2'][i],
                opacity: input === v ? 1 : 0.24,
              }}
            />
          ))}
        </div>
      )}
      {game === 20 && (
        <div className="iterations">
          <b>{a}</b>
          {Array.from({ length: n }, (_, i) => (
            <span key={i}>+{b}</span>
          ))}
          <b>{input || '?'}</b>
        </div>
      )}
      {game === 21 && (
        <div className="bug">
          <s>x ← x + {b + 1}</s>
          <code>x ← x + {input || '?'}</code>
          <span>
            {t('Objetivo', 'Target')} · {a + b}
          </span>
        </div>
      )}
      {game >= 22 && (
        <div className="iterations miniCode">
          {game === 22 &&
            [a, b, c].map((v, i) => (
              <span key={i} style={{ borderBottom: 'solid ' + v * 4 + 'px #6270ff' }}>
                {v}
              </span>
            ))}
          {game === 23 &&
            [a, b, c].map((v, i) => (
              <span key={i} className={c % 3 === i ? 'hot' : ''}>
                [{i}] → {v}
              </span>
            ))}
          {game === 24 && (
            <>
              <span>{a}</span> → <span>+1</span> → <span>×2</span>
            </>
          )}
          {game === 25 && (
            <>
              <span>
                {a} ⇆ {b}
              </span>{' '}
              →{' '}
              <span>
                max({a},{b}) ⇆ {c}
              </span>
            </>
          )}
          {game === 26 && (
            <>
              <span>{a}</span>
              {Array.from({ length: c }, (_, i) => (
                <span key={i}>+{b}</span>
              ))}
            </>
          )}
          <b> → {input || '?'}</b>
        </div>
      )}
      <div className="hardwareChoices">
        {choices.map((v) => (
          <button
            type="button"
            key={v}
            disabled={locked}
            draggable={game === 18 && !locked}
            onDragStart={(e) => e.dataTransfer.setData('text/plain', v)}
            aria-pressed={input === v}
            onClick={() => write(v)}
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  )
}
