import { useState } from 'react'
import { removeFromPool, setMastery, toggleChampionRole, type Settings } from '../settings/settings.ts'
import type { GameData } from '../types.ts'
import { ROLES, ROLE_LABEL } from '../types.ts'
import { ChampionIcon } from './ChampionIcon.tsx'
import { ChampionPicker } from './ChampionPicker.tsx'

type Props = { data: GameData; settings: Settings; onChange: (s: Settings) => void }

export function SettingsScreen({ data, settings, onChange }: Props) {
  const [adding, setAdding] = useState(false)
  const byId = new Map(data.champions.map((c) => [c.id, c]))
  const ids = Object.keys(settings.pool).filter((id) => byId.has(id))

  return (
    <section>
      <h2>Tu rol</h2>
      <div className="chips">
        {ROLES.map((r) => (
          <button
            key={r}
            className={`chip ${settings.role === r ? 'on' : ''}`}
            onClick={() => onChange({ ...settings, role: r })}
          >
            {ROLE_LABEL[r]}
          </button>
        ))}
      </div>
      <h2>Tu lista de campeones</h2>
      <p className="muted">Dominio: 1 = poco, 5 = muy cómodo.</p>
      {ids.map((id) => {
        const c = byId.get(id)!
        return (
          <div className="pool-row" key={id}>
            <ChampionIcon champion={c} version={data.meta.version} size={44} />
            <div className="pool-main">
              <b>{c.name}</b>
              <div className="stars" role="group" aria-label={`Dominio de ${c.name}`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    className={`star ${n <= settings.pool[id] ? 'on' : ''}`}
                    aria-label={`${n}`}
                    onClick={() => onChange(setMastery(settings, id, n))}
                  >
                    ★
                  </button>
                ))}
              </div>
              <div className="role-tags" role="group" aria-label={`Roles de ${c.name}`}>
                {ROLES.map((r) => (
                  <button
                    key={r}
                    className={`tag ${(settings.roles[id] ?? []).includes(r) ? 'on' : ''}`}
                    onClick={() => onChange(toggleChampionRole(settings, id, r))}
                  >
                    {ROLE_LABEL[r]}
                  </button>
                ))}
              </div>
            </div>
            <button className="btn small danger" onClick={() => onChange(removeFromPool(settings, id))}>
              Quitar
            </button>
          </div>
        )
      })}
      <button className="btn" onClick={() => setAdding(true)}>+ Añadir campeón</button>
      <p className="muted">Datos del parche {data.meta.version}.</p>
      {adding && (
        <ChampionPicker
          title="Añadir a tu lista"
          champions={data.champions}
          version={data.meta.version}
          pool={{}}
          used={new Set(ids)}
          current={null}
          onPick={(id) => {
            if (id) onChange(setMastery(settings, id, 3))
            setAdding(false)
          }}
          onClose={() => setAdding(false)}
        />
      )}
    </section>
  )
}