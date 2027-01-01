import { codeGames, stageBoss, coding, curriculum } from './coding'
import { arcade, hardware, course } from './machine'
import { freshJourney, moreBadges, type Journey } from './journey'
import { trans, type Lang } from './engine'
import type { Run } from './academy'
import { day, recordSkill, logDay, type Journal, type ActivityDay } from './review'
import { runKey, rain, isTimed, type Checkpoint } from './round'
import type { Prompt } from './concepts'
export { day } from './review'
export type Progress = {
  projects: { name: string; source: string; input: string }[]
  draft: number
  room: number
  battery: boolean
  board: string
  botDraft: string
  botLevel: number
  stars: number[]
  calendar: string[]
  events: string[]
  retention: string[]
  journey: Journey
  name: string
  lang: Lang
  light: boolean
  sound: boolean
  motion: boolean
  aura: number
  xp: number
  completed: number
  correct: number
  attempts: number
  streak: number
  last: string
  bestStreak: number
  today: { xp: number; correct: number; lessons: number }
  records: number[]
  plays: number[]
  recent: boolean[]
  perfect: number
  journal: Journal
  history: ActivityDay[]
  saved: Checkpoint[]
}
export function initial(): Progress {
  return {
    lang: 'es',
    projects: [],
    draft: 0,
    room: 0,
    battery: false,
    board: '',
    botDraft: '',
    botLevel: -1,
    stars: Array(80).fill(0),
    calendar: [],
    events: [],
    retention: [],
    journey: freshJourney(),
    light: false,
    name: '',
    sound: false,
    motion: !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    aura: -1,
    xp: 0,
    correct: 0,
    attempts: 0,
    completed: 0,
    streak: 0,
    bestStreak: 0,
    last: '',
    today: { xp: 0, correct: 0, lessons: 0 },
    records: Array(25).fill(0),
    plays: Array(25).fill(0),
    recent: [],
    perfect: 0,
    journal: {},
    history: [],
    saved: [],
  }
}
export function refresh(p: Progress, now = new Date()) {
  if (p.saved.some((s) => s.run.mode === 'game' && s.run.game === 10 && s.run.stamp !== day(now)))
    p = { ...p, saved: p.saved.filter((s) => s.run.mode !== 'game' || s.run.game !== 10) }
  if (day(now) === p.last) return p
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  return {
    ...p,
    streak: day(yesterday) === p.last ? p.streak : 0,
    today: { xp: 0, correct: 0, lessons: 0 },
  }
}
function update(p: Progress, xp: number, now: Date) {
  const current = refresh(p, now)
  const streak = current.streak + Number(day(now) !== p.last)
  return {
    ...current,
    xp: p.xp + xp,
    streak,
    bestStreak: Math.max(p.bestStreak, streak),
    last: day(now),
    today: { ...current.today, xp: current.today.xp + xp },
  }
}
export function attempt(
  p: Progress,
  correct: boolean,
  now = new Date(),
  prompt?: Prompt,
  reviewing = false,
) {
  const next = update(p, correct ? 10 : 0, now)
  next.attempts++
  if (prompt) {
    const stamp = day(now)
    next.journal = {
      ...p.journal,
      [prompt.topic]: recordSkill(p.journal[prompt.topic], prompt, correct, reviewing, stamp),
    }
    next.calendar = Array.from(new Set([...p.calendar, stamp]))
      .sort()
      .slice(-366)
    next.events = [...p.events, stamp + ' ' + prompt.topic + ' ' + Number(correct)].slice(-100)
    next.history = logDay(p.history, correct, reviewing, stamp)
  }
  next.recent = [...p.recent.slice(-9), correct]
  if (correct) {
    next.correct++
    next.today.correct++
  }
  return next
}
export function leaveOut(p: Progress, run: Run) {
  return p.saved.filter((r) => runKey(r.run) !== runKey(run))
}
export function checkpoint(p: Progress, round: Checkpoint): Progress {
  if (rain(round.run) || isTimed(round.run)) return p
  return { ...p, saved: [round, ...leaveOut(p, round.run)] }
}
export function finish(p: Progress, run: Run, score: number, total: number, now = new Date()) {
  const { mode, game, world, unit } = run
  const pass = passed(run, score, total)
  const reward = bonus(run, score, total)
  // Opening yesterday's results alone should never add a day to the streak.
  const next = reward ? update(p, reward, now) : { ...refresh(p, now) }
  next.saved = leaveOut(p, run)
  if (run.mode === 'review' && (run.kind === 'week' || run.kind === 'month'))
    next.retention = Array.from(
      new Set([
        ...p.retention,
        ...run.topics.map((c) => c + '-7'),
        ...(run.kind === 'month' ? run.topics.map((c) => c + '-30') : []),
      ]),
    )
  if (mode === 'game' && game === 10) {
    if (run.stamp === day(now) && score >= 4 && p.journey.daily < day(now))
      next.journey = {
        ...p.journey,
        daily: day(now),
        challenges: p.journey.challenges + 1,
        bonus: p.journey.bonus + 10,
      }
  } else if (mode === 'game' && game === 11) {
    next.journey = { ...p.journey, survival: Math.max(p.journey.survival, score) }
  } else if (mode === 'game') {
    const id = game >= 12 ? game - 2 : game
    next.records = [...p.records]
    next.records[id] = Math.max(next.records[id], score)
    next.plays = [...p.plays]
    next.plays[id]++
  } else if ((mode === 'lesson' || mode === 'exam') && pass) {
    if (p.completed === world * 5 + unit) next.completed++
    next.today.lessons++
  }
  if (total >= 3 && score === total) next.perfect++
  return next
}
export const passed = (run: Run, score: number, total: number) =>
  run.mode !== 'exam' || score >= Math.ceil(total * 0.8)
