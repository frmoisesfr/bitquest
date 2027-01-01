import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useApp } from './context'
import { evolution } from '../core/journey'
import type { island, Island, Pose } from './island'
type Scene = Awaited<ReturnType<typeof island>>
export function Robot({
  top = false,
  map,
  pose,
  delay,
  children,
}: {
  top?: boolean
  map?: Island
  pose?: Pose
  delay?: number
  children: ReactNode
}) {
  const { p } = useApp()
  const ref = useRef<HTMLCanvasElement>(null),
    api = useRef<Scene>(undefined)
  const [ready, show] = useState(false)
  const stage = evolution(p.xp),
    motion = p.motion && !p.battery,
    gear = p.journey.equipped.join(',')
  useEffect(() => {
    show(false)
    let live = true
    const el = ref.current!
    const lost = () => {
      if (live) show(false)
    }
    el.addEventListener('webglcontextlost', lost)
    import('./island')
      .then(async ({ island }) => {
        if (!live) return
        const scene = await island(el, map, motion, gear ? gear.split(',').map(Number) : [], stage, top)
        if (!live) {
          scene.dispose()
          return
        }
        api.current = scene
        show(true)
      })
      .catch(() => {
        if (live) lost()
      })
    return () => {
      live = false
      el.removeEventListener('webglcontextlost', lost)
      api.current?.dispose()
      api.current = undefined
    }
  }, [map, motion, gear, stage, top])
  useEffect(() => {
    if (ready && pose) api.current?.update(pose, delay)
  }, [ready, pose, delay, map, gear, stage, motion])
  return (
    <span className={'robotScene ' + (ready ? 'loaded' : '')}>
      <canvas key={JSON.stringify([map, gear, stage, motion, top])} ref={ref} aria-hidden="true" />
      {children}
    </span>
  )
}
