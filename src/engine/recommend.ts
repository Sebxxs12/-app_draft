import { poolForRole, type Settings } from '../settings/settings.ts'
import type { Role } from '../types.ts'
import { LANE_ORDER, type Draft } from '../draft/draft.ts'
import type { Attributes } from './attributes.ts'
import { MIN_SAMPLE, WEIGHTS, WEIGHTS_WITH_STATS, type Weights } from './weights.ts'

export type StatsFile = {
  patch: string | null
  generatedAt: string | null
  champions: Record<string, Partial<Record<Role, { games: number; wins: number }>>>
}

export type Parts = { need: number; counter: number; mastery: number; lane: number; stats: number | null }

export type Recommendation = {
  championId: string
  total: number // 0-100
  parts: Parts
  reasons: string[]
  pendingReview: boolean
  outOfRole: boolean
  sample?: { games: number; winrate: number }
}

export type EngineInput = {
  role: Role
  draft: Draft
  settings: Settings
  /** Devuelve los atributos de un campeon (o undefined si se desconoce). */
  attrOf: (championId: string) => Attributes | undefined
  nameOf?: (championId: string) => string
  stats?: StatsFile | null
  weights?: Weights
  limit?: number
}

const clamp01 = (n: number) => Math.max(0, Math.min(1, n))
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)

function damageShare(list: Attributes[]) {
  let magic = 0
  let physical = 0
  for (const a of list) {
    if (a.damage === 'magic') magic += 1
    else if (a.damage === 'physical') physical += 1
    else {
      magic += 0.5
      physical += 0.5
    }
  }
  const total = magic + physical
  return { magic: total ? magic / total : 0.5, physical: total ? physical / total : 0.5, total }
}

export function needScore(cand: Attributes, allies: Attributes[]): { score: number; reasons: string[] } {
  const reasons: string[] = []
  if (allies.length === 0) return { score: 0.5, reasons }
  const comps: { need: number; fit: number; reason: string }[] = []

  const frontline = sum(allies.map((a) => a.tank + a.initiation))
  comps.push({
    need: clamp01((4 - frontline) / 4),
    fit: clamp01((cand.tank + cand.initiation) / 5),
    reason: 'a tu equipo le falta resistencia e iniciación y aporta ambas',
  })

  const control = sum(allies.map((a) => a.control))
  comps.push({
    need: clamp01((4 - control) / 4),
    fit: clamp01(cand.control / 3),
    reason: 'a tu equipo le falta control de masas y aporta bastante',
  })

  const { magic, physical, total } = damageShare(allies)
  if (total >= 2) {
    const needMagic = clamp01((0.35 - magic) / 0.35)
    const needPhys = clamp01((0.35 - physical) / 0.35)
    const candMagic = cand.damage === 'magic' ? 1 : cand.damage === 'mixed' ? 0.5 : 0
    const candPhys = cand.damage === 'physical' ? 1 : cand.damage === 'mixed' ? 0.5 : 0
    comps.push({
      need: needMagic,
      fit: candMagic,
      reason: 'tu equipo casi no tiene daño mágico y aporta ese tipo de daño',
    })
    comps.push({
      need: needPhys,
      fit: candPhys,
      reason: 'tu equipo casi no tiene daño físico y aporta ese tipo de daño',
    })
  }

  const totalNeed = sum(comps.map((c) => c.need))
  if (totalNeed < 0.05) return { score: 0.5, reasons }
  const score = sum(comps.map((c) => c.need * c.fit)) / totalNeed
  for (const c of comps) if (c.need >= 0.25 && c.fit >= 0.5) reasons.push(c.reason)
  return { score: clamp01(score), reasons }
}

export function counterScore(cand: Attributes, enemies: Attributes[]): { score: number; reasons: string[] } {
  const reasons: string[] = []
  if (enemies.length === 0) return { score: 0.5, reasons }
  const comps: { rel: number; fit: number; reason: string }[] = []

  comps.push({
    rel: clamp01(sum(enemies.map((e) => e.healing)) / 4),
    fit: cand.antiHeal ? 1 : 0.4,
    reason: 'el rival tiene mucha curación y su kit aplica heridas graves',
  })
  const tanks = enemies.filter((e) => e.tank >= 2).length
  comps.push({
    rel: clamp01(tanks / 2),
    fit: cand.shred / 3,
    reason: 'el rival tiene varios tanques y hace buen daño contra ellos',
  })
  const assassins = enemies.filter((e) => e.assassin).length
  comps.push({
    rel: clamp01(assassins / 2),
    fit: clamp01((cand.tank + cand.control) / 4),
    reason: 'el rival tiene asesinos y aguanta o frena bien sus entradas',
  })
  const ranged = enemies.filter((e) => e.ranged).length
  comps.push({
    rel: clamp01(ranged / 3),
    fit: cand.mobility / 3,
    reason: 'el rival tiene mucho alcance y su movilidad ayuda a acercarse',
  })

  const rel = sum(comps.map((c) => c.rel))
  if (rel < 0.05) return { score: 0.5, reasons }
  const score = sum(comps.map((c) => c.rel * c.fit)) / rel
  for (const c of comps) if (c.rel >= 0.5 && c.fit >= 0.6) reasons.push(c.reason)
  return { score: clamp01(score), reasons }
}