export const bonus = (run: Run, score: number, total: number) =>
  run.mode === 'exam' && passed(run, score, total) ? 30 : run.mode === 'lesson' ? 10 : 0
export function ranks(l: Lang) {
  const t = trans(l)
  return [
    t('Aprendiz', 'Learner'),
    t('Explorador', 'Explorer'),
    t('Especialista', 'Specialist'),
    t('Experto', 'Expert'),
    t('Programador', 'Programmer'),
    t('Arquitecto', 'Architect'),
    t('Maestro', 'Master'),
    t('Leyenda BitQuest', 'BitQuest legend'),
    t('Diseñador', 'Designer'),
    t('Arquitecto de código', 'Code architect'),
    t('Maestro Python', 'Python master'),
    t('Maestro BitQuest', 'BitQuest master'),
  ]
}
export const thresholds = [0, 600, 1200, 1800, 2500, 3500, 5000, 7500, 9000, 11000, 13500, 16000]
export const rankIndex = (xp: number) => thresholds.filter((n) => xp >= n).length - 1
export const level = (p: Progress) => Math.floor(p.xp / 200) + 1
export const accuracy = (ok: number, n: number) => (n ? Math.round((ok * 100) / n) : 0)
export function badges(p: Progress) {
  const t = trans(p.lang)
  return [
    {
      title: t('Primer bit', 'First bit'),
      desc: t('Acierta un ejercicio', 'Get an answer right'),
      earned: p.correct > 0,
    },
    {
      title: t('Sin fallos', 'Flawless'),
      desc: t('Acierta una ronda completa de 3 o más', 'Ace a round of at least 3'),
      earned: p.perfect > 0,
    },
    {
      title: t('En llamas', 'On fire'),
      desc: t('Practica 3 días seguidos', 'Practice 3 days in a row'),
      earned: p.bestStreak >= 3,
    },
    {
      title: 'Binary Origins',
      desc: t('Completa el primer mundo', 'Finish the first world'),
      earned: p.completed >= 5,
    },
    {
      title: 'ASCII Hacker',
      desc: t('Consigue 4 aciertos en ASCII Hacker', 'Score 4 in ASCII Hacker'),
      earned: p.records[3] >= 4,
    },
    {
      title: t('Contrarreloj', 'Beat the clock'),
      desc: t('Consigue 5 aciertos en Time Attack', 'Score 5 in Time Attack'),
      earned: p.records[2] >= 5,
    },
    {
      title: t('Todoterreno', 'All-rounder'),
      desc: t('Prueba los 5 juegos originales', 'Try the original 5 games'),
      earned: p.plays.slice(0, 5).every((n) => n > 0),
    },
    {
      title: t('Maestría', 'Mastery'),
      desc: t('Supera los 6 primeros mundos', 'Clear the first 6 worlds'),
      earned: p.completed >= 30,
    },
    {
      title: t('Leyenda', 'Legend'),
      desc: t('Acumula 1000 XP', 'Earn 1,000 XP'),
      earned: p.xp >= 1000,
    },
    ...moreBadges(p, p.lang),
    ...stageBoss.map((title, i) => ({
      title,
      desc: t('Supera el mundo ', 'Clear world ') + (i + 12),
      earned: p.completed >= (12 + i) * 5,
    })),
    ...codeGames.map((title, i) => ({
      title,
      desc: t('Consigue 4 aciertos en ', 'Score 4 in ') + title,
      earned: p.records[15 + i] >= 4,
    })),
    ...[1, 5, 10, 20, 30].map((n) => ({
      title: 'BitBot · ' + n,
      desc: t('Supera el nivel ', 'Clear level ') + n,
      earned: p.stars[n - 1] > 0,
    })),
    ...[0, 4, 8, 12, 14, 15].map((i) => ({
      title: curriculum(p.lang)[i][0],
      desc: t('Tres aciertos en ', 'Three correct in ') + curriculum(p.lang)[i][0],
      earned: (p.journal[coding[i]]?.correct ?? 0) >= 3,
    })),
    ...[40, 50, 60, 70, 80].map((n) => ({
      title: 'BitBot · ' + n,
      desc: t('Supera el nivel ', 'Clear level ') + n,
      earned: p.stars[n - 1] > 0,
    })),
    ...coding.slice(16).map((id, i) => ({
      title: curriculum(p.lang)[16 + i][0],
      desc: t('Tres aciertos en ', 'Three correct in ') + curriculum(p.lang)[16 + i][0],
      earned: (p.journal[id]?.correct ?? 0) >= 3,
    })),
    ...arcade.map((title, i) => ({
      title,
      desc: t('Consigue 4 aciertos en ', 'Score 4 in ') + title,
      earned: p.records[10 + i] >= 4,
    })),
    ...['Pulse', 'Relay', 'Opcode'].map((title, i) => ({
      title,
      desc: t('Supera el mundo ', 'Clear world ') + (9 + i),
      earned: p.completed >= (9 + i) * 5,
    })),
    ...[0, 1, 3, 4, 7, 10, 11].map((i) => ({
      title: course(p.lang)[i][0],
      desc: t('Logra tres aciertos en ', 'Get three correct in ') + course(p.lang)[i][0],
      earned: (p.journal[hardware[i]]?.correct ?? 0) >= 3,
    })),
  ]
}
export interface ProgressStore {
  load(): Progress
  save(p: Progress): void
}

// Additive migration preserves the v1 key and all historical unlocks.
export function migrate(p: Partial<Progress>) {
  const aura = p.aura ?? -1
  const usable = Number.isInteger(aura) && aura >= 0 && aura < Math.floor((p.completed ?? 0) / 5)
  const next = { ...initial(), ...p, aura: usable ? aura : -1 }
  if (Array.isArray(next.stars) && next.stars.length === 30)
    next.stars = [...next.stars, ...Array(50).fill(0)]
  if (!p.calendar && Array.isArray(p.history)) next.calendar = p.history.map((d) => d.date)
  for (const field of ['records', 'plays'] as const)
    if (Array.isArray(next[field]) && [5, 10, 15, 20].includes(next[field].length))
      next[field] = [...next[field], ...Array(25 - next[field].length).fill(0)]
  return next
}
