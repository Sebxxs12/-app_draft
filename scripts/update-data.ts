// Descarga campeones, objetos y runas desde Data Dragon (Riot) y los guarda en public/data.
// Uso: npm run update-data [-- --locale=es_MX]
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  DDRAGON,
  transformChampions,
  transformItems,
  transformRunes,
  transformSpells,
} from '../src/data/ddragon.ts'

type Fetch = (url: string) => Promise<{ ok: boolean; status: number; json(): Promise<unknown> }>

export async function updateData(opts: { fetch: Fetch; outDir: string; locale?: string }) {
  const locale = opts.locale ?? 'es_MX'
  const get = async (url: string) => {
    const res = await opts.fetch(url)
    if (!res.ok) throw new Error(`Fallo ${res.status} al pedir ${url}`)
    return res.json()
  }
  const versions = (await get(`${DDRAGON}/api/versions.json`)) as string[]
  const version = versions[0]
  const base = `${DDRAGON}/cdn/${version}/data/${locale}`
  const champions = transformChampions((await get(`${base}/champion.json`)) as never)
  const items = transformItems((await get(`${base}/item.json`)) as never)
  const runes = transformRunes((await get(`${base}/runesReforged.json`)) as never)
  const spells = transformSpells((await get(`${base}/summoner.json`)) as never)
  if (!champions.length || !items.length || !runes.length || !spells.length) {
    throw new Error('Data Dragon devolvio datos vacios; no se escribe nada.')
  }
  const meta = { version, locale, updatedAt: new Date().toISOString() }
  await mkdir(opts.outDir, { recursive: true })
  const write = (name: string, data: unknown) =>
    writeFile(join(opts.outDir, name), JSON.stringify(data))
  await Promise.all([
    write('meta.json', meta),
    write('champions.json', champions),
    write('items.json', items),
    write('runes.json', runes),
    write('spells.json', spells),
  ])
  return { meta, champions: champions.length, items: items.length, runes: runes.length, spells: spells.length }
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]
if (isMain) {
  const locale = process.argv.find((a) => a.startsWith('--locale='))?.split('=')[1]
  const outDir = fileURLToPath(new URL('../public/data', import.meta.url))
  updateData({ fetch: (u) => fetch(u), outDir, locale })
    .then((r) => console.log('Datos actualizados:', r))
    .catch((e) => {
      console.error(e.message)
      process.exit(1)
    })
}