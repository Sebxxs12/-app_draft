// Recolector de estadísticas por parche usando la API de Riot (Fase 5).
// La clave RIOT_API_KEY va siempre en variable de entorno, nunca en el repositorio.
// Uso: RIOT_API_KEY=RGAPI-... npm run collect-stats -- --max-matches=200
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { StatsFile } from '../src/engine/recommend.ts'
import { MIN_SAMPLE } from '../src/engine/weights.ts'
import type { Role } from '../src/types.ts'

export type FetchRes = {
  ok: boolean
  status: number
  headers?: { get(name: string): string | null }
  json(): Promise<unknown>
}
export type FetchFn = (url: string, init?: { headers?: Record<string, string> }) => Promise<FetchRes>

const POS_MAP: Record<string, Role> = {
  TOP: 'top',
  JUNGLE: 'jungle',
  MIDDLE: 'mid',
  BOTTOM: 'adc',
  UTILITY: 'support',
}

/** Control de ritmo para respetar 20 req/s y 100 req/2 min (con margen de seguridad). */
export class RateLimiter {
  private timestamps: number[] = []
  private readonly perSecond: number
  private readonly perTwoMin: number
  private readonly sleep: (ms: number) => Promise<void>
  private readonly now: () => number

  constructor(opts?: {
    perSecond?: number
    perTwoMin?: number
    sleep?: (ms: number) => Promise<void>
    now?: () => number
  }) {
    this.perSecond = opts?.perSecond ?? 18
    this.perTwoMin = opts?.perTwoMin ?? 95
    this.sleep = opts?.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)))
    this.now = opts?.now ?? (() => Date.now())
  }

  async waitSlot(): Promise<void> {
    while (true) {
      const t = this.now()
      this.timestamps = this.timestamps.filter((x) => t - x < 120_000)
      const lastSec = this.timestamps.filter((x) => t - x < 1000)
      if (lastSec.length >= this.perSecond) {
        await this.sleep(Math.max(50, 1050 - (t - lastSec[0])))
        continue
      }
      if (this.timestamps.length >= this.perTwoMin) {
        await this.sleep(Math.max(100, 120_500 - (t - this.timestamps[0])))
        continue
      }
      this.timestamps.push(this.now())
      return
    }
  }
}

export type ProgressState = {
  patch: string
  seenMatches: string[]
  counts: Record<string, Partial<Record<Role, { games: number; wins: number }>>>
}

type MatchInfo = {
  info?: {
    gameVersion?: string
    queueId?: number
    participants?: { championName?: string; teamPosition?: string; win?: boolean }[]
  }
}

/** Suma los resultados de una partida Ranked Solo/Duo del parche indicado. */
export function aggregateMatch(state: ProgressState, match: MatchInfo): boolean {
  const info = match.info
  if (!info || info.queueId !== 420) return false
  if (state.patch && info.gameVersion && !info.gameVersion.startsWith(state.patch)) return false
  for (const p of info.participants ?? []) {
    const role = p.teamPosition ? POS_MAP[p.teamPosition] : undefined
    if (!p.championName || !role) continue
    state.counts[p.championName] ??= {}
    const entry = (state.counts[p.championName][role] ??= { games: 0, wins: 0 })
    entry.games += 1
    if (p.win) entry.wins += 1
  }
  return true
}

/** Descarta entradas con muestra pequeña para evitar ruido estadístico. */
export function buildStatsFile(state: ProgressState, minSample = MIN_SAMPLE): StatsFile {
  const champions: StatsFile['champions'] = {}
  for (const [champ, roles] of Object.entries(state.counts)) {
    for (const [role, entry] of Object.entries(roles) as [Role, { games: number; wins: number }][]) {
      if (entry && entry.games >= minSample) {
        champions[champ] ??= {}
        champions[champ][role] = { games: entry.games, wins: entry.wins }
      }
    }
  }
  return { patch: state.patch, generatedAt: new Date().toISOString(), champions }
}

async function loadProgress(file: string, patch: string): Promise<ProgressState> {
  try {
    const raw = JSON.parse(await readFile(file, 'utf8')) as ProgressState
    if (raw.patch === patch) return raw
  } catch {
    // Empieza desde cero si no hay progreso previo o cambió el parche
  }
  return { patch, seenMatches: [], counts: {} }
}

