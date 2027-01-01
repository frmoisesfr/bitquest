import { useEffect, useRef, useState } from 'react'
import { useApp } from './context'
import type { bitScene } from './bitScene'

export function BitModel({ unit }: { unit: number }) {
  const { t, p } = useApp()
  const [value, setValue] = useState([5, 6, 4, 11][unit] ?? 6)
  const weighted = unit >= 2
  const ref = useRef<HTMLCanvasElement>(null)
  const scene = useRef<ReturnType<typeof bitScene>>(undefined)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let active = true
    const canvas = ref.current!
    const fallback = () => setReady(false)
    canvas.addEventListener('webglcontextlost', fallback)
    import('./bitScene')
      .then(({ bitScene }) => {
        if (!active) return
        scene.current = bitScene(canvas, weighted)
        setReady(!!scene.current)
      })
      .catch(fallback)
    return () => {
      active = false
      canvas.removeEventListener('webglcontextlost', fallback)
      scene.current?.dispose()
    }
  }, [weighted])
  useEffect(() => {
    if (ready) scene.current?.update(value, p.motion)
  }, [ready, value, p.motion])
  const weights = [8, 4, 2, 1],
    on = weights.filter((w) => value & w)
  return (
    <div className="bitModel">
      <b>{t('Prueba los interruptores', 'Try the switches')}</b>
      <canvas aria-hidden="true" ref={ref} hidden={!ready} />
      <div className="switches">
        {weights.map((w, i) => (
          <button
            type="button"
            key={w}
            aria-label={weighted ? t('Peso ', 'Weight ') + w : 'Bit ' + (i + 1)}
            aria-pressed={!!(value & w)}
            onClick={() => setValue(value ^ w)}
          >
            {value & w ? 1 : 0}
            {weighted && <small> × {w}</small>}
          </button>
        ))}
      </div>
      <output>
        {weighted
          ? value.toString(2).padStart(4, '0') + '₂ → ' + (on.join(' + ') || '0') + ' = ' + value
          : '4 bits · ' + on.length + t(' activos', ' active')}
      </output>
    </div>
  )
}
