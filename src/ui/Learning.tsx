import { ChevronRight, GraduationCap, Medal, Check } from 'lucide-react'
import { useApp, Meter } from './context'
import { ranks, rankIndex, thresholds } from '../core/progress'
import { advice, report } from '../classroom/report'
import { objective } from '../core/academy'
export function ProgressLine() {
  const { p, t, l, go } = useApp()
  return (
    <div className="learningLine card">
      <button onClick={() => go('profile')}>
        <Medal />
        <span>
          <b>{ranks(l)[rankIndex(p.xp)]}</b>
          <small>
            {p.completed}/100 {t('etapas', 'stages')} · {p.xp} XP
          </small>
        </span>
        <ChevronRight size={17} />
      </button>
      <button onClick={() => go('classroom')}>
        <GraduationCap />
        {t('Mi aula', 'Classroom')}
      </button>
    </div>
  )
}
export function Passport() {
  const { p, t, l, go } = useApp()
  const current = rankIndex(p.xp)
  const next = advice(report(p, 'bit'), l)
  return (
    <section className="card pad stack passport">
      <h2>
        <Medal />
        {t('Mis rangos', 'My ranks')}
      </h2>
      <div className="rankSteps">
        {ranks(l).map((rank, i) => (
          <div key={rank} className={i <= current ? 'obtained' : ''}>
            <small>
              {i <= current ? <Check size={16} /> : null}
              {thresholds[i]} XP
            </small>
            <b>{rank}</b>
          </div>
        ))}
      </div>
      <p>
        {current < 7
          ? thresholds[current + 1] -
            p.xp +
            ' XP ' +
            t('para ser ', 'to reach ') +
            ranks(l)[current + 1]
          : t('Rango máximo conseguido', 'Highest rank earned')}
      </p>
      <Meter value={p.completed} max={100} />
      <b>
        {p.completed}/100 · {objective(l, p.completed)}
      </b>
      {next !== objective(l, p.completed) && (
        <button className="link" onClick={() => go('review')}>
          {next} <ChevronRight />
        </button>
      )}
      <small>
        {t(
          'Los XP muestran práctica. Cada mundo se supera con 4 de 5 aciertos al primer intento. Para afianzar un concepto, alcanza el tercer intervalo de repaso con al menos cinco intentos y un 80 % de aciertos recientes.',
          'XP tracks practice. Clear each world with 4 out of 5 first tries. Consolidate a skill by reaching the third review interval with at least five attempts and 80% recent accuracy.',
        )}
      </small>
    </section>
  )
}
