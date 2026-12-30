import { describe, expect, it } from 'vitest'
import {
  DEFAULT_SETTINGS,
  loadSettings,
  removeFromPool,
  sanitize,
  saveSettings,
  setMastery,
} from './settings.ts'

const memory = () => {
  const m = new Map<string, string>()
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }
}

describe('settings', () => {
  it('sin datos guardados usa los valores por defecto', () => {
    expect(loadSettings(memory())).toEqual(DEFAULT_SETTINGS)
  })

  it('guarda y recupera', () => {
    const st = memory()
    saveSettings({ role: 'mid', pool: { Lux: 5 } }, st)
    expect(loadSettings(st)).toEqual({ role: 'mid', pool: { Lux: 5 } })
  })

  it('ignora datos corruptos', () => {
    const st = { getItem: () => '{no es json' }
    expect(loadSettings(st)).toEqual(DEFAULT_SETTINGS)
  })

  it('sanea roles y dominios invalidos', () => {
    expect(sanitize({ role: 'x', pool: { A: 9, B: 3 } })).toEqual({ role: 'jungle', pool: { B: 3 } })
  })

  it('cambia y quita dominio', () => {
    const s = setMastery({ role: 'top', pool: {} }, 'Gwen', 4)
    expect(s.pool.Gwen).toBe(4)
    expect(removeFromPool(s, 'Gwen').pool).toEqual({})
  })
})