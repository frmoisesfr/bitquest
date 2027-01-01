import { createContext, useContext, type Dispatch, type SetStateAction } from 'react'
import { trans } from '../core/engine'
import type { Progress } from '../core/progress'
import type { Run } from '../core/academy'
export type Page =
  | 'home'
  | 'academy'
  | 'games'
  | 'lab'
  | 'achievements'
  | 'review'
  | 'profile'
  | 'classroom'
  | 'bit'
  | 'settings'
  | 'welcome'
  | 'world'
  | 'session'
export type State = {
  online: boolean
  p: Progress
  set: Dispatch<SetStateAction<Progress>>
  go: (page: Page, id?: number) => void
  restore: (p: Progress) => void
  start: (r: Run) => void
  world: number
}
export const Context = createContext<State>(null!)
export function useApp() {
  const ctx = useContext(Context)
  return { ...ctx, t: trans(ctx.p.lang), l: ctx.p.lang }
}
export const runFor = (id: number): Run => ({
  mode: id % 5 === 4 ? 'exam' : 'lesson',
  world: Math.floor(id / 5),
  unit: id % 5,
  game: -1,
})
export function Meter({ value, max = 100 }: { value: number; max?: number }) {
  return (
    <div className="track" aria-hidden="true">
      <div style={{ width: Math.min(100, (value / max) * 100) + '%' }} />
    </div>
  )
}
export function Pixel({ type }: { type: 'fire' | 'zap' | 'star' }) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true" className={'pixel ' + type}>
      {type === 'fire' ? (
        <>
          <path
            fill="#ff632d"
            d="M7 0h2v2h2v2h1v3h1V5h1v2h1v5h-1v2h-2v1H5v-1H3v-2H2V8h1V6h1v2h1V5h2z"
          />
          <path fill="#ffa12b" d="M8 5h1v2h2v3h2v3h-2v2H6v-1H4v-4h2V9h2z" />
          <path fill="#ffe25c" d="M8 9h1v2h2v3h-1v1H7v-1H6v-2h2z" />
        </>
      ) : type === 'zap' ? (
        <>
          <path fill="#ff9d16" d="M7 1h6l-3 5h4L5 16l2-6H2z" />
          <path
            fill="#ffdc39"
            d="M7 0h5v2h-1v2h-1v2h3v2h-2v2H9v2H7v2H5v-2h1v-2h1V9H2V8h1V6h1V4h1V2h2z"
          />
          <path fill="#fff493" d="M7 1h2v1H7zM5 4h1v2H5z" />
        </>
      ) : (
        <>
          <path
            fill="#f5881b"
            d="M7 1h2v2h1v2h5v3h-2v2h-1v2h1v3h-3v-1H9v-1H7v1H6v1H3v-3h1v-2H3V8H1V5h5V3h1z"
          />
          <path
            fill="#ffdb39"
            d="M7 1h2v2h1v2h5v1h-2v2h-2v3h1v2h-2v-1H9v-1H7v1H6v1H4v-2h1V8H3V6H1V5h5V3h1z"
          />
          <path fill="#fff8b6" d="M7 3h1v3H4v1H3V5h4z" />
        </>
      )}
    </svg>
  )
}
