import { useEffect, useState } from 'react'
import type { GameData } from '../types.ts'

export type DataState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: GameData }

export function useGameData(): DataState {
  const [state, setState] = useState<DataState>({ status: 'loading' })
  useEffect(() => {
    const base = `${import.meta.env.BASE_URL}data/`
    const get = async (f: string) => {
      const r = await fetch(base + f)
      if (!r.ok) throw new Error(`No se pudo cargar ${f} (${r.status})`)
      return r.json()
    }
    Promise.all([get('meta.json'), get('champions.json'), get('items.json'), get('runes.json')])
      .then(([meta, champions, items, runes]) =>
        setState({ status: 'ready', data: { meta, champions, items, runes } }),
      )
      .catch((e: Error) => setState({ status: 'error', message: e.message }))
  }, [])
  return state
}