export async function collectStats(opts: {
  apiKey: string
  patch: string // p. ej. "16.24"
  platform?: string // p. ej. "la1"
  routing?: string // p. ej. "americas"
  tier?: string
  division?: string
  maxMatches?: number
  progressPath: string
  outPath: string
  fetch?: FetchFn
  limiter?: RateLimiter
  sleep?: (ms: number) => Promise<void>
}): Promise<{ processed: number; totalSeen: number; publishedEntries: number }> {
  if (!opts.apiKey) {
    throw new Error('Falta la variable de entorno RIOT_API_KEY.')
  }
  const fetchFn: FetchFn = opts.fetch ?? ((u, init) => fetch(u, init))
  const sleep = opts.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)))
  const limiter = opts.limiter ?? new RateLimiter({ sleep })
  const platform = opts.platform ?? 'la1'
  const routing = opts.routing ?? 'americas'
  const tier = opts.tier ?? 'EMERALD'
  const division = opts.division ?? 'I'
  const maxMatches = opts.maxMatches ?? 100

  const riotGet = async (url: string): Promise<unknown> => {
    for (let attempt = 0; attempt < 3; attempt++) {
      await limiter.waitSlot()
      const res = await fetchFn(url, { headers: { 'X-Riot-Token': opts.apiKey } })
      if (res.status === 429) {
        const retryAfter = Number(res.headers?.get('Retry-After') ?? '2')
        await sleep(Math.max(1, retryAfter) * 1000)
        continue
      }
      if (!res.ok) throw new Error(`Riot API devolvió ${res.status} en ${url}`)
      return res.json()
    }
    throw new Error(`Demasiados 429 en ${url}`)
  }

  const state = await loadProgress(opts.progressPath, opts.patch)
  const seen = new Set(state.seenMatches)

  const save = async () => {
    await mkdir(dirname(opts.progressPath), { recursive: true })
    await writeFile(opts.progressPath, JSON.stringify(state))
  }

  // 1. Obtener jugadores de la división seleccionada (league-v4 devuelve puuid o summonerId)
  const entries = (await riotGet(
    `https://${platform}.api.riotgames.com/lol/league/v4/entries/RANKED_SOLO_5x5/${tier}/${division}?page=1`,
  )) as { puuid?: string; summonerId?: string }[]

  let processed = 0
  for (const entry of entries) {
    if (processed >= maxMatches) break
    let puuid = entry.puuid
    if (!puuid && entry.summonerId) {
      const sum = (await riotGet(
        `https://${platform}.api.riotgames.com/lol/summoner/v4/summoners/${entry.summonerId}`,
      )) as { puuid?: string }
      puuid = sum.puuid
    }
    if (!puuid) continue

    const matchIds = (await riotGet(
      `https://${routing}.api.riotgames.com/lol/match/v5/matches/by-puuid/${puuid}/ids?queue=420&count=20`,
    )) as string[]

    for (const mid of matchIds) {
      if (processed >= maxMatches) break
      if (seen.has(mid)) continue
      const match = (await riotGet(
        `https://${routing}.api.riotgames.com/lol/match/v5/matches/${mid}`,
      )) as MatchInfo
      seen.add(mid)
      state.seenMatches.push(mid)
      aggregateMatch(state, match)
      processed += 1
      if (processed % 10 === 0) await save()
    }
  }

  await save()
  const stats = buildStatsFile(state)
  await mkdir(dirname(opts.outPath), { recursive: true })
  await writeFile(opts.outPath, JSON.stringify(stats, null, 2))

  let publishedEntries = 0
  for (const r of Object.values(stats.champions)) publishedEntries += Object.keys(r).length
  return { processed, totalSeen: state.seenMatches.length, publishedEntries }
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]
if (isMain) {
  const arg = (name: string) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1]
  const root = fileURLToPath(new URL('..', import.meta.url))
  const meta = JSON.parse(await readFile(join(root, 'public/data/meta.json'), 'utf8')) as { version: string }
  const patch = arg('patch') ?? meta.version.split('.').slice(0, 2).join('.')
  collectStats({
    apiKey: process.env.RIOT_API_KEY ?? '',
    patch,
    platform: arg('region') ?? 'la1',
    routing: arg('routing') ?? 'americas',
    tier: arg('tier') ?? 'EMERALD',
    division: arg('division') ?? 'I',
    maxMatches: Number(arg('max-matches') ?? '100'),
    progressPath: join(root, '.cache/stats-progress.json'),
    outPath: join(root, 'public/data/stats.json'),
  })
    .then((r) => console.log('Recolección completada:', r))
    .catch((e) => {
      console.error(e.message)
      process.exit(1)
    })
}
