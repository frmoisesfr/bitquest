import type { Progress } from './progress'
import { day, localDate, shift } from './review'
import { trans, type Lang } from './engine'

export const items = [
  { kind: 'skin', cost: 5, es: 'Menta', en: 'Mint' },
  { kind: 'skin', cost: 10, es: 'Orquídea', en: 'Orchid' },
  { kind: 'skin', cost: 18, es: 'Solar', en: 'Solar' },
  { kind: 'hat', cost: 6, es: 'Visera', en: 'Visor' },
  { kind: 'hat', cost: 15, es: 'Corona', en: 'Crown' },
  { kind: 'hat', cost: 25, es: 'Sombrero espacial', en: 'Space hat' },
  { kind: 'trail', cost: 12, es: 'Órbita', en: 'Orbit' },
  { kind: 'trail', cost: 24, es: 'Lluvia de estrellas', en: 'Stardust' },
  { kind: 'skin', cost: 21, es: 'Rubí', en: 'Ruby' },
  { kind: 'skin', cost: 26, es: 'Grafito', en: 'Graphite' },
  { kind: 'hat', cost: 36, es: 'Orejas de zorro', en: 'Fox ears' },
  { kind: 'skin', cost: 30, es: 'Aurora', en: 'Aurora' },
  { kind: 'hat', cost: 40, es: 'Antenas', en: 'Antennae' },
  { kind: 'trail', cost: 45, es: 'Nebulosa', en: 'Nebula' },
] as const
export type Journey = {
  owned: number[]
  equipped: number[]
  bonus: number
  daily: string
  missions: string
  weekly: string
  weeks: number
  challenges: number
  survival: number
}
export function freshJourney(): Journey {
  return {
    owned: [],
    equipped: [],
    bonus: 0,
    daily: '',
    missions: '',
    weekly: '',
    weeks: 0,
    challenges: 0,
    survival: 0,
  }
}
export const phases = [0, 200, 600, 1200, 2500, 5000, 8500, 13000]
export const evolution = (xp: number) => phases.filter((n) => xp >= n).length - 1
export const coins = (p: Progress) =>
  p.correct + p.journey.bonus - p.journey.owned.reduce((sum, id) => sum + items[id].cost, 0)
