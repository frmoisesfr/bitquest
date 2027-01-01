import { concepts, conceptName, type Concept } from '../core/concepts'
import { accuracy, type Progress } from '../core/progress'
import { type ActivityDay, consolidated, priority, day, shift } from '../core/review'
import { trans, type Lang } from '../core/engine'
import { objective } from '../core/academy'
export type Report = {
  alias: string
  events?: string[]
  completed: number
  xp: number
  attempts: number
  correct: number
  last: string
  history: ActivityDay[]
  skills: {
    due?: string
    id: Concept
    correct: number
    attempts: number
    status: 'secure' | 'review' | 'learning' | 'miss'
  }[]
}

export function report(p: Progress, alias: string, today = day()): Report {
  const { completed, xp, attempts, correct, last, history } = p
  return {
    alias,
    events: p.events,
    completed,
    xp,
    attempts,
    correct,
    last,
    history,
    skills: priority(p.journal, today).ordered.map((id) => {
      const skill = p.journal[id]!
      return {
        id,
        due: skill.due,
        correct: skill.correct,
        attempts: skill.attempts,
        status: skill.miss
          ? 'miss'
          : skill.due <= today
            ? 'review'
            : consolidated(skill)
              ? 'secure'
              : 'learning',
      }
    }),
  }
}
const count = (n: number, max = Number.MAX_SAFE_INTEGER) =>
  Number.isSafeInteger(n) && n >= 0 && n <= max
const date = (d: string) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && shift(d, 0) === d
export function validReport(r: Report) {
  if (
    !r ||
    typeof r.alias !== 'string' ||
    !/^[a-zA-Z0-9_-]{3,18}$/.test(r.alias) ||
    !count(r.xp) ||
    !count(r.completed, 100) ||
    !count(r.attempts) ||
    !count(r.correct, r.attempts) ||
    !(r.last === '' || date(r.last)) ||
    !Array.isArray(r.history) ||
    r.history.length > 35 ||
    !r.history.every(
      (a, i) =>
        date(a.date) &&
        (!i || a.date > r.history[i - 1].date) &&
        count(a.attempts) &&
        count(a.correct, a.attempts) &&
        count(a.reviews, a.attempts),
    ) ||
    (r.events !== undefined &&
      (!Array.isArray(r.events) ||
        r.events.length > 100 ||
        !r.events.every(
          (e) =>
            typeof e === 'string' &&
            e.split(' ').length === 3 &&
            date(e.split(' ')[0]) &&
            concepts.some((c) => c === e.split(' ')[1]) &&
            /^[01]$/.test(e.split(' ')[2]),
        ))) ||
    !Array.isArray(r.skills) ||
    r.skills.length > concepts.length ||
    new Set(r.skills.map((s) => s.id)).size !== r.skills.length ||
    !r.skills.every(
      (s) =>
        concepts.includes(s.id) &&
        (s.due === undefined || date(s.due)) &&
        count(s.attempts) &&
        s.attempts > 0 &&
        count(s.correct, s.attempts) &&
        ['secure', 'review', 'learning', 'miss'].includes(s.status),
    )
  )
    throw Error('report')
  return {
    ...r,
    skills: r.skills.map((s) =>
      s.due && s.due <= day() && s.status !== 'miss' ? { ...s, status: 'review' as const } : s,
    ),
  }
}
export function advice(r: Report, l: Lang) {
  const t = trans(l)
  const err = r.skills.find((s) => s.status === 'miss')
  if (err)
    return (
      t('Revisar el error en ', 'Review the mistake in ') +
      conceptName(err.id, l) +
      t(' y practicar tres ejemplos.', ' and practice three examples.')
    )
  const low = r.skills.find((s) => s.attempts >= 5 && s.correct / s.attempts < 0.6)
  if (low)
    return (
      t('Resolver un ejemplo guiado de ', 'Work through a guided example of ') + conceptName(low.id, l)
    )
  const due = r.skills.find((s) => s.status === 'review')
  if (due) return t('Repaso pendiente · ', 'Review due · ') + conceptName(due.id, l)
  return objective(l, r.completed)
}
export function trend(history: ActivityDay[], today = day()) {
  function week(offset: number) {
    const rows = history.filter(
      (d) => d.date >= shift(today, offset - 6) && d.date <= shift(today, offset),
    )
    const total = rows.reduce((n, d) => n + d.attempts, 0)
    return total >= 5
      ? accuracy(
          rows.reduce((n, d) => n + d.correct, 0),
          total,
        )
      : null
  }
  const a = week(-7),
    b = week(0)
  return a === null || b === null ? null : b - a
}
