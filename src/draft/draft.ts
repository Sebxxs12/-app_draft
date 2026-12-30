import type { Role } from '../types.ts'

export type Side = 'ally' | 'enemy' | 'ban'
export type SlotRef = { side: Side; index: number }
export type Draft = {
  ally: (string | null)[]
  enemy: (string | null)[]
  bans: (string | null)[]
}

/** Orden de las lineas en los slots de aliados y enemigos. */
export const LANE_ORDER: Role[] = ['top', 'jungle', 'mid', 'adc', 'support']
export const BAN_COUNT = 10

export const emptyDraft = (): Draft => ({
  ally: Array(5).fill(null),
  enemy: Array(5).fill(null),
  bans: Array(BAN_COUNT).fill(null),
})

/** Pone (o quita con null) un campeon en un slot. Un campeon no puede estar en dos slots. */
export function setSlot(draft: Draft, slot: SlotRef, championId: string | null): Draft {
  const clean = (list: (string | null)[]) =>
    list.map((c) => (championId !== null && c === championId ? null : c))
  const next: Draft = { ally: clean(draft.ally), enemy: clean(draft.enemy), bans: clean(draft.bans) }
  const target = [...next[slotKey(slot.side)]]
  target[slot.index] = championId
  return { ...next, [slotKey(slot.side)]: target }
}

const slotKey = (side: Side): keyof Draft =>
  side === 'ally' ? 'ally' : side === 'enemy' ? 'enemy' : 'bans'

export const usedChampions = (d: Draft): Set<string> =>
  new Set([...d.ally, ...d.enemy, ...d.bans].filter((c): c is string => c !== null))

export const filledCount = (d: Draft) => usedChampions(d).size
export const isTeamComplete = (d: Draft) => d.ally.every(Boolean) && d.enemy.every(Boolean)