import type { Champion, Role } from '../types.ts'

export type Damage = 'physical' | 'magic' | 'mixed'
export type Power = 'early' | 'mid' | 'late'
export type Level = 0 | 1 | 2 | 3

export type Attributes = {
  roles: Role[]
  damage: Damage
  ranged: boolean
  tank: Level // resistencia
  initiation: Level
  control: Level // control de masas
  healing: Level // curacion / sustain propio o de equipo
  mobility: Level
  power: Power // momento fuerte
  shred: Level // capacidad de enfrentar tanques (dano %vida, verdadero, penetracion)
  antiHeal: boolean // aplica heridas graves en su kit
  assassin: boolean
  /** true cuando el jugador ya reviso y aprobo estos valores. */
  reviewed: boolean
  source: 'manual' | 'derived'
}

type Opts = { antiHeal?: boolean; assassin?: boolean }

function A(
  roles: Role[],
  damage: Damage,
  reach: 'm' | 'r',
  tank: Level,
  initiation: Level,
  control: Level,
  healing: Level,
  mobility: Level,
  power: Power,
  shred: Level,
  o: Opts = {},
): Attributes {
  return {
    roles,
    damage,
    ranged: reach === 'r',
    tank,
    initiation,
    control,
    healing,
    mobility,
    power,
    shred,
    antiHeal: !!o.antiHeal,
    assassin: !!o.assassin,
    reviewed: false, // TODO(jugador): cambiar a true tras revisar cada campeon
    source: 'manual',
  }
}

/**
 * Atributos tacticos escritos a mano. TODOS estan "por revisar": son una primera
 * estimacion y el criterio de juego final es del jugador (ver docs/atributos-por-revisar.md).
 * Escala 0-3 en los niveles.
 */
export const MANUAL_ATTRIBUTES: Record<string, Attributes> = {
  // --- Tu lista ---
  Gwen: A(['jungle', 'mid', 'top'], 'magic', 'm', 1, 1, 1, 2, 1, 'late', 3),
  Kayn: A(['jungle'], 'physical', 'm', 1, 2, 1, 1, 3, 'mid', 2, { assassin: true }),
  Briar: A(['jungle'], 'physical', 'm', 1, 3, 2, 3, 2, 'mid', 1),
  Shyvana: A(['jungle'], 'mixed', 'm', 2, 1, 1, 1, 2, 'mid', 1),
  Lux: A(['support', 'mid'], 'magic', 'r', 0, 0, 3, 0, 0, 'mid', 1),
  Morgana: A(['support', 'mid'], 'magic', 'r', 0, 1, 3, 0, 0, 'mid', 1),
  XinZhao: A(['jungle', 'mid'], 'physical', 'm', 2, 2, 2, 1, 2, 'early', 1),
  Chogath: A(['top', 'jungle', 'mid'], 'magic', 'm', 3, 1, 3, 1, 0, 'late', 3),
  MasterYi: A(['jungle'], 'physical', 'm', 0, 0, 0, 2, 3, 'late', 3, { assassin: true }),
  Mordekaiser: A(['top', 'jungle'], 'magic', 'm', 2, 2, 2, 1, 0, 'mid', 2),
  // --- Campeones frecuentes del rival (para pruebas y recomendaciones) ---
  Darius: A(['top'], 'physical', 'm', 2, 2, 1, 1, 1, 'early', 2),
  Garen: A(['top'], 'physical', 'm', 2, 1, 1, 2, 1, 'early', 2),
  Malphite: A(['top', 'support'], 'magic', 'm', 3, 3, 3, 0, 1, 'mid', 1),
  Zed: A(['mid'], 'physical', 'm', 0, 1, 0, 0, 3, 'mid', 1, { assassin: true }),
  Yasuo: A(['mid'], 'physical', 'm', 0, 1, 1, 1, 3, 'late', 2),
  Ahri: A(['mid'], 'magic', 'r', 0, 1, 1, 0, 3, 'mid', 1),
  Syndra: A(['mid'], 'magic', 'r', 0, 0, 2, 0, 1, 'mid', 1),
  Jinx: A(['adc'], 'physical', 'r', 0, 0, 1, 0, 1, 'late', 3),
  Vayne: A(['adc'], 'physical', 'r', 0, 0, 1, 0, 3, 'late', 3),
  Ashe: A(['adc'], 'physical', 'r', 0, 1, 3, 0, 1, 'mid', 1),
  Leona: A(['support'], 'magic', 'm', 3, 3, 3, 0, 1, 'early', 1),
  Thresh: A(['support'], 'magic', 'r', 1, 2, 3, 0, 1, 'mid', 0),
  Soraka: A(['support'], 'magic', 'r', 0, 0, 1, 3, 1, 'late', 0),
}

const clamp3 = (n: number): Level => Math.max(0, Math.min(3, Math.round(n))) as Level

/** Estimacion de respaldo a partir de las etiquetas e indicadores de Data Dragon. */
export function deriveAttributes(c: Champion): Attributes {
  const t = c.tags
  const { attack, magic, defense } = c.info
  const damage: Damage = magic >= attack + 2 ? 'magic' : attack >= magic + 2 ? 'physical' : 'mixed'
  const roles: Role[] = []
  if (t.includes('Marksman')) roles.push('adc')
  if (t.includes('Support')) roles.push('support')
  if (t.includes('Assassin')) roles.push('mid', 'jungle')
  if (t.includes('Mage')) roles.push('mid')
  if (t.includes('Tank')) roles.push('top', 'jungle')
  if (t.includes('Fighter')) roles.push('top', 'jungle')
  return {
    roles: [...new Set(roles)],
    damage,
    ranged: c.attackRange >= 300,
    tank: t.includes('Tank') ? 3 : clamp3(defense / 3),
    initiation: t.includes('Tank') ? 2 : t.includes('Fighter') ? 1 : 0,
    control: t.includes('Tank') || t.includes('Support') || t.includes('Mage') ? 1 : 0,
    healing: t.includes('Support') && magic >= 6 ? 1 : 0,
    mobility: t.includes('Assassin') ? 2 : 1,
    power: 'mid',
    shred: 1,
    antiHeal: false,
    assassin: t.includes('Assassin'),
    reviewed: false,
    source: 'derived',
  }
}

export function getAttributes(c: Champion): Attributes {
  return MANUAL_ATTRIBUTES[c.id] ?? deriveAttributes(c)
}