export function laneScore(cand: Attributes, rival: Attributes | undefined): { score: number; reasons: string[] } {
  const reasons: string[] = []
  if (!rival) return { score: 0.5, reasons }
  let s = 0.5
  if (cand.ranged && !rival.ranged) {
    s += 0.2
    reasons.push('tiene más alcance que su rival de línea')
  } else if (!cand.ranged && rival.ranged) s -= 0.15
  const order = { early: 0, mid: 1, late: 2 } as const
  const diff = order[rival.power] - order[cand.power]
  if (diff > 0) {
    s += 0.15
    reasons.push('es más fuerte que su rival en la fase inicial')
  } else if (diff < 0) s -= 0.1
  return { score: clamp01(s), reasons }
}

function statsScore(
  stats: StatsFile | null | undefined,
  championId: string,
  role: Role,
): { score: number; sample: { games: number; winrate: number } } | null {
  const e = stats?.champions[championId]?.[role]
  if (!e || e.games < MIN_SAMPLE) return null
  const winrate = e.wins / e.games
  return { score: clamp01(0.5 + (winrate - 0.5) * 5), sample: { games: e.games, winrate } }
}

export function recommend(input: EngineInput): Recommendation[] {
  const { role, draft, settings, attrOf } = input
  const laneIdx = LANE_ORDER.indexOf(role)
  const used = new Set([...draft.ally, ...draft.enemy, ...draft.bans].filter((x): x is string => !!x))
  const myPick = draft.ally[laneIdx]
  if (myPick) used.delete(myPick)

  const attrs = (ids: (string | null)[]) =>
    ids.filter((x): x is string => !!x).map(attrOf).filter((a): a is Attributes => !!a)
  const allies = attrs(draft.ally.filter((_, i) => i !== laneIdx))
  const enemies = attrs(draft.enemy)
  const rivalId = draft.enemy[laneIdx]
  const rival = rivalId ? attrOf(rivalId) : undefined

  const roleIds = poolForRole(settings, role)
  let ids = roleIds
  if (ids.length < 3) {
    const rest = Object.keys(settings.pool)
      .filter((id) => !ids.includes(id))
      .sort((a, b) => settings.pool[b] - settings.pool[a])
    ids = [...ids, ...rest]
  }
  ids = ids.filter((id) => !used.has(id) && attrOf(id))

  const results: Recommendation[] = ids.map((id) => {
    const cand = attrOf(id)!
    const need = needScore(cand, allies)
    const counter = counterScore(cand, enemies)
    const lane = laneScore(cand, rival)
    const mastery = clamp01((settings.pool[id] ?? 1) / 5)
    const st = statsScore(input.stats, id, role)
    const w = input.weights ?? (st ? WEIGHTS_WITH_STATS : WEIGHTS)
    const parts: Parts = { need: need.score, counter: counter.score, mastery, lane: lane.score, stats: st?.score ?? null }
    const total =
      w.need * parts.need + w.counter * parts.counter + w.mastery * parts.mastery + w.lane * parts.lane + w.stats * (parts.stats ?? 0)
    const reasons = [...need.reasons, ...counter.reasons, ...lane.reasons]
    const name = input.nameOf?.(id) ?? id
    if (mastery >= 0.8) reasons.push(`lo dominas bien (${settings.pool[id]}/5)`)
    if (st) reasons.push(`${(st.sample.winrate * 100).toFixed(1)}% de victorias en ${st.sample.games} partidas`)
    if (reasons.length === 0) reasons.push(`opción sólida para tu lista (${name}), sin necesidades fuertes del draft`)
    return {
      championId: id,
      total: Math.round(total * 10) / 10,
      parts,
      reasons,
      pendingReview: !cand.reviewed,
      outOfRole: !roleIds.includes(id),
      sample: st?.sample,
    }
  })
  // Los campeones que juegas en ese rol van siempre antes que los de otros roles.
  return results
    .sort((a, b) => Number(a.outOfRole) - Number(b.outOfRole) || b.total - a.total)
    .slice(0, input.limit ?? 3)
}
