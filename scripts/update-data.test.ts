// @vitest-environment node
import { mkdtemp, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { updateData } from './update-data.ts'

const fixtures: Record<string, unknown> = {
  'versions.json': ['16.1.1', '15.24.1'],
  'champion.json': {
    data: {
      MonkeyKing: { id: 'MonkeyKing', key: '62', name: 'Wukong', title: 'x', tags: ['Fighter'], image: { full: 'MonkeyKing.png' }, info: { attack: 8, defense: 5, magic: 2, difficulty: 3 }, stats: { attackrange: 175 } },
      Gwen: { id: 'Gwen', key: '887', name: 'Gwen', title: 'y', tags: ['Fighter'], image: { full: 'Gwen.png' }, info: { attack: 7, defense: 4, magic: 5, difficulty: 5 }, stats: { attackrange: 150 } },
    },
  },
  'item.json': {
    data: {
      '1001': { name: 'Botas', gold: { total: 300, purchasable: true }, maps: { '11': true }, image: { full: '1001.png' }, tags: ['Boots'] },
      '9999': { name: 'Solo ARAM', gold: { total: 100, purchasable: true }, maps: { '11': false }, image: { full: '9999.png' } },
      '8888': { name: 'No comprable', gold: { total: 0, purchasable: false }, maps: { '11': true }, image: { full: '8888.png' } },
    },
  },
  'summoner.json': {
    data: {
      SummonerFlash: { id: 'SummonerFlash', name: 'Destello', modes: ['CLASSIC', 'ARAM'], image: { full: 'SummonerFlash.png' } },
      SummonerSnowball: { id: 'SummonerSnowball', name: 'Marca', modes: ['ARAM'], image: { full: 'SummonerSnowball.png' } },
    },
  },
  'runesReforged.json': [
    { id: 8000, key: 'Precision', name: 'Precision', icon: 'p.png', slots: [{ runes: [{ id: 8005, key: 'PressTheAttack', name: 'Ataque', icon: 'a.png' }] }] },
  ],
}

const fakeFetch = async (url: string) => {
  const file = url.split('/').pop()!
  const data = fixtures[file]
  return { ok: data !== undefined, status: data ? 200 : 404, json: async () => data }
}

describe('updateData', () => {
  it('descarga, filtra y escribe los archivos', async () => {
    const outDir = await mkdtemp(join(tmpdir(), 'dd-'))
    const r = await updateData({ fetch: fakeFetch, outDir })
    expect(r).toMatchObject({ champions: 2, items: 1, runes: 1, spells: 1 })
    const meta = JSON.parse(await readFile(join(outDir, 'meta.json'), 'utf8'))
    expect(meta.version).toBe('16.1.1')
    const items = JSON.parse(await readFile(join(outDir, 'items.json'), 'utf8'))
    expect(items.map((i: { name: string }) => i.name)).toEqual(['Botas'])
    const champs = JSON.parse(await readFile(join(outDir, 'champions.json'), 'utf8'))
    expect(champs[0].id).toBe('Gwen')
    expect(champs[0].attackRange).toBe(150)
    expect(champs[0].info.magic).toBe(5)
    const spells = JSON.parse(await readFile(join(outDir, 'spells.json'), 'utf8'))
    expect(spells.map((s: { id: string }) => s.id)).toEqual(['SummonerFlash'])
  })

  it('falla si Data Dragon responde error', async () => {
    const outDir = await mkdtemp(join(tmpdir(), 'dd-'))
    const bad = async () => ({ ok: false, status: 500, json: async () => ({}) })
    await expect(updateData({ fetch: bad, outDir })).rejects.toThrow(/500/)
  })
})