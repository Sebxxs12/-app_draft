import { useMemo, useState } from 'react'
import type { Champion } from '../types.ts'
import { ChampionIcon } from './ChampionIcon.tsx'

type Props = {
  title: string
  champions: Champion[]
  version: string
  pool: Record<string, number>
  used: Set<string>
  current: string | null
  onPick: (id: string | null) => void
  onClose: () => void
}

const norm = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

export function ChampionPicker({ title, champions, version, pool, used, current, onPick, onClose }: Props) {
  const [q, setQ] = useState('')
  const byId = useMemo(() => new Map(champions.map((c) => [c.id, c])), [champions])
  const list = useMemo(() => {
    const n = norm(q.trim())
    return champions.filter((c) => !n || norm(c.name).includes(n))
  }, [champions, q])
  const mine = Object.keys(pool)
    .map((id) => byId.get(id))
    .filter((c): c is Champion => !!c)

  const cell = (c: Champion) => (
    <button
      key={c.id}
      className={`pick ${used.has(c.id) && c.id !== current ? 'used' : ''}`}
      onClick={() => onPick(c.id)}
      aria-label={c.name}
    >
      <ChampionIcon champion={c} version={version} size={56} />
      <span>{c.name}</span>
    </button>
  )

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <strong>{title}</strong>
          <button className="btn small" onClick={onClose}>Cerrar</button>
        </div>
        <input
          className="search"
          type="search"
          placeholder="Buscar campeón…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        {current && (
          <button className="btn danger" onClick={() => onPick(null)}>Quitar campeón</button>
        )}
        {!q && mine.length > 0 && (
          <>
            <h3>Tu lista</h3>
            <div className="grid">{mine.map(cell)}</div>
            <h3>Todos</h3>
          </>
        )}
        <div className="grid">{list.map(cell)}</div>
        {list.length === 0 && <p className="muted">Sin resultados.</p>}
      </div>
    </div>
  )
}