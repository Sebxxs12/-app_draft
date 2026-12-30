import { describe, expect, it } from 'vitest'
import {
  DEFAULT_SETTINGS,
  loadSettings,
  removeFromPool,
  sanitize,
  saveSettings,
  setMastery,
  toggleChampionRole,
  poolForRole,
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
    const s = { role: 'mid' as const, pool: { Lux: 5 }, roles: { Lux: ['support' as const, 'mid' as const] } }
    saveSettings(s, st)
    expect(loadSettings(st)).toEqual(s)
  })

  it('ignora datos corruptos', () => {
    const st = { getItem: () => '{no es json' }
    expect(loadSettings(st)).toEqual(DEFAULT_SETTINGS)
  })

  it('sanea roles y dominios invalidos', () => {
    expect(
      sanitize({ role: 'x', pool: { A: 9, B: 3 }, roles: { B: ['top', 'zzz', 'top'], A: ['mid'] } }),
    ).toEqual({ role: 'jungle', pool: { B: 3 }, roles: { B: ['top'] } })
  })

  it('cambia y quita dominio', () => {
    const s = setMastery({ role: 'top', pool: {}, roles: { Gwen: ['top'] } }, 'Gwen', 4)
    expect(s.pool.Gwen).toBe(4)
    expect(removeFromPool(s, 'Gwen')).toMatchObject({ pool: {}, roles: {} })
  })

  it('por defecto refleja los roles del usuario', () => {
    expect(DEFAULT_SETTINGS.roles.Gwen).toEqual(['jungle', 'mid', 'top'])
    expect(DEFAULT_SETTINGS.roles.Morgana).toEqual(['support'])
  })

  it('alterna roles de un campeon', () => {
    let s = toggleChampionRole({ role: 'top', pool: { Kayn: 4 }, roles: { Kayn: ['jungle'] } }, 'Kayn', 'top')
    expect(s.roles.Kayn).toEqual(['jungle', 'top'])
    s = toggleChampionRole(s, 'Kayn', 'jungle')
    expect(s.roles.Kayn).toEqual(['top'])
  })

  it('lista los campeones de un rol por dominio', () => {
    expect(poolForRole(DEFAULT_SETTINGS, 'support')).toEqual(['Lux', 'Morgana'])
    expect(poolForRole(DEFAULT_SETTINGS, 'jungle')[0]).toBe('Gwen')
  })
})