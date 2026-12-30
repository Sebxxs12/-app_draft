import type { GameData, Role } from '../types.ts'
import type { Attributes } from './attributes.ts'

export type RunePage = {
  label: string
  tree: string // clave del arbol primario (p. ej. "Precision")
  keystone: string // clave de la runa clave (p. ej. "Conqueror")
  secondary: string // clave del arbol secundario
  why: string
}

export type ChampionBuild = {
  /** "ad" o "ap": define que objetos situacionales aplican. */
  kind: 'ad' | 'ap'
  spells: string[][] // opciones de hechizos, la principal primero (ids de Data Dragon)
  runes: RunePage[] // siempre al menos 2 opciones
  core: number[] // ids de objetos base
  boots: number
}

/**
 * Builds iniciales escritos a mano para tu lista. Son SUGERENCIAS por revisar:
 * el criterio de juego final es del jugador. Los ids se verifican contra el parche
 * actual en builds.test.ts.
 */
export const BUILDS: Record<string, ChampionBuild> = {
  Gwen: {
    kind: 'ap',
    spells: [['SummonerFlash', 'SummonerSmite'], ['SummonerFlash', 'SummonerDot']],
    runes: [
      { label: 'Principal', tree: 'Precision', keystone: 'Conqueror', secondary: 'Inspiration', why: 'Daño sostenido en peleas largas.' },
      { label: 'Alternativa', tree: 'Sorcery', keystone: 'PhaseRush', secondary: 'Precision', why: 'Para acercarte o escapar contra rivales con alcance.' },
    ],
    core: [6653, 3115, 3157],
    boots: 3020,
  },
  Kayn: {
    kind: 'ad',
    spells: [['SummonerFlash', 'SummonerSmite']],
    runes: [
      { label: 'Principal', tree: 'Precision', keystone: 'Conqueror', secondary: 'Domination', why: 'Buen daño continuo al pelear.' },
      { label: 'Alternativa', tree: 'Domination', keystone: 'Electrocute', secondary: 'Precision', why: 'Para ráfagas cortas contra objetivos frágiles.' },
    ],
    core: [6692, 3142, 6676],
    boots: 3158,
  },
  Briar: {
    kind: 'ad',
    spells: [['SummonerFlash', 'SummonerSmite']],
    runes: [
      { label: 'Principal', tree: 'Precision', keystone: 'Conqueror', secondary: 'Resolve', why: 'Daño y curación en peleas prolongadas.' },
      { label: 'Alternativa', tree: 'Domination', keystone: 'HailOfBlades', secondary: 'Precision', why: 'Entradas rápidas para iniciar peleas.' },
    ],
    core: [3074, 6333, 3053],
    boots: 3047,
  },
  Shyvana: {
    kind: 'ad',
    spells: [['SummonerFlash', 'SummonerSmite']],
    runes: [
      { label: 'Principal', tree: 'Precision', keystone: 'Conqueror', secondary: 'Resolve', why: 'Aguante y daño sostenido en forma de dragón.' },
      { label: 'Alternativa', tree: 'Precision', keystone: 'LethalTempo', secondary: 'Resolve', why: 'Más daño por ataques básicos contra objetivos únicos.' },
    ],
    core: [3078, 3068, 3053],
    boots: 3047,
  },
  Lux: {
    kind: 'ap',
    spells: [['SummonerFlash', 'SummonerHeal'], ['SummonerFlash', 'SummonerBarrier']],
    runes: [
      { label: 'Principal', tree: 'Sorcery', keystone: 'SummonAery', secondary: 'Inspiration', why: 'Acoso y escudo desde lejos.' },
      { label: 'Alternativa', tree: 'Domination', keystone: 'Electrocute', secondary: 'Sorcery', why: 'Ráfaga si el rival es muy frágil.' },
    ],
    core: [6655, 3157, 3089],
    boots: 3020,
  },
  Morgana: {
    kind: 'ap',
    spells: [['SummonerFlash', 'SummonerHeal'], ['SummonerFlash', 'SummonerBarrier']],
    runes: [
      { label: 'Principal', tree: 'Sorcery', keystone: 'SummonAery', secondary: 'Resolve', why: 'Acoso constante y protección a aliados.' },
      { label: 'Alternativa', tree: 'Resolve', keystone: 'Aftershock', secondary: 'Sorcery', why: 'Más aguante si tu equipo necesita iniciación.' },
    ],
    core: [6653, 3157, 3102],
    boots: 3111,
  },
  XinZhao: {
    kind: 'ad',
    spells: [['SummonerFlash', 'SummonerSmite']],
    runes: [
      { label: 'Principal', tree: 'Precision', keystone: 'Conqueror', secondary: 'Resolve', why: 'Peleas cuerpo a cuerpo largas.' },
      { label: 'Alternativa', tree: 'Precision', keystone: 'LethalTempo', secondary: 'Domination', why: 'Más daño de ataques básicos si tienes ventaja.' },
    ],
    core: [3748, 6333, 3053],
    boots: 3047,
  },
  Chogath: {
    kind: 'ap',
    spells: [['SummonerFlash', 'SummonerSmite']],
    runes: [
      { label: 'Principal', tree: 'Resolve', keystone: 'Aftershock', secondary: 'Inspiration', why: 'Aguante al iniciar con tu control.' },
      { label: 'Alternativa', tree: 'Resolve', keystone: 'GraspOfTheUndying', secondary: 'Sorcery', why: 'Crece con cada intercambio largo.' },
    ],
    core: [6653, 3110, 3084],
    boots: 3047,
  },
  MasterYi: {
    kind: 'ad',
    spells: [['SummonerFlash', 'SummonerSmite']],
    runes: [
      { label: 'Principal', tree: 'Precision', keystone: 'LethalTempo', secondary: 'Domination', why: 'Mucho daño con ataques básicos.' },
      { label: 'Alternativa', tree: 'Precision', keystone: 'Conqueror', secondary: 'Resolve', why: 'Más aguante si el rival tiene mucho control.' },
    ],
    core: [3124, 3153, 3036],
    boots: 3006,
  },
  Mordekaiser: {
    kind: 'ap',
    spells: [['SummonerFlash', 'SummonerDot'], ['SummonerFlash', 'SummonerTeleport']],
    runes: [
      { label: 'Principal', tree: 'Sorcery', keystone: 'PhaseRush', secondary: 'Resolve', why: 'Te acerca y te protege del control.' },
      { label: 'Alternativa', tree: 'Precision', keystone: 'Conqueror', secondary: 'Resolve', why: 'Daño sostenido en peleas largas.' },
    ],
    core: [6653, 3157, 3089],
    boots: 3020,
  },
}