export function equip(p: Progress, id: number): Progress {
  const item = items[id],
    j = p.journey
  if (!item || (!j.owned.includes(id) && coins(p) < item.cost)) return p
  const equipped = j.equipped.filter((k) => items[k].kind !== item.kind)
  if (!j.equipped.includes(id)) equipped.push(id)
  return { ...p, journey: { ...j, owned: j.owned.includes(id) ? j.owned : [...j.owned, id], equipped } }
}
export const monday = (date: string) => shift(date, -((localDate(date).getDay() + 6) % 7))
export function goals(p: Progress, date = day()) {
  const t = trans(p.lang),
    week = monday(date)
  const log = p.history.filter((d) => d.date >= week && d.date <= date)
  const recent = p.history.filter((d) => d.date >= shift(date, -7) && d.date < date)
  const tier = Math.min(2, Math.floor(recent.reduce((s, d) => s + d.correct, 0) / 20))
  const today = p.history.find((d) => d.date === date)
  const seed = Number(date.replaceAll('-', ''))
  const options = [
    { title: t('Completa una etapa', 'Complete a stage'), value: p.today.lessons, max: 1 },
    { title: t('Ejercicios de repaso', 'Review exercises'), value: today?.reviews ?? 0, max: 3 + tier },
    {
      title: t('Ejercicios resueltos', 'Exercises attempted'),
      value: today?.attempts ?? 0,
      max: 4 + tier * 2,
    },
  ]
  const daily = [
    options[seed % 3],
    {
      title: t('Aciertos iniciales', 'First-try hits'),
      value: p.today.correct,
      max: 3 + tier * 2 + (seed % 2),
    },
    { title: t('Consigue XP', 'Earn XP'), value: p.today.xp, max: 50 + tier * 20 + (seed % 3) * 10 },
  ]
  const weekNo = Math.floor(Date.parse(week + 'T00:00:00Z') / 604800000) + 30000
  const prior = p.history.filter((d) => d.date >= shift(week, -7) && d.date < week)
  const weekTier = prior.length >= 5 ? 2 : prior.length >= 3 ? 1 : 0
  const weekly = [
    {
      title: t('Practica en días distintos', 'Practice on different days'),
      value: log.length,
      max: 3 + weekTier,
    },
    {
      title: t('Aciertos de la semana', 'Correct answers this week'),
      value: log.reduce((sum, d) => sum + d.correct, 0),
      max: 25 + weekTier * 5,
    },
    {
      title: t('Ejercicios de repaso esta semana', 'Review exercises this week'),
      value: log.reduce((sum, d) => sum + d.reviews, 0),
      max: 15 + weekTier * 3,
    },
  ][weekNo % 3]
  return { daily, weekly, week, reviewWeek: weekNo % 3 === 2 }
}
export function claim(p: Progress, type: 'weekly' | 'missions', date = day()) {
  const { weekly, daily, week } = goals(p, date)
  const weeklyClaim = type === 'weekly',
    key = weeklyClaim ? week : date
  const j = p.journey
  if (
    j[type] >= key ||
    !(weeklyClaim ? weekly.value >= weekly.max : daily.every((d) => d.value >= d.max))
  )
    return p
  return {
    ...p,
    journey: {
      ...j,
      [type]: key,
      bonus: j.bonus + (weeklyClaim ? 25 : 5),
      weeks: j.weeks + Number(weeklyClaim),
    },
  }
}
export function moreBadges(p: Progress, l: Lang) {
  const t = trans(l)
  const list = [
    ...[2, 3, 4, 5, 7, 8].map((n, i) => ({
      title: ['Decimus', 'Octacore', 'Hexagon', 'Cipher', 'Nexus', 'Glitch'][i],
      desc: t('Supera el mundo ', 'Clear world ') + n,
      earned: p.completed >= 5 * n,
    })),
    ...['Binary Rain', 'Memory Bytes', 'Code Breaker', 'Circuit Master', 'Debug Mode'].map(
      (title, i) => ({
        title,
        desc: t('Consigue 4 aciertos en ', 'Score 4 in ') + title,
        earned: p.records[i + 5] >= 4,
      }),
    ),
    {
      title: t('Coleccionista', 'Collector'),
      desc: t('Adquiere tres objetos', 'Obtain three items'),
      earned: p.journey.owned.length >= 3,
    },
    {
      title: t('Estilo propio', 'Personal style'),
      desc: t('Consigue un accesorio', 'Get an accessory'),
      earned: p.journey.owned.some((i) => items[i].kind === 'hat'),
    },
    {
      title: t('Constancia', 'Consistency'),
      desc: t('Mantén una racha de 7 días', 'Keep a 7-day streak'),
      earned: p.bestStreak >= 7,
    },
    {
      title: t('Superviviente', 'Survivor'),
      desc: t('Logra 7 aciertos en Supervivencia', 'Get 7 hits in Survival'),
      earned: p.journey.survival >= 7,
    },
    {
      title: t('Agenda completa', 'Full schedule'),
      desc: t('Cobra el premio semanal', 'Claim a weekly prize'),
      earned: p.journey.weeks > 0,
    },
    {
      title: t('Puntual', 'On time'),
      desc: t('Supera el reto del día', 'Beat the daily challenge'),
      earned: p.journey.challenges > 0,
    },
    {
      title: t('Curiosidad', 'Curiosity'),
      desc: t('Practica 15 conceptos', 'Practice 15 concepts'),
      earned: Object.keys(p.journal).length >= 15,
    },
    {
      title: t('Precisión', 'Precision'),
      desc: t('Consigue 5 rondas perfectas', 'Complete 5 perfect rounds'),
      earned: p.perfect >= 5,
    },
    {
      title: t('Bit estelar', 'Stellar Bit'),
      desc: t('Alcanza la cuarta evolución', 'Reach the fourth evolution'),
      earned: evolution(p.xp) >= 3,
    },
    {
      title: t('Arcade total', 'Arcade ace'),
      desc: t('Juega a los diez primeros juegos', 'Play the first ten games'),
      earned: p.plays.slice(0, 10).every((n) => n > 0),
    },
  ]
  return list
}
