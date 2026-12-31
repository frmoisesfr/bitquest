import { gameName, nextPrompt, worlds, type Run } from './academy'
import { conceptName, type Prompt } from './concepts'
import { trans, type Lang } from './engine'
import { day, difficultyFor, reviewName, type Journal } from './review'
export type Feedback = 'again' | 'yes' | 'no' | 'retry' | 'solved' | ''
export type Checkpoint = {
  run: Run
  prompts: Prompt[]
  deck?: number[]
  marks: boolean[]
  feedback: Feedback
}
export function runKey(r: Run): string {
  if (r.mode === 'review') return r.kind === 'focus' ? 'focus-' + r.topics[0] : 'review-' + r.kind
  if (r.mode === 'game') return 'game-' + r.game
  return r.mode + '-' + r.world + '-' + r.unit
}
export function roundName(r: Run, l: Lang) {
  const t = trans(l)
  if (r.mode === 'review')
    return r.kind === 'focus' ? conceptName(r.topics[0], l) : reviewName(r.kind, l)
  if (r.mode === 'game') return gameName(r.game, l)
  return (
    worlds[r.world] +
    ' · ' +
    (r.mode === 'exam'
      ? t('Desafío final', 'Final challenge')
      : r.mode === 'practice'
        ? t('Práctica libre', 'Free practice')
        : t('Lección ', 'Lesson ') + (r.unit + 1))
  )
}
export const isTimed = (r: Run) => r.mode === 'game' && r.game === 2
export const rain = (r: Run) => r.mode === 'game' && r.game === 5
export const memoryBase = [2, 16, 8]
function pair(deck: number[], i: number, journal: Journal): Prompt {
  const topic = (['bin-dec', 'hex-dec', 'oct-dec'] as const)[i % 3]
  return {
    topic,
    level: difficultyFor(journal[topic]),
    value: deck[i].toString(memoryBase[i % 3]).toUpperCase(),
  }
}
export function firstRound(run: Run, journal: Journal): Checkpoint {
  if (run.mode === 'game' && run.game === 10) run = { ...run, stamp: day() }
  if (run.mode === 'game' && run.game === 6) {
    const deck: number[] = []
    for (let i = 0; i < 6; i++) {
      const level = difficultyFor(journal[(['bin-dec', 'hex-dec', 'oct-dec'] as const)[i % 3]])
      let n = 1 + Math.floor(Math.random() * (2 ** (4 + level) - 1))
      while (deck.includes(n)) n = (n % (2 ** (4 + level) - 1)) + 1
      deck.push(n)
    }
    return { run, deck, prompts: [pair(deck, 0, journal)], marks: [], feedback: '' }
  }

  return { run, prompts: [nextPrompt(run, 0, journal, [])], marks: [], feedback: '' }
}
export function nextStep(current: Checkpoint, journal: Journal): Checkpoint {
  const { run, prompts } = current
  return {
    ...current,
    prompts: [
      ...prompts,
      current.deck
        ? pair(current.deck, prompts.length, journal)
        : nextPrompt(run, prompts.length, journal, prompts),
    ],
    feedback: '',
  }
}
export const answered = (state: Checkpoint) => state.prompts.length === state.marks.length
export function mark(current: Checkpoint, correct: boolean): Checkpoint {
  if (answered(current)) {
    return { ...current, feedback: correct ? 'solved' : 'retry' }
  }
  return { ...current, marks: [...current.marks, correct], feedback: correct ? 'yes' : 'no' }
}
