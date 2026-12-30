import { useEffect, useState } from 'react'
import type { Draft } from '../draft/draft.ts'
import type { Champion, Role } from '../types.ts'
import { ROLES } from '../types.ts'

export type BridgePayload = {
  inChampSelect: boolean
  ally: (number | null)[]
  enemy: (number | null)[]
  bans: (number | null)[]
  myRole: Role | null
}

export function mapBridgeDraft(payload: BridgePayload, champions: Champion[]): Draft {
  const byKey = new Map(champions.map((c) => [Number(c.key), c.id]))
  const mapList = (xs: (number | null)[], len: number) =>
    Array.from({ length: len }, (_, i) => {
      const k = xs[i]
      return k ? (byKey.get(k) ?? null) : null
    })
  return {
    ally: mapList(payload.ally, 5),
    enemy: mapList(payload.enemy, 5),
    bans: mapList(payload.bans, 10),
  }
}

export type BridgeStatus = 'off' | 'connecting' | 'connected' | 'waiting' | 'error'

export function useBridge(opts: {
  enabled: boolean
  code: string
  champions: Champion[]
  onDraft: (d: Draft) => void
  onRole: (r: Role) => void
}): { status: BridgeStatus; error: string | null } {
  const { enabled, code, champions, onDraft, onRole } = opts
  const active = enabled && code.trim().length > 0 && champions.length > 0
  const [status, setStatus] = useState<BridgeStatus>('connecting')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!active) return
    let alive = true
    const poll = async () => {
      try {
        const res = await fetch('/api/draft', { headers: { 'X-Bridge-Code': code.trim() } })
        if (!alive) return
        if (res.status === 401) {
          setStatus('error')
          setError('Código incorrecto')
          return
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const payload = (await res.json()) as BridgePayload
        setError(null)
        if (!payload.inChampSelect) {
          setStatus('waiting')
          return
        }
        setStatus('connected')
        onDraft(mapBridgeDraft(payload, champions))
        if (payload.myRole && ROLES.includes(payload.myRole)) onRole(payload.myRole)
      } catch {
        if (!alive) return
        setStatus('error')
        setError('Sin conexión con el PC (modo manual activo)')
      }
    }
    void poll()
    const id = setInterval(poll, 2000)
    return () => {
      alive = false
      clearInterval(id)
    }
  }, [active, code, champions, onDraft, onRole])

  return active ? { status, error } : { status: 'off', error: null }
}
