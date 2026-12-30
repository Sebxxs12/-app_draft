import { useCallback, useEffect, useMemo, useState } from 'react'
import './App.css'
import { useBridge } from './bridge/useBridge.ts'
import { DraftScreen } from './components/DraftScreen.tsx'
import { PlanScreen } from './components/PlanScreen.tsx'
import { SettingsScreen } from './components/SettingsScreen.tsx'
import { useGameData } from './data/useGameData.ts'
import { emptyDraft, type Draft } from './draft/draft.ts'
import { getAttributes } from './engine/attributes.ts'
import { recommend } from './engine/recommend.ts'
import { loadSettings, saveSettings, type Settings } from './settings/settings.ts'
import type { Role } from './types.ts'

function initialBridgeCode(): string {
  try {
    return new URLSearchParams(window.location.search).get('code') ?? ''
  } catch {
    return ''
  }
}

export default function App() {
  const state = useGameData()
  const [tab, setTab] = useState<'draft' | 'plan' | 'ajustes'>('draft')
  const [settings, setSettings] = useState<Settings>(() => loadSettings())
  const [draft, setDraft] = useState<Draft>(emptyDraft)
  const [planChamp, setPlanChamp] = useState<string | null>(null)
  const [bridgeCode, setBridgeCode] = useState<string>(initialBridgeCode)
  const [bridgeOn, setBridgeOn] = useState<boolean>(() => initialBridgeCode().length > 0)

  useEffect(() => saveSettings(settings), [settings])

  const handleBridgeRole = useCallback((role: Role) => {
    setSettings((prev) => (prev.role === role ? prev : { ...prev, role }))
  }, [])

  const bridge = useBridge({
    enabled: bridgeOn,
    code: bridgeCode,
    champions: state.status === 'ready' ? state.data.champions : [],
    onDraft: setDraft,
    onRole: handleBridgeRole,
  })

  const recommendations = useMemo(() => {
    if (state.status !== 'ready') return []
    const byId = new Map(state.data.champions.map((c) => [c.id, c]))
    return recommend({
      role: settings.role,
      draft,
      settings,
      attrOf: (id) => {
        const c = byId.get(id)
        return c ? getAttributes(c) : undefined
      },
      nameOf: (id) => byId.get(id)?.name ?? id,
      stats: state.stats,
    })
  }, [state, settings, draft])

  const inspect = (id: string) => {
    setPlanChamp(id)
    setTab('plan')
  }

  return (
    <main className="app">
      <header>
        <h1>Asistente de Draft LoL</h1>
        <nav className="tabs three">
          <button className={tab === 'draft' ? 'on' : ''} onClick={() => setTab('draft')}>Draft</button>
          <button className={tab === 'plan' ? 'on' : ''} onClick={() => setTab('plan')}>Plan</button>
          <button className={tab === 'ajustes' ? 'on' : ''} onClick={() => setTab('ajustes')}>Ajustes</button>
        </nav>
        {(bridgeCode || bridgeOn) && (
          <div className="bridge-bar">
            <span>
              PC:{' '}
              {bridge.status === 'connected'
                ? 'en vivo'
                : bridge.status === 'waiting'
                  ? 'esperando champ select'
                  : bridge.status === 'error'
                    ? bridge.error
                    : bridge.status === 'connecting'
                      ? 'conectando…'
                      : 'manual'}
            </span>
            <input
              aria-label="Código del PC"
              value={bridgeCode}
              onChange={(e) => setBridgeCode(e.target.value)}
              placeholder="Código"
            />
            <button className="btn small" onClick={() => setBridgeOn((v) => !v)}>
              {bridgeOn ? 'Pausar' : 'Conectar'}
            </button>
          </div>
        )}
      </header>
      {state.status === 'loading' && <p className="muted">Cargando datos…</p>}
      {state.status === 'error' && <p className="error">{state.message}</p>}
      {state.status === 'ready' && tab === 'draft' && (
        <DraftScreen
          data={state.data}
          settings={settings}
          draft={draft}
          recommendations={recommendations}
          onChange={setDraft}
          onInspect={inspect}
        />
      )}
      {state.status === 'ready' && tab === 'plan' && (
        <PlanScreen
          data={state.data}
          settings={settings}
          draft={draft}
          recommendations={recommendations}
          selectedId={planChamp}
          onSelect={setPlanChamp}
        />
      )}
      {state.status === 'ready' && tab === 'ajustes' && (
        <SettingsScreen data={state.data} settings={settings} onChange={setSettings} />
      )}
      <footer className="legal">
        Proyecto personal sin fines comerciales. No está avalado por Riot Games ni refleja sus opiniones.
      </footer>
    </main>
  )
}
