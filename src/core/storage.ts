import { bossTopics, validTopic, matches, questionFor, type Run } from './academy'
import { coins, items } from './journey'
import { isAdvanced, concepts, groupOf, type Prompt } from './concepts'
import { initial, migrate, refresh, type Progress, type ProgressStore } from './progress'
import { day, localDate, roundLength, intervals } from './review'
import { rain, answered, isTimed, runKey, type Checkpoint } from './round'

export const storageKey = 'bitquest:v1'
export const maxBytes = 512 * 1024

function check(condition: unknown): asserts condition {
  if (!condition) throw Error('Invalid BitQuest data')
}
function fields(item: object, allowed: string[]) {
  check(
    item &&
      typeof item === 'object' &&
      !Array.isArray(item) &&
      Object.keys(item).every((k) => allowed.includes(k)),
  )
}
const count = (n: number, max = Number.MAX_SAFE_INTEGER) =>
  Number.isSafeInteger(n) && n >= 0 && n <= max
const date = (s: string) =>
  typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && day(localDate(s)) === s
const flags = (a: boolean[]) =>
  Array.isArray(a) && a.length <= 10 && a.every((v) => typeof v === 'boolean')
function validatePrompt(p: Prompt) {
  fields(p, ['topic', 'value', 'choices', 'bits', 'boss', 'level'])
  const { topic, value, choices, bits, boss, level } = p
  check(
    concepts.includes(topic) &&
      typeof value === 'string' &&
      value.length > 0 &&
      value.length <= 44 &&
      count(level, 3),
  )
  if (boss !== undefined) check(count(boss, 19) && bossTopics[boss] === topic)
  if (topic === 'build')
    check(
      bits !== undefined &&
        count(bits, 8) &&
        bits >= 4 &&
        /^[1-9]\d{0,2}$/.test(value) &&
        Number(value) < 2 ** bits,
    )
  else check(bits === undefined)
  if (topic === 'weight') check(/^0*10*$/.test(value) && value.length <= 9)
  if (topic === 'length' || topic === 'ones') {
    check(
      /^[01]{3,9}$/.test(value) &&
        Array.isArray(choices) &&
        choices.length === 4 &&
        new Set(choices).size === 4 &&
        choices.every((s) => typeof s === 'string' && /^\d{1,2}$/.test(s)),
    )
  } else check(choices === undefined)
  const q = questionFor(p, 'es')
  check(matches(q, q.answer, 'es') && (!choices || choices.includes(q.answer)))
  if (q.target === 'ASCII' || q.source === 'ASCII')
    check(/^[A-Za-z]{1,5}$/.test(q.target === 'ASCII' ? q.answer : value))
  else if (!isAdvanced(topic)) check(value.length <= 10)
}
function validateRun(r: Run, completed: number) {
  const { mode, world, unit, game } = r
  const keys = ['mode', 'world', 'unit', 'game']
  if (mode === 'game' && game === 10) {
    keys.push('stamp')
    check(r.stamp && date(r.stamp))
  }
  fields(r, mode === 'review' ? [...keys, 'kind', 'topics'] : keys)
  check(count(world, 19) && !isTimed(r) && !rain(r))
  if (mode === 'game') {
    check(count(game, 26) && world === 0 && unit === 0)
    return
  }
  check(game === -1)
  if (mode === 'review') {
    const { kind, topics } = r
    check(
      unit === 0 &&
        Array.isArray(topics) &&
        topics.every((c) => concepts.includes(c)) &&
        world === groupOf(topics[0]),
    )
    check(
      kind === 'focus'
        ? topics.length === 3 && new Set(topics).size === 1
        : kind === 'week' || kind === 'month'
          ? topics.length >= 1 && topics.length <= 5
          : kind === 'diagnostic'
            ? topics.length >= 4 && topics.length <= 20
            : kind === 'mistakes'
              ? topics.length >= 3 && topics.length <= 6
              : (kind === 'scheduled' || kind === 'extra') && topics.length === 5,
    )
    return
  }
  check(
    mode === 'practice'
      ? unit === 0
      : mode === 'lesson'
        ? count(unit, 3)
        : mode === 'exam' && unit === 4,
  )
  check(world * 5 + unit <= completed)
}
function validateRound(item: Checkpoint, p: Progress) {
  fields(item, ['run', 'prompts', 'marks', 'feedback', 'deck'])
  const { run, prompts, marks, feedback } = item
  validateRun(run, p.completed)
  if (run.mode === 'game' && run.game === 6) {
    const deck = item.deck
    check(
      Array.isArray(deck) &&
        deck.length === 6 &&
        new Set(deck).size === 6 &&
        deck.every((n) => count(n, 127) && n > 0),
    )
    check(prompts.every((q, i) => questionFor(q, 'en').answer === String(deck[i])))
  } else check(item.deck === undefined)
  check(
    Array.isArray(prompts) && prompts.length > 0 && prompts.length <= roundLength(run) && flags(marks),
  )
  if (run.mode === 'game' && run.game === 11) check(marks.filter((v) => !v).length < 3)
  if (answered(item))
    check(marks.at(-1) ? feedback === 'yes' : ['no', 'again', 'retry', 'solved'].includes(feedback))
  else check(marks.length === prompts.length - 1 && feedback === '')
  prompts.forEach((prompt, i) => {
    validatePrompt(prompt)
    check(validTopic(run, i, prompt.topic))
    if (i < marks.length) check(p.journal[prompt.topic])
    check(prompt.boss === (run.mode === 'exam' && i === 4 ? run.world : undefined))
  })
}
export function validate(p: Progress) {
  fields(p, Object.keys(initial()))
  check(
    Array.isArray(p.projects) &&
      p.projects.length <= 12 &&
      count(p.draft, Math.max(0, p.projects.length - 1)),
  )
  for (const item of p.projects) {
    fields(item, ['name', 'source', 'input'])
    check(
      typeof item.name === 'string' &&
        item.name.length <= 48 &&
        typeof item.source === 'string' &&
        item.source.length <= 6000 &&
        typeof item.input === 'string' &&
        item.input.length <= 500,
    )
  }
  check(
    count(p.room, 3) &&
      typeof p.battery === 'boolean' &&
      typeof p.board === 'string' &&
      (!p.board || /^[.#GDTKSMP]{25}$/.test(p.board)) &&
      typeof p.botDraft === 'string' &&
      p.botDraft.length <= 3500 &&
      (p.botLevel === -1 || count(p.botLevel, 80)),
  )
  check(typeof p.name === 'string' && p.name.length <= 18 && ['es', 'en'].includes(p.lang))
  check([p.light, p.motion, p.sound].every((v) => typeof v === 'boolean'))
  check(
    [p.xp, p.streak, p.bestStreak, p.attempts, p.perfect].every((n) => count(n)) &&
      count(p.correct, p.attempts) &&
      count(p.completed, 100),
  )
  check(p.aura === -1 || (count(p.aura) && p.aura < Math.floor(p.completed / 5)))
  check(p.last === '' || date(p.last))
  fields(p.today, ['xp', 'correct', 'lessons'])
  check([p.today.xp, p.today.correct, p.today.lessons].every((n) => count(n)))
  for (const a of [p.records, p.plays])
    check(Array.isArray(a) && a.length === 25 && a.every((n) => count(n)))
  check(Array.isArray(p.stars) && p.stars.length === 80 && p.stars.every((s) => count(s, 3)))
  check(
    Array.isArray(p.calendar) &&
      p.calendar.length <= 366 &&
      p.calendar.every((d, i) => date(d) && (!i || d > p.calendar[i - 1])),
  )
  check(
    Array.isArray(p.events) &&
      p.events.length <= 100 &&
      p.events.every(
        (e) =>
          typeof e === 'string' &&
          /^\d{4}-\d{2}-\d{2} [a-z-]+ [01]$/.test(e) &&
          date(e.slice(0, 10)) &&
          concepts.some((c) => c === e.split(' ')[1]),
      ),
  )
  check(
    Array.isArray(p.retention) &&
      p.retention.length <= 162 &&
      p.retention.every(
        (item) =>
          typeof item === 'string' && concepts.some((c) => item === c + '-7' || item === c + '-30'),
      ),
  )
  const j = p.journey
  fields(j, [
    'owned',
    'equipped',
    'bonus',
    'daily',
    'missions',
    'weekly',
    'weeks',
    'challenges',
    'survival',
  ])
  check([j.daily, j.weekly, j.missions].every((d) => d === '' || date(d)))
  check([j.bonus, j.weeks, j.challenges].every((n) => count(n)) && count(j.survival, 10))
  for (const list of [j.owned, j.equipped])
    check(
      Array.isArray(list) &&
        new Set(list).size === list.length &&
        list.every((n) => count(n, items.length - 1)),
    )
  check(
    j.equipped.every((n) => j.owned.includes(n)) &&
      new Set(j.equipped.map((n) => items[n].kind)).size === j.equipped.length &&
      coins(p) >= 0,
  )
  check(flags(p.recent))
  fields(p.journal, concepts)
  let attempts = 0,
    correct = 0
  for (const topic of concepts) {
    const skill = p.journal[topic]
    if (skill === undefined) continue
    fields(skill, ['attempts', 'correct', 'stage', 'first', 'last', 'due', 'recent', 'miss'])
    check(skill.first === undefined || date(skill.first))
    check(count(skill.attempts) && skill.attempts > 0 && count(skill.correct, skill.attempts))
    check(flags(skill.recent) && skill.recent.length === Math.min(skill.attempts, 10))
    check(count(skill.stage, intervals.length - 1) && date(skill.last) && date(skill.due))
    if (skill.stage === 0) {
      check(skill.miss && skill.miss.topic === topic)
      validatePrompt(skill.miss)
    } else check(skill.miss === undefined)
    attempts += skill.attempts
    correct += skill.correct
  }
  check(attempts <= p.attempts && correct <= p.correct)
  check(Array.isArray(p.history) && p.history.length <= 35)
  p.history.forEach((d, i) => {
    fields(d, ['date', 'attempts', 'correct', 'reviews'])
    check(
      date(d.date) &&
        (i === 0 || p.history[i - 1].date < d.date) &&
        count(d.attempts) &&
        count(d.correct, d.attempts) &&
        count(d.reviews, d.attempts),
    )
  })
  check(Array.isArray(p.saved) && p.saved.length <= 160)
  p.saved.forEach((item) => validateRound(item, p))
  check(new Set(p.saved.map((s) => runKey(s.run))).size === p.saved.length)
  return p
}
export function backup(p: Progress) {
  return JSON.stringify({ format: 'BitQuest', version: 5, date: day(), profile: validate(p) }, null, 2)
}
export function readBackup(raw: string): { date: string; profile: Progress } {
  check(raw.length <= maxBytes)
  const data = JSON.parse(raw)
  fields(data, ['format', 'version', 'date', 'profile'])
  check(data.format === 'BitQuest' && [1, 2, 3, 4, 5].includes(data.version) && date(data.date))
  return {
    date: data.date,
    profile: validate(
      data.version === 1
        ? legacy(data.profile)
        : data.version <= 4
          ? migrate(data.profile)
          : data.profile,
    ),
  }
}
function legacy(p: Progress) {
  check(
    p &&
      p.records &&
      p.plays &&
      p.journal &&
      p.history &&
      p.saved &&
      p.today &&
      p.recent &&
      count(p.completed, 100),
  )
  return migrate(p)
}
export const localStore: ProgressStore = {
  load() {
    const raw = localStorage.getItem(storageKey)
    if (raw === null) return initial()
    const p = JSON.parse(raw)
    check(p?.recent && p.records && p.plays && p.today && count(p.completed, 100))
    return refresh(validate(migrate(p)))
  },
  save(p) {
    localStorage.setItem(storageKey, JSON.stringify(p))
  },
}
