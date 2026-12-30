import { itemImageUrl, runeImageUrl, spellImageUrl } from '../data/ddragon.ts'
import { LANE_ORDER, type Draft } from '../draft/draft.ts'
import { getAttributes } from '../engine/attributes.ts'
import { adviseBuild } from '../engine/builds.ts'
import { buildPlan } from '../engine/plan.ts'
import type { Recommendation } from '../engine/recommend.ts'
import type { Settings } from '../settings/settings.ts'
import type { Champion, GameData, Item, RuneTree, Spell } from '../types.ts'
import { ROLE_LABEL } from '../types.ts'
import { ChampionIcon } from './ChampionIcon.tsx'

type Props = {
  data: GameData
  settings: Settings
  draft: Draft
  recommendations: Recommendation[]
  selectedId: string | null
  onSelect: (id: string) => void
}

function findRune(trees: RuneTree[], treeKey: string, keystoneKey: string) {
  const tree = trees.find((t) => t.key === treeKey)
  const keystone = tree?.slots[0]?.find((r) => r.key === keystoneKey)
  return { tree, keystone }
}

export function PlanScreen({ data, settings, draft, recommendations, selectedId, onSelect }: Props) {
  const byId = new Map<string, Champion>(data.champions.map((c) => [c.id, c]))
  const itemById = new Map<number, Item>(data.items.map((i) => [Number(i.id), i]))
  const spellById = new Map<string, Spell>(data.spells.map((s) => [s.id, s]))
  const version = data.meta.version

  const laneIdx = LANE_ORDER.indexOf(settings.role)
  const myPick = draft.ally[laneIdx]

  const quickChoices = [
    ...(myPick ? [myPick] : []),
    ...recommendations.map((r) => r.championId).filter((id) => id !== myPick),
  ]

  const activeId =
    (selectedId && byId.has(selectedId) ? selectedId : null) ??
    myPick ??
    recommendations[0]?.championId ??
    null
  const champ = activeId ? byId.get(activeId) : undefined

  if (!champ) {
    return <p className="muted">Elige un campeón o configura tu lista en Ajustes para ver su build y plan.</p>
  }

  const named = (ids: (string | null)[]) =>
    ids
      .filter((id): id is string => !!id)
      .map((id) => byId.get(id))
      .filter((c): c is Champion => !!c)
      .map((c) => ({ name: c.name, attrs: getAttributes(c) }))

  const allies = named(draft.ally.filter((_, i) => i !== laneIdx))
  const enemies = named(draft.enemy)
  const rivalId = draft.enemy[laneIdx]
  const rivalChamp = rivalId ? byId.get(rivalId) : undefined

  const myAttrs = getAttributes(champ)
  const build = adviseBuild(champ.id, myAttrs, enemies)
  const plan = buildPlan({
    role: settings.role,
    me: { name: champ.name, attrs: myAttrs },
    allies,
    enemies,
    rival: rivalChamp ? { name: rivalChamp.name, attrs: getAttributes(rivalChamp) } : undefined,
  })

  const renderItem = (id: number) => {
    const it = itemById.get(id)
    if (!it) return null
    return (
      <div key={id} className="item-chip">
        <img src={itemImageUrl(version, it.image)} alt={it.name} width={36} height={36} loading="lazy" />
        <span>{it.name}</span>
      </div>
    )
  }

  return (
    <section aria-label="Build y plan de partida">
      {quickChoices.length > 1 && (
        <div className="chips" role="group" aria-label="Cambiar campeón del plan">
          {quickChoices.map((id) => {
            const c = byId.get(id)
            if (!c) return null
            return (
              <button key={id} className={`chip ${id === champ.id ? 'on' : ''}`} onClick={() => onSelect(id)}>
                {c.name}
              </button>
            )
          })}
        </div>
      )}

      <div className="plan-hero card">
        <ChampionIcon champion={champ} version={version} size={56} />
        <div>
          <strong>{champ.name}</strong>
          <p className="muted">
            {ROLE_LABEL[settings.role]} · Sugerencias previas a la partida (no órdenes en vivo)
          </p>
        </div>
      </div>

      {build ? (
        <>
          <h2>Hechizos</h2>
          <div className="spell-options">
            {build.spells.map((pair, idx) => (
              <div key={idx} className="card spell-pair">
                <span className="muted">Opción {idx + 1}</span>
                <div className="row-wrap">
                  {pair.map((sid) => {
                    const sp = spellById.get(sid)
                    if (!sp) return null
                    return (
                      <div key={sid} className="item-chip">
                        <img src={spellImageUrl(version, sp.image)} alt={sp.name} width={32} height={32} loading="lazy" />
                        <span>{sp.name}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>

          <h2>Runas (opciones)</h2>
          <div className="stack">
            {build.runes.map((r, idx) => {
              const { tree, keystone } = findRune(data.runes, r.tree, r.keystone)
              const sec = data.runes.find((t) => t.key === r.secondary)
              return (
                <article key={idx} className="card">
                  <div className="rune-head">
                    {keystone && (
                      <img src={runeImageUrl(keystone.icon)} alt={keystone.name} width={36} height={36} loading="lazy" />
                    )}
                    <div>
                      <strong>
                        {r.label}: {keystone?.name ?? r.keystone}
                      </strong>
                      <div className="muted">
                        {tree?.name ?? r.tree} + {sec?.name ?? r.secondary}
                      </div>
                    </div>
                  </div>
                  <p className="small-text">{r.why}</p>
                </article>
              )
            })}
          </div>

          <h2>Build base y botas</h2>
          <div className="card">
            <div className="row-wrap">
              {build.core.map(renderItem)}
              {renderItem(build.boots)}
            </div>
          </div>

          <h2>Alternativas situacionales</h2>
          {build.situational.length > 0 ? (
            <div className="stack">
              {build.situational.map((s) => {
                const it = itemById.get(s.itemId)
                return (
                  <article key={s.itemId} className="card sit-row">
                    {it && <img src={itemImageUrl(version, it.image)} alt={it.name} width={40} height={40} loading="lazy" />}
                    <div>
                      <strong>{it?.name ?? s.itemId}</strong>
                      <p className="small-text">{s.why}</p>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            <p className="muted">
              {enemies.length === 0
                ? 'Marca rivales en el Draft para ver objetos situacionales.'
                : 'Sin disparadores fuertes contra esta composición: mantén tu build base.'}
            </p>
          )}
        </>
      ) : (
        <p className="muted">Aún no hay build cargada para {champ.name}; revisa el plan general abajo.</p>
      )}

      <h2>Plan de partida</h2>
      <div className="plan-grid">
        {Object.values(plan).map((b) => (
          <article key={b.title} className="card">
            <h3>{b.title}</h3>
            <p className="small-text">{b.text}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
