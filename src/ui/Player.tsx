import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react'
import { frames, type Example } from '../core/visuals'
import { useApp } from './context'
import { Bit } from './Adventure'

export function Player({
  example,
  width = 8,
  auto = false,
}: {
  example: Example
  width?: 7 | 8
  auto?: boolean
}) {
  const { p, l, t } = useApp()
  const data = frames(example, l, width)
  const [index, move] = useState(0),
    [running, play] = useState(auto && p.motion)
  const last = data.length - 1
  const frame = data[Math.min(index, last)]
  useEffect(() => {
    if (!running) return
    if (index >= last) {
      play(false)
      return
    }
    const tick = setTimeout(() => move((n) => n + 1), 1900)
    return () => clearTimeout(tick)
  }, [index, running, last])
  function jump(n: number) {
    play(false)
    move(n)
  }
  return (
    <div className="player">
      <div className="playerHead">
        <strong>{t('Ejemplo animado', 'Animated example')}</strong>
        <small>
          {index + 1} / {data.length}
        </small>
      </div>
      <div className="celStrip" key={index}>
        {frame.cells.map((c, i) => (
          <b key={i} className={frame.active.includes(i) ? 'marked' : ''}>
            {c}
          </b>
        ))}
      </div>
      <div className="frameStory" aria-live={running ? 'off' : 'polite'}>
        <Bit pose={index === last ? 'cheer' : 'idle'} />
        <div>
          <small>{frame.label}</small>
          <b>{frame.detail}</b>
        </div>
      </div>
      <div className="scrubber">
        <button
          className="icon"
          aria-label={t('Paso anterior', 'Previous step')}
          disabled={!index}
          onClick={() => jump(index - 1)}
        >
          <ChevronLeft />
        </button>
        <button
          className="icon playBtn"
          aria-label={
            running
              ? t('Pausar', 'Pause')
              : index === last
                ? t('Reproducir de nuevo', 'Replay')
                : t('Reproducir', 'Play')
          }
          onClick={() => {
            if (index === last) move(0)
            play(!running)
          }}
        >
          {running ? <Pause /> : index === last ? <RotateCcw /> : <Play />}
        </button>
        <button
          className="icon"
          aria-label={t('Paso siguiente', 'Next step')}
          disabled={index >= last}
          onClick={() => jump(index + 1)}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          min="0"
          max={last}
          aria-label={t('Paso de la animación', 'Animation step')}
          value={index}
          onChange={(e) => jump(Number(e.target.value))}
        />
      </div>
    </div>
  )
}
