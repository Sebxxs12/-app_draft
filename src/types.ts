export type Champion = {
  id: string // clave de Data Dragon, p. ej. "MonkeyKing"
  key: string // id numerico
  name: string
  title: string
  tags: string[]
  image: string // nombre de archivo, p. ej. "Gwen.png"
  info: { attack: number; defense: number; magic: number; difficulty: number }
  attackRange: number
}

export type Item = {
  id: string
  name: string
  gold: number
  image: string
  tags: string[]
}

export type Spell = { id: string; name: string; image: string }

export type RuneEntry = { id: number; key: string; name: string; icon: string }
export type RuneTree = {
  id: number
  key: string
  name: string
  icon: string
  slots: RuneEntry[][]
}

export type GameMeta = { version: string; locale: string; updatedAt: string }

export type GameData = {
  meta: GameMeta
  champions: Champion[]
  items: Item[]
  runes: RuneTree[]
  spells: Spell[]
}

export type Role = 'top' | 'jungle' | 'mid' | 'adc' | 'support'
export const ROLES: Role[] = ['top', 'jungle', 'mid', 'adc', 'support']
export const ROLE_LABEL: Record<Role, string> = {
  top: 'Top',
  jungle: 'Jungla',
  mid: 'Mid',
  adc: 'ADC',
  support: 'Soporte',
}