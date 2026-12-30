import { useEffect, useState } from 'react'
import type { StatsFile } from '../engine/recommend.ts'
import type { GameData } from '../types.ts'

export type DataState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: GameData; stats: StatsFile | null }

export function useGameData(): DataState {
  const [state, setState] = useState<DataState>({ status: 'loading' })
  useEffect(() => {
    const base = `${import.meta.env.BASE_URL}data/`
    const get = async (f: string) => {
      const r = await fetch(base + f)
      if (!r.ok) throw new Error(`No se pudo cargar ${f} (${r.status})`)
      return r.json()
    }
    const getOptional = async <T,>(f: string): Promise<T | null> => {
      try {
        const r = await fetch(base + f)
        return r.ok ? ((await r.json()) as T) : null
      } catch {
        return null
      }
    }
    Promise.all([
      get('meta.json'),
      get('champions.json'),
      get('items.json'),
      get('runes.json'),
      get('spells.json'),
      getOptional<StatsFile>('stats.json'),
    ])
      .then(([meta, champions, items, runes, spells, stats]) =>
        setState({ status: 'ready', data: { meta, champions, items, runes, spells }, stats }),
      )
      .catch((e: Error) => setState({ status: 'error', message: e.message }))
  }, [])
  return state
}