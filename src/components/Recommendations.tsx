import type { Recommendation } from '../engine/recommend.ts'
import type { Champion } from '../types.ts'
import { ChampionIcon } from './ChampionIcon.tsx'

type Props = {
  items: Recommendation[]
  byId: Map<string, Champion>
  version: string
  onInspect: (championId: string) => void
}

export function Recommendations({ items, byId, version, onInspect }: Props) {
  if (items.length === 0) {
    return <p className="muted">Añade campeones a tu lista en Ajustes para ver sugerencias.</p>
  }

  return (
    <section aria-label="Campeones sugeridos">
      <h2>Sugerencias (Top {items.length})</h2>
      <div className="rec-list">
        {items.map((r, idx) => {
          const champ = byId.get(r.championId)
          if (!champ) return null
          return (
            <article key={r.championId} className="card rec-card">
              <div className="rec-head">
                <span className="rec-rank">#{idx + 1}</span>
                <ChampionIcon champion={champ} version={version} size={48} />
                <div className="rec-title">
                  <strong>{champ.name}</strong>
                  <div className="badges">
                    <span className="badge score">{r.total}/100</span>
                    {r.sample && (
                      <span className="badge">
                        {(r.sample.winrate * 100).toFixed(1)}% ({r.sample.games} partidas)
                      </span>
                    )}
                    {r.outOfRole && <span className="badge warn">Otro rol</span>}
                    {r.pendingReview && <span className="badge muted-badge">Por revisar</span>}
                  </div>
                </div>
              </div>
              <ul className="reasons">
                {r.reasons.map((reason, i) => (
                  <li key={i}>{reason}</li>
                ))}
              </ul>
              <button className="btn small" onClick={() => onInspect(r.championId)}>
                Ver runas, build y plan
              </button>
            </article>
          )
        })}
      </div>
    </section>
  )
}
