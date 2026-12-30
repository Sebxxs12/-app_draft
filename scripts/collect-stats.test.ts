// @vitest-environment node
import { mkdtemp, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  aggregateMatch,
  buildStatsFile,
  collectStats,
  RateLimiter,
  type ProgressState,
} from './collect-stats.ts'

describe('collect-stats', () => {
  it('agrega solo partidas Ranked Solo del parche actual y filtra muestras pequeñas', () => {
    const state: ProgressState = { patch: '16.24', seenMatches: [], counts: {} }
    expect(
      aggregateMatch(state, {
        info: {
          queueId: 420,
          gameVersion: '16.24.1.123',
          participants: [
            { championName: 'Gwen', teamPosition: 'JUNGLE', win: true },
            { championName: 'Lux', teamPosition: 'UTILITY', win: false },
          ],
        },
      }),
    ).toBe(true)
    // Ignora otro parche y otra cola
    expect(aggregateMatch(state, { info: { queueId: 450, gameVersion: '16.24.1', participants: [] } })).toBe(false)
    expect(aggregateMatch(state, { info: { queueId: 420, gameVersion: '16.23.1', participants: [] } })).toBe(false)

    // Con umbral 100 no publica muestra de 1 partida; con umbral 1 sí
    expect(buildStatsFile(state, 100).champions).toEqual({})
    expect(buildStatsFile(state, 1).champions.Gwen?.jungle).toEqual({ games: 1, wins: 1 })
  })

  it('respeta límite de ritmo y reintenta en 429; guarda y reanuda progreso', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'riot-stats-'))
    const progressPath = join(dir, 'progress.json')
    const outPath = join(dir, 'stats.json')

    let calls = 0
    let returned429 = false
    const fakeFetch = async (url: string) => {
      calls++
      if (!returned429 && url.includes('/matches/M1')) {
        returned429 = true
        return { ok: false, status: 429, headers: { get: () => '1' }, json: async () => ({}) }
      }
      if (url.includes('/league/v4/entries/')) {
        return { ok: true, status: 200, json: async () => [{ puuid: 'P1' }] }
      }
      if (url.includes('/by-puuid/P1/ids')) {
        return { ok: true, status: 200, json: async () => ['M1', 'M2'] }
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          info: {
            queueId: 420,
            gameVersion: '16.24.1',
            participants: [{ championName: 'Kayn', teamPosition: 'JUNGLE', win: true }],
          },
        }),
      }
    }

    const slept: number[] = []
    const sleep = async (ms: number) => void slept.push(ms)
    const limiter = new RateLimiter({ perSecond: 100, perTwoMin: 100, sleep })

    // Primera corrida: procesa 1 partida
    const r1 = await collectStats({
      apiKey: 'TEST-KEY',
      patch: '16.24',
      maxMatches: 1,
      progressPath,
      outPath,
      fetch: fakeFetch,
      limiter,
      sleep,
    })
    expect(r1.processed).toBe(1)
    expect(r1.totalSeen).toBe(1)
    expect(slept).toContain(1000) // esperó el Retry-After del 429

    // Segunda corrida: reanuda sin reprocesar M1
    const r2 = await collectStats({
      apiKey: 'TEST-KEY',
      patch: '16.24',
      maxMatches: 5,
      progressPath,
      outPath,
      fetch: fakeFetch,
      limiter,
      sleep,
    })
    expect(r2.processed).toBe(1)
    expect(r2.totalSeen).toBe(2)
    expect(calls).toBeGreaterThan(0)

    const saved = JSON.parse(await readFile(progressPath, 'utf8')) as ProgressState
    expect(saved.seenMatches).toEqual(['M1', 'M2'])
    expect(saved.counts.Kayn?.jungle).toEqual({ games: 2, wins: 2 })
  })

  it('falla si falta RIOT_API_KEY', async () => {
    await expect(
      collectStats({ apiKey: '', patch: '16.24', progressPath: 'x', outPath: 'y' }),
    ).rejects.toThrow(/RIOT_API_KEY/)
  })
})
