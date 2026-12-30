import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS } from '../settings/settings.ts'
import type { Role } from '../types.ts'
import type { Draft } from '../draft/draft.ts'
import { MANUAL_ATTRIBUTES } from './attributes.ts'
import { recommend, type StatsFile } from './recommend.ts'
import { mk, SCENARIOS } from './scenarios.ts'
import { WEIGHTS, WEIGHTS_WITH_STATS } from './weights.ts'

const run = (role: Role, draft: Draft, stats?: StatsFile) =>
  recommend({ role, draft, settings: DEFAULT_SETTINGS, attrOf: (id) => MANUAL_ATTRIBUTES[id], stats })

describe('motor de recomendación', () => {
  it('los pesos suman 100', () => {
    expect(Object.values(WEIGHTS).reduce((a, b) => a + b, 0)).toBe(100)
    expect(Object.values(WEIGHTS_WITH_STATS).reduce((a, b) => a + b, 0)).toBe(100)
  })

  for (const s of SCENARIOS) {
    it(s.name, () => {
      const r = run(s.role, s.draft)
      expect(r.length).toBeGreaterThan(0)
      expect(r.length).toBeLessThanOrEqual(3)
      expect(r.every((x) => x.reasons.length > 0)).toBe(true)
      const top = r.map((x) => x.championId)
      expect(s.expectAnyOf.some((c) => top.includes(c))).toBe(true)
      if (s.notFirst) expect(s.notFirst).not.toContain(top[0])
      const used = new Set([...s.draft.ally, ...s.draft.enemy, ...s.draft.bans])
      for (const id of top) expect(used.has(id)).toBe(false)
    })
  }

  it('todas las recomendaciones salen marcadas por revisar mientras no se aprueben', () => {
    expect(run('jungle', mk({}, {})).every((x) => x.pendingReview)).toBe(true)
  })

  it('puntaje entre 0 y 100', () => {
    for (const s of SCENARIOS) {
      for (const x of run(s.role, s.draft)) {
        expect(x.total).toBeGreaterThanOrEqual(0)
        expect(x.total).toBeLessThanOrEqual(100)
      }
    }
  })

  it('ignora estadísticas con muestra pequeña y las usa con muestra suficiente', () => {
    const base = run('jungle', mk({}, {}))
    const small: StatsFile = { patch: '1', generatedAt: null, champions: { Kayn: { jungle: { games: 20, wins: 20 } } } }
    expect(run('jungle', mk({}, {}), small).map((x) => x.total)).toEqual(base.map((x) => x.total))
    const big: StatsFile = { patch: '1', generatedAt: null, champions: { Kayn: { jungle: { games: 500, wins: 300 } } } }
    const withStats = run('jungle', mk({}, {}), big)
    const kayn = withStats.find((x) => x.championId === 'Kayn')
    expect(kayn?.sample).toEqual({ games: 500, winrate: 0.6 })
    expect(kayn?.reasons.some((r) => r.includes('500 partidas'))).toBe(true)
  })
})
