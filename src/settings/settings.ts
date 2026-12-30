import type { Role } from '../types.ts'
import { ROLES } from '../types.ts'

export type Settings = {
  role: Role
  /** championId -> dominio de 1 (poco) a 5 (muy comodo) */
  pool: Record<string, number>
  /** championId -> roles que juegas con el (el principal va primero) */
  roles: Record<string, Role[]>
}

const KEY = 'draft-lol-settings-v2'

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
  roles: {
    Gwen: ['jungle', 'mid', 'top'],
    Kayn: ['jungle'],
    Briar: ['jungle'],
    Shyvana: ['jungle'],
    Lux: ['support', 'mid'],
    Morgana: ['support'],
    XinZhao: ['jungle', 'mid'],
    Chogath: ['jungle'],
    MasterYi: ['jungle'],
    Mordekaiser: ['top', 'jungle'],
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
  const roles: Record<string, Role[]> = {}
  if (r.roles && typeof r.roles === 'object') {
    for (const [id, v] of Object.entries(r.roles)) {
      if (!(id in pool) || !Array.isArray(v)) continue
      const valid = [...new Set(v)].filter((x): x is Role => ROLES.includes(x as Role))
      if (valid.length) roles[id] = valid
    }
  } else if (!r.pool) {
    Object.assign(roles, structuredClone(DEFAULT_SETTINGS.roles))
  }
  return { role, pool, roles }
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
  const roles = { ...s.roles }
  delete pool[id]
  delete roles[id]
  return { ...s, pool, roles }
}

/** Activa o desactiva un rol de un campeon; el primero activado queda como principal. */
export function toggleChampionRole(s: Settings, id: string, role: Role): Settings {
  const cur = s.roles[id] ?? []
  const next = cur.includes(role) ? cur.filter((r) => r !== role) : [...cur, role]
  return { ...s, roles: { ...s.roles, [id]: next } }
}

/** Campeones de tu lista que juegas en un rol, de mas a menos dominio. */
export function poolForRole(s: Settings, role: Role): string[] {
  return Object.keys(s.pool)
    .filter((id) => (s.roles[id] ?? []).includes(role))
    .sort((a, b) => s.pool[b] - s.pool[a])
}