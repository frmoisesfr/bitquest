import { consolidated, ratio, type Skill } from './review'
import { trans, type Lang } from './engine'
export function competence(s?: Skill) {
  if (!s) return 0
  if (s.miss || (s.recent.length >= 3 && ratio(s.recent) < 0.6)) return 1
  if (!consolidated(s)) return 2
  return s.stage >= 4 && s.recent.length >= 8 && ratio(s.recent) >= 0.9 ? 4 : 3
}
export function bands(l: Lang) {
  const t = trans(l)
  return [
    t('Sin explorar', 'Unexplored'),
    t('Necesita refuerzo', 'Needs support'),
    t('En aprendizaje', 'Learning'),
    t('Consolidado', 'Consolidated'),
    t('Dominio avanzado', 'Advanced mastery'),
  ]
}