/** Objetos situacionales: id por tipo de daño propio. */
export const SITUATIONAL = {
  antiHeal: { ad: 3033, ap: 3165 }, // Recordatorio Mortal / Morellonomicon
  vsTanks: { ad: 3036, ap: 3135 }, // Recuerdos de Lord Dominik / Baculo del Vacio
  vsPhysical: { ad: 3143, ap: 3157 }, // Presagio de Randuin / Reloj de Arena de Zhonya
  vsMagic: { ad: 3156, ap: 3102 }, // Fauces de Malmortius / Velo de la Banshee
  vsAssassins: { ad: 3026, ap: 3157 }, // Angel Guardian / Zhonya
} as const

export type SituationalPick = { itemId: number; why: string }

export type BuildAdvice = {
  championId: string
  spells: string[][]
  runes: RunePage[]
  core: number[]
  boots: number
  situational: SituationalPick[]
}

type Enemy = { attrs: Attributes }

export function situationalItems(kind: 'ad' | 'ap', cand: Attributes, enemies: Enemy[]): SituationalPick[] {
  const picks: SituationalPick[] = []
  if (enemies.length === 0) return picks
  const a = enemies.map((e) => e.attrs)
  const healing = a.reduce((s, x) => s + x.healing, 0)
  if (healing >= 3 && !cand.antiHeal) {
    picks.push({ itemId: SITUATIONAL.antiHeal[kind], why: 'El rival tiene mucha curación: reduce su efecto con heridas graves.' })
  }
  if (a.filter((x) => x.tank >= 2).length >= 2) {
    picks.push({ itemId: SITUATIONAL.vsTanks[kind], why: 'El rival tiene dos o más tanques: considera penetración.' })
  }
  const share = (d: 'physical' | 'magic') => a.reduce((s, x) => s + (x.damage === d ? 1 : x.damage === 'mixed' ? 0.5 : 0), 0) / a.length
  if (a.length >= 3 && share('physical') >= 0.7) {
    picks.push({ itemId: SITUATIONAL.vsPhysical[kind], why: 'Casi todo su daño es físico: una defensa de armadura rinde más.' })
  }
  if (a.length >= 3 && share('magic') >= 0.7) {
    picks.push({ itemId: SITUATIONAL.vsMagic[kind], why: 'Casi todo su daño es mágico: una defensa mágica rinde más.' })
  }
  if (a.filter((x) => x.assassin).length >= 2) {
    picks.push({ itemId: SITUATIONAL.vsAssassins[kind], why: 'El rival tiene varios asesinos: una opción defensiva puede ayudarte.' })
  }
  const seen = new Set<number>()
  return picks.filter((p) => !seen.has(p.itemId) && seen.add(p.itemId))
}

export function adviseBuild(championId: string, cand: Attributes, enemies: Enemy[]): BuildAdvice | null {
  const b = BUILDS[championId]
  if (!b) return null
  return {
    championId,
    spells: b.spells,
    runes: b.runes,
    core: b.core,
    boots: b.boots,
    situational: situationalItems(b.kind, cand, enemies),
  }
}

/** Devuelve los problemas de la build frente a los datos del parche (lista vacia = todo existe). */
export function validateBuilds(data: Pick<GameData, 'items' | 'runes' | 'spells'>): string[] {
  const problems: string[] = []
  const items = new Set(data.items.map((i) => Number(i.id)))
  const spells = new Set(data.spells.map((s) => s.id))
  const trees = new Map(data.runes.map((t) => [t.key, t]))
  const needItem = (id: number, where: string) => {
    if (!items.has(id)) problems.push(`Objeto ${id} no existe en este parche (${where})`)
  }
  for (const [champ, b] of Object.entries(BUILDS)) {
    if (b.runes.length < 2) problems.push(`${champ}: debe tener al menos 2 opciones de runas`)
    for (const id of [...b.core, b.boots]) needItem(id, champ)
    for (const opt of b.spells) for (const s of opt) if (!spells.has(s)) problems.push(`Hechizo ${s} no existe (${champ})`)
    for (const r of b.runes) {
      const tree = trees.get(r.tree)
      if (!tree) problems.push(`Árbol ${r.tree} no existe (${champ})`)
      else if (!tree.slots[0].some((x) => x.key === r.keystone)) problems.push(`Runa clave ${r.keystone} no está en ${r.tree} (${champ})`)
      if (!trees.has(r.secondary)) problems.push(`Árbol secundario ${r.secondary} no existe (${champ})`)
      if (r.secondary === r.tree) problems.push(`${champ}: el árbol secundario no puede ser el primario`)
    }
  }
  for (const [rule, byKind] of Object.entries(SITUATIONAL)) {
    needItem(byKind.ad, `situacional ${rule} (ad)`)
    needItem(byKind.ap, `situacional ${rule} (ap)`)
  }
  return problems
}

export type { Role }
