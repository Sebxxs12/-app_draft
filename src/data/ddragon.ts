import type { Champion, Item, RuneTree } from '../types.ts'

export const DDRAGON = 'https://ddragon.leagueoflegends.com'

type RawChampions = {
  data: Record<
    string,
    { id: string; key: string; name: string; title: string; tags: string[]; image: { full: string } }
  >
}

type RawItems = {
  data: Record<
    string,
    {
      name: string
      gold: { total: number; purchasable: boolean }
      maps: Record<string, boolean>
      image: { full: string }
      tags?: string[]
    }
  >
}

type RawRunes = {
  id: number
  key: string
  name: string
  icon: string
  slots: { runes: { id: number; key: string; name: string; icon: string }[] }[]
}[]

export function transformChampions(raw: RawChampions): Champion[] {
  return Object.values(raw.data)
    .map((c) => ({
      id: c.id,
      key: c.key,
      name: c.name,
      title: c.title,
      tags: c.tags,
      image: c.image.full,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'es'))
}

/** Solo objetos comprables en la Grieta del Invocador (mapa 11) y con precio. */
export function transformItems(raw: RawItems): Item[] {
  return Object.entries(raw.data)
    .filter(([, i]) => i.gold.purchasable && i.gold.total > 0 && i.maps['11'])
    .map(([id, i]) => ({
      id,
      name: i.name,
      gold: i.gold.total,
      image: i.image.full,
      tags: i.tags ?? [],
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'es'))
}

export function transformRunes(raw: RawRunes): RuneTree[] {
  return raw.map((t) => ({
    id: t.id,
    key: t.key,
    name: t.name,
    icon: t.icon,
    slots: t.slots.map((s) =>
      s.runes.map((r) => ({ id: r.id, key: r.key, name: r.name, icon: r.icon })),
    ),
  }))
}

export const championImageUrl = (version: string, file: string) =>
  `${DDRAGON}/cdn/${version}/img/champion/${file}`