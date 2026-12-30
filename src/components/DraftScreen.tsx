import { useState } from 'react'
import type { Draft, SlotRef } from '../draft/draft.ts'
import { LANE_ORDER, setSlot, usedChampions } from '../draft/draft.ts'
import type { Recommendation } from '../engine/recommend.ts'
import { poolForRole, type Settings } from '../settings/settings.ts'
import type { GameData } from '../types.ts'
import { ROLE_LABEL } from '../types.ts'
import { ChampionIcon } from './ChampionIcon.tsx'
import { ChampionPicker } from './ChampionPicker.tsx'
import { Recommendations } from './Recommendations.tsx'

const rolePool = (s: Settings, index: number): Record<string, number> => {
  const role = LANE_ORDER[index]
  return Object.fromEntries(poolForRole(s, role).map((id) => [id, s.pool[id]]))
}

type Props = {
  data: GameData
  settings: Settings
  draft: Draft
  recommendations: Recommendation[]
  onChange: (d: Draft) => void
  onInspect: (championId: string) => void
}

export function DraftScreen({ data, settings, draft, recommendations, onChange, onInspect }: Props) {
  const [open, setOpen] = useState<SlotRef | null>(null)
  const byId = new Map(data.champions.map((c) => [c.id, c]))
  const version = data.meta.version

  const slot = (ref: SlotRef, label: string, mine = false) => {
    const id = draft[ref.side === 'ban' ? 'bans' : ref.side][ref.index]
    const champ = id ? byId.get(id) : undefined
    return (
      <button
        key={`${ref.side}${ref.index}`}
        className={`slot ${ref.side} ${mine ? 'mine' : ''} ${champ ? 'filled' : ''}`}
        onClick={() => setOpen(ref)}
        aria-label={`${label}: ${champ?.name ?? 'vacío'}`}
      >
        {champ ? <ChampionIcon champion={champ} version={version} size={44} /> : <span className="plus">+</span>}
        <span className="slot-label">{champ ? champ.name : label}</span>
      </button>
    )
  }

  const titleFor = (r: SlotRef) =>
    r.side === 'ban' ? `Ban ${r.index + 1}` : `${r.side === 'ally' ? 'Aliado' : 'Enemigo'} · ${ROLE_LABEL[LANE_ORDER[r.index]]}`

  return (
    <section>
      <p className="muted">Tu rol: <b>{ROLE_LABEL[settings.role]}</b></p>
      <div className="teams">
        <div>
          <h2 className="ally-title">Aliados</h2>
          {LANE_ORDER.map((r, i) => slot({ side: 'ally', index: i }, ROLE_LABEL[r], r === settings.role))}
        </div>
        <div>
          <h2 className="enemy-title">Enemigos</h2>
          {LANE_ORDER.map((r, i) => slot({ side: 'enemy', index: i }, ROLE_LABEL[r]))}
        </div>
      </div>
      <h2>Bans</h2>
      <div className="bans">{draft.bans.map((_, i) => slot({ side: 'ban', index: i }, `Ban ${i + 1}`))}</div>
      <Recommendations items={recommendations} byId={byId} version={version} onInspect={onInspect} />
      <button className="btn danger" onClick={() => confirm('¿Reiniciar el draft?') && onChange({ ally: Array(5).fill(null), enemy: Array(5).fill(null), bans: Array(10).fill(null) })}>
        Reiniciar draft
      </button>
      {open && (
        <ChampionPicker
          title={titleFor(open)}
          champions={data.champions}
          version={version}
          pool={open.side === 'ally' ? rolePool(settings, open.index) : {}}
          used={usedChampions(draft)}
          current={draft[open.side === 'ban' ? 'bans' : open.side][open.index]}
          onPick={(id) => {
            onChange(setSlot(draft, open, id))
            setOpen(null)
          }}
          onClose={() => setOpen(null)}
        />
      )}
    </section>
  )
}