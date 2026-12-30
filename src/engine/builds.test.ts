import { describe, expect, it } from 'vitest'
import { MANUAL_ATTRIBUTES } from './attributes.ts'
import { adviseBuild, BUILDS, situationalItems, validateBuilds } from './builds.ts'
import { buildPlan } from './plan.ts'
import { DEFAULT_SETTINGS } from '../settings/settings.ts'

import itemsRaw from '../../public/data/items.json?raw'
import runesRaw from '../../public/data/runes.json?raw'
import spellsRaw from '../../public/data/spells.json?raw'

const data = { items: JSON.parse(itemsRaw), runes: JSON.parse(runesRaw), spells: JSON.parse(spellsRaw) }
const E = (...ids: string[]) => ids.map((id) => ({ attrs: MANUAL_ATTRIBUTES[id] }))

describe('builds', () => {
  it('todos los objetos, runas y hechizos existen en el parche actual', () => {
    expect(validateBuilds(data)).toEqual([])
  })

  it('cada campeón de tu lista tiene build y al menos dos opciones de runas', () => {
    for (const id of Object.keys(DEFAULT_SETTINGS.pool)) {
      expect(BUILDS[id], id).toBeDefined()
      expect(BUILDS[id].runes.length).toBeGreaterThanOrEqual(2)
    }
  })

  it('detecta objetos inexistentes', () => {
    const broken = { ...data, items: data.items.filter((i: { id: string }) => i.id !== '6653') }
    expect(validateBuilds(broken).some((p) => p.includes('6653'))).toBe(true)
  })
})

describe('situacionales', () => {
  const gwen = MANUAL_ATTRIBUTES.Gwen
  it('mucha curación sugiere heridas graves', () => {
    const p = situationalItems('ap', gwen, E('Soraka', 'Thresh', 'Garen'))
    expect(p.some((x) => x.itemId === 3165)).toBe(true)
  })
  it('dos o más tanques sugieren penetración', () => {
    const p = situationalItems('ad', MANUAL_ATTRIBUTES.Kayn, E('Malphite', 'Leona', 'Ashe'))
    expect(p.some((x) => x.itemId === 3036)).toBe(true)
  })
  it('casi todo daño físico sugiere armadura', () => {
    const p = situationalItems('ad', MANUAL_ATTRIBUTES.Kayn, E('Darius', 'Zed', 'Jinx', 'Garen'))
    expect(p.some((x) => x.itemId === 3143)).toBe(true)
  })
  it('cambiar la composición rival cambia las sugerencias', () => {
    const a = situationalItems('ap', gwen, E('Darius', 'Zed', 'Jinx'))
    const b = situationalItems('ap', gwen, E('Ahri', 'Syndra', 'Lux'))
    expect(a).not.toEqual(b)
  })
  it('sin rivales no hay situacionales', () => {
    expect(situationalItems('ap', gwen, [])).toEqual([])
  })
  it('adviseBuild devuelve null para campeones sin build', () => {
    expect(adviseBuild('Teemo', gwen, [])).toBeNull()
    expect(adviseBuild('Gwen', gwen, [])?.runes.length).toBeGreaterThanOrEqual(2)
  })
})

describe('plan de partida', () => {
  const N = (id: string) => ({ name: id, attrs: MANUAL_ATTRIBUTES[id] })
  it('genera los cuatro bloques', () => {
    const p = buildPlan({ role: 'jungle', me: N('Kayn'), allies: [N('Darius'), N('Jinx')], enemies: [N('Zed'), N('Malphite')], rival: N('Darius') })
    expect(Object.keys(p)).toEqual(['lane', 'mid', 'teamfight', 'threat'])
    for (const b of Object.values(p)) expect(b.text.length).toBeGreaterThan(10)
  })
  it('la amenaza principal cambia con los rivales', () => {
    const base = { role: 'jungle' as const, me: N('Gwen'), allies: [] }
    const a = buildPlan({ ...base, enemies: [N('Zed'), N('Garen')] })
    const b = buildPlan({ ...base, enemies: [N('Malphite'), N('Soraka')] })
    expect(a.threat.text).toContain('Zed')
    expect(b.threat.text).toContain('Malphite')
  })
  it('no da órdenes: usa lenguaje de sugerencia', () => {
    const p = buildPlan({ role: 'jungle', me: N('Kayn'), allies: [N('Jinx')], enemies: [N('Zed')] })
    expect(p.teamfight.text.toLowerCase()).toContain('considera')
  })
})
