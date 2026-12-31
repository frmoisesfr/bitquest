import { useState } from 'react'
import { Heart, KeyRound, CloudRain, Trash2 } from 'lucide-react'
import type { Question } from '../core/academy'
import { useApp } from './context'

type Controller = { input: string; write: (v: string) => void; locked: boolean }
export function MemoryCards({
  deck,
  index,
  input,
  write,
  locked,
}: Controller & { deck: number[]; index: number }) {
  const { t } = useApp()
  const [preview, reveal] = useState(index === 0 && !locked)
  // A stable permutation keeps the cards in the same positions across reloads.
  const order = [...deck].sort((a, b) => a - b)
  let seed = deck.reduce((a, b) => (a * 31 + b) >>> 0, 7)
  for (let i = 5; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const j = seed % (i + 1)
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return (
    <div className="stack">
      <p>
        {preview
          ? t(
              'Memoriza estas seis cartas decimales. Después busca la pareja del número que aparece arriba.',
              'Memorize these six decimal cards. Then find the match for the number above.',
            )
          : t(
              'Encuentra su pareja decimal. Elige una carta y comprueba tu respuesta.',
              'Find its decimal match. Choose a card and check your answer.',
            )}
      </p>
      <div className="cards6">
        {order.map((n, i) => {
          const paired = deck.slice(0, index).includes(n)
          const flipped = preview || paired || (locked && input === String(n))
          return (
            <button
              type="button"
              className={paired ? 'paired' : ''}
              key={n}
              aria-label={t('Carta ', 'Card ') + (i + 1) + (flipped ? ' · ' + n : '')}
              aria-pressed={input === String(n)}
              disabled={preview || paired || locked}
              onClick={() => write(String(n))}
            >
              {flipped ? n : '✦'}
            </button>
          )
        })}
      </div>
      {preview && (
        <button type="button" className="secondary" onClick={() => reveal(false)}>
          {t('Ocultar y jugar', 'Hide and play')}
        </button>
      )}
    </div>
  )
}
export function Decoder({ q, input, write, locked }: Controller & { q: Question }) {
  const { t } = useApp()
  const keys = [...new Set((q.answer + 'ABCDEIOURSTL').split(''))].slice(0, 10).sort()
  return (
    <div className="stack">
      <div className="cipher">
        <KeyRound size={20} />
        {q.answer.split('').map((_, i) => (
          <b key={i}>{input[i] || '·'}</b>
        ))}
      </div>
      <div className="keypad">
        {keys.map((v) => (
          <button
            type="button"
            className="secondary"
            key={v}
            disabled={locked || input.length >= q.answer.length}
            onClick={() => write(input + v)}
          >
            {v}
          </button>
        ))}
        <button
          className="icon"
          type="button"
          disabled={locked}
          aria-label={t('Borrar letra', 'Delete letter')}
          onClick={() => write(input.slice(0, -1))}
        >
          <Trash2 size={17} />
        </button>
      </div>
    </div>
  )
}
export function Debug({ q, input, write, locked }: Controller & { q: Question }) {
  const { t } = useApp()
  const pos = (q.value.charCodeAt(0) + q.value.length) % q.answer.length
  const alphabet = '0123456789ABCDEF'.slice(0, Number(q.target))
  const broken = q.answer.split('')
  broken[pos] =
    alphabet[
      (alphabet.indexOf(broken[pos]) +
        1 +
        (q.value.charCodeAt(q.value.length - 1) % (alphabet.length - 1))) %
        alphabet.length
    ]
  return (
    <div className="debugPanel">
      <p>
        {t(
          'Hay un dígito incorrecto en el resultado. Pulsa sobre él para cambiarlo o escribe la corrección.',
          'One output digit is wrong. Tap it to cycle through values or type the correction.',
        )}
      </p>
      <div className="codeRow">
        {broken.map((v, i) => (
          <button
            type="button"
            key={i}
            disabled={locked}
            className={input[i] && input[i] !== v ? 'edited' : ''}
            aria-label={t('Dígito ', 'Digit ') + (i + 1) + ' · ' + (input[i] || v)}
            onClick={() => {
              const digits =
                input.length === broken.length ? input.toUpperCase().split('') : [...broken]
              digits[i] = alphabet[(alphabet.indexOf(digits[i]) + 1) % alphabet.length]
              write(digits.join(''))
            }}
          >
            {input[i] || v}
          </button>
        ))}
      </div>
    </div>
  )
}
export function Shower({ value, left, duration }: { value: string; left: number; duration: number }) {
  const { t } = useApp()
  return (
    <div className="shower">
      <span>
        <CloudRain size={20} /> {left}s
      </span>
      <div className="question" style={{ animationDuration: duration + 's' }}>
        {value}
      </div>
      <small>{t('Límite', 'Limit')}</small>
    </div>
  )
}
export function Lives({ mistakes }: { mistakes: number }) {
  const { t } = useApp()
  return (
    <div className="hearts" role="img" aria-label={t('Vidas ', 'Lives ') + (3 - mistakes)}>
      {[0, 1, 2].map((n) => (
        <Heart key={n} fill={n < 3 - mistakes ? 'currentColor' : 'none'} />
      ))}
    </div>
  )
}
