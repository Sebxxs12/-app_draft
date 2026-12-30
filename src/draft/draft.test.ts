import { describe, expect, it } from 'vitest'
import { emptyDraft, isTeamComplete, setSlot, usedChampions } from './draft.ts'

describe('draft', () => {
  it('asigna un campeon a un slot', () => {
    const d = setSlot(emptyDraft(), { side: 'ally', index: 2 }, 'Lux')
    expect(d.ally[2]).toBe('Lux')
  })

  it('no permite repetir: mueve el campeon al nuevo slot', () => {
    let d = setSlot(emptyDraft(), { side: 'ally', index: 0 }, 'Gwen')
    d = setSlot(d, { side: 'enemy', index: 1 }, 'Gwen')
    expect(d.ally[0]).toBeNull()
    expect(d.enemy[1]).toBe('Gwen')
  })

  it('quitar con null deja el slot vacio', () => {
    let d = setSlot(emptyDraft(), { side: 'ban', index: 3 }, 'Kayn')
    d = setSlot(d, { side: 'ban', index: 3 }, null)
    expect(usedChampions(d).size).toBe(0)
  })

  it('no muta el draft original', () => {
    const d = emptyDraft()
    setSlot(d, { side: 'ally', index: 0 }, 'Lux')
    expect(d.ally[0]).toBeNull()
  })

  it('detecta equipos completos', () => {
    let d = emptyDraft()
    for (let i = 0; i < 5; i++) {
      d = setSlot(d, { side: 'ally', index: i }, `A${i}`)
      d = setSlot(d, { side: 'enemy', index: i }, `E${i}`)
    }
    expect(isTeamComplete(d)).toBe(true)
  })
})