import {
  concepts,
  foundations,
  groupOf,
  inGroup,
  type Concept,
  type Prompt,
  type ReviewKind,
} from './concepts'
import { trans, type Lang } from './engine'
import type { Run } from './academy'

export const intervals = [0, 1, 3, 7, 14, 30]
export type Skill = {
  attempts: number
  correct: number
  recent: boolean[]
  stage: number
  due: string
  first?: string
  last: string
  miss?: Prompt
}
export type Journal = Partial<Record<Concept, Skill>>
export type ActivityDay = { date: string; attempts: number; correct: number; reviews: number }
export type ReviewPlan = { kind: ReviewKind; topics: Concept[] }
export type ReviewRun = { mode: 'review'; world: number; unit: 0; game: -1 } & ReviewPlan
export const reviewRun = (plan: ReviewPlan): ReviewRun => ({
  mode: 'review',
  world: groupOf(plan.topics[0]),
  unit: 0,
  game: -1,
  ...plan,
})

export function day(now = new Date()) {
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-')
}
// Noon avoids DST boundaries. Scheduling uses civil dates, not 24-hour durations.
export const localDate = (date: string) => new Date(date + 'T12:00:00')
export function shift(date: string, days: number) {
  const d = localDate(date)
  d.setDate(d.getDate() + days)
  return day(d)
}
export function shortDate(date: string, l: Lang, today = day()) {
  const t = trans(l)
  if (date <= today) return t('Hoy', 'Today')
  if (date === shift(today, 1)) return t('Mañana', 'Tomorrow')
  return localDate(date).toLocaleDateString(l === 'es' ? 'es-ES' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    ...(date.slice(0, 4) !== today.slice(0, 4) ? { year: 'numeric' } : {}),
  })
}
export function ratio(recent: boolean[]) {
  return recent.length ? recent.filter(Boolean).length / recent.length : 0
}
export function difficultyFor(skill?: Skill) {
  if (!skill || skill.miss || skill.recent.length < 3) return 0
  const rate = ratio(skill.recent)
  if (rate < 0.6) return 0
  if (rate < 0.8 || skill.recent.length < 5) return 1
  return rate >= 0.9 && skill.recent.length >= 8 && skill.stage >= 2 ? 3 : 2
}
export function consolidated(skill?: Skill) {
  return !!skill && skill.stage >= 3 && skill.recent.length >= 5 && ratio(skill.recent) >= 0.8
}

export function recordSkill(
  old: Skill | undefined,
  prompt: Prompt,
  correct: boolean,
  reviewing: boolean,
  date: string,
): Skill {
  const record: Skill = {
    attempts: (old?.attempts ?? 0) + 1,
    correct: (old?.correct ?? 0) + Number(correct),
    recent: [...(old?.recent ?? []).slice(-9), correct],
    first: old?.first ?? old?.last ?? date,
    last: date,
    stage: old?.stage ?? 0,
    due: old?.due ?? date,
  }
  if (!correct) {
    return { ...record, stage: 0, due: date, miss: prompt }
  }
  // An unrelated success or a correction in a lesson cannot clear the review entry.
  if (old?.miss && (!reviewing || old.miss.value !== prompt.value || old.miss.bits !== prompt.bits))
    return { ...record, miss: old.miss }
  if (record.due <= date) {
    record.stage = Math.min(record.stage + 1, intervals.length - 1)
    record.due = shift(date, intervals[record.stage])
  }
  return record
}

export function logDay(history: ActivityDay[], correct: boolean, reviewing: boolean, date: string) {
  const past = history.find((d) => d.date === date)
  const item = {
    date,
    attempts: (past?.attempts ?? 0) + 1,
    correct: (past?.correct ?? 0) + Number(correct),
    reviews: (past?.reviews ?? 0) + Number(reviewing),
  }
  return [...history.filter((d) => d.date !== date), item]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-35)
}

export function priority(journal: Journal, today = day()) {
  const practiced = concepts.filter((c) => journal[c] !== undefined)
  const ordered = practiced.sort((a, b) => {
    const x = journal[a]!,
      y = journal[b]!
    return (
      Number(!!y.miss) - Number(!!x.miss) ||
      x.due.localeCompare(y.due) ||
      ratio(x.recent) - ratio(y.recent) ||
      x.attempts - y.attempts ||
      concepts.indexOf(a) - concepts.indexOf(b)
    )
  })
  const due = ordered.filter((c) => journal[c]!.due <= today)
  const mistakes = ordered.filter((c) => journal[c]?.miss)
  const later = ordered.filter((c) => journal[c]!.due > today)
  return { ordered, due, mistakes, later }
}
function repeat(list: readonly Concept[], count: number): Concept[] {
  if (!list.length) throw Error('A review needs at least one topic')
  return Array.from({ length: count }, (_, i) => list[i % list.length])
}
export function recommend(journal: Journal, today = day(), completed = 0): ReviewPlan {
  const { ordered, due } = priority(journal, today)
  if (!ordered.length) {
    // No invented performance for users of versions before 1.3.
    const cleared = Math.min(20, Math.floor(completed / 5))
    if (!cleared) return { kind: 'diagnostic', topics: [...foundations] }
    const topics = Array.from({ length: cleared }, (_, w) => inGroup(w)[0])
    for (const id of concepts)
      if (groupOf(id) < cleared && !topics.includes(id) && topics.length < 4) topics.push(id)
    return { kind: 'diagnostic', topics }
  }
  const pool = due.length ? due : ordered
  return { kind: due.length ? 'scheduled' : 'extra', topics: repeat(pool, 5) }
}
export function focusPlan(topic: Concept): ReviewPlan {
  return { kind: 'focus', topics: repeat([topic], 3) }
}
export function mistakePlan(journal: Journal): ReviewPlan | null {
  const { mistakes } = priority(journal)
  return mistakes.length
    ? { kind: 'mistakes', topics: repeat(mistakes, Math.max(3, Math.min(mistakes.length, 6))) }
    : null
}
export function reviewName(kind: ReviewKind, l: Lang) {
  const t = trans(l)
  return {
    diagnostic: t('Diagnóstico inicial', 'Initial check'),
    scheduled: t('Repaso de hoy', 'Today’s review'),
    week: t('Retención a 7 días', '7-day check'),
    month: t('Retención a 30 días', '30-day check'),
    focus: t('Práctica por concepto', 'Focused practice'),
    extra: t('Práctica extra', 'Extra practice'),
    mistakes: t('Repaso de errores', 'Mistake review'),
  }[kind]
}
export const roundLength = (run: Run) =>
  run.mode === 'review'
    ? run.topics.length
    : run.mode === 'lesson'
      ? 3
      : run.mode === 'exam'
        ? 5
        : run.mode === 'game' && run.game === 11
          ? 10
          : run.mode === 'game' && run.game === 10
            ? 5
            : run.mode === 'practice' || run.game === 4
              ? 8
              : 6
