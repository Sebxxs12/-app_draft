import type { Role } from '../types.ts'
import { ROLES } from '../types.ts'

export type Settings = {
  role: Role
  /** championId -> dominio de 1 (poco) a 5 (muy comodo) */
  pool: Record<string, number>
}

const KEY = 'draft-lol-settings-v1'

/**
 * Lista inicial segun la captura del usuario. Dominio por partidas jugadas:
 * >=100 -> 5, 50-99 -> 4, 30-49 -> 3, <30 -> 2.
 */
export const DEFAULT_SETTINGS: Settings = {
  role: 'jungle',
  pool: {
    Gwen: 5,
    Kayn: 4,
    Briar: 4,
    Shyvana: 4,
    Lux: 4,
    Morgana: 3,
    XinZhao: 3,
    Chogath: 3,
    MasterYi: 2,
    Mordekaiser: 2,
  },
}

export function sanitize(raw: unknown): Settings {
  const r = (raw ?? {}) as Partial<Settings>
  const role = ROLES.includes(r.role as Role) ? (r.role as Role) : DEFAULT_SETTINGS.role
  const pool: Record<string, number> = {}
  if (r.pool && typeof r.pool === 'object') {
    for (const [id, v] of Object.entries(r.pool)) {
      if (typeof v === 'number' && v >= 1 && v <= 5) pool[id] = Math.round(v)
    }
  } else {
    Object.assign(pool, DEFAULT_SETTINGS.pool)
  }
  return { role, pool }
}

export function loadSettings(storage: Pick<Storage, 'getItem'> = localStorage): Settings {
  try {
    const text = storage.getItem(KEY)
    return text ? sanitize(JSON.parse(text)) : structuredClone(DEFAULT_SETTINGS)
  } catch {
    return structuredClone(DEFAULT_SETTINGS)
  }
}

export function saveSettings(s: Settings, storage: Pick<Storage, 'setItem'> = localStorage) {
  storage.setItem(KEY, JSON.stringify(s))
}

export const setMastery = (s: Settings, id: string, level: number): Settings => ({
  ...s,
  pool: { ...s.pool, [id]: level },
})

export function removeFromPool(s: Settings, id: string): Settings {
  const pool = { ...s.pool }
  delete pool[id]
  return { ...s, pool }
}