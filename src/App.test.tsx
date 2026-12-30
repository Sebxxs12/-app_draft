import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'

const files: Record<string, unknown> = {
  'meta.json': { version: '16.1.1', locale: 'es_MX', updatedAt: '' },
  'champions.json': [
    { id: 'Gwen', key: '887', name: 'Gwen', title: '', tags: ['Fighter'], image: 'Gwen.png', info: { attack: 7, defense: 4, magic: 5, difficulty: 5 }, attackRange: 150 },
    { id: 'Lux', key: '99', name: 'Lux', title: '', tags: ['Mage'], image: 'Lux.png', info: { attack: 2, defense: 4, magic: 9, difficulty: 5 }, attackRange: 550 },
    { id: 'Kayn', key: '141', name: 'Kayn', title: '', tags: ['Fighter'], image: 'Kayn.png', info: { attack: 10, defense: 6, magic: 1, difficulty: 8 }, attackRange: 175 },
  ],
  'items.json': [
    { id: '6653', name: 'El Tormento de Liandry', gold: 3000, image: '6653.png', tags: [] },
    { id: '3115', name: 'Diente de Nashor', gold: 3000, image: '3115.png', tags: [] },
    { id: '3157', name: 'Reloj de Arena de Zhonya', gold: 3250, image: '3157.png', tags: [] },
    { id: '3020', name: 'Botas del Hechicero', gold: 1100, image: '3020.png', tags: ['Boots'] },
  ],
  'runes.json': [
    { id: 8000, key: 'Precision', name: 'Precisión', icon: 'p.png', slots: [[{ id: 8010, key: 'Conqueror', name: 'Conquistador', icon: 'c.png' }]] },
    { id: 8200, key: 'Sorcery', name: 'Brujería', icon: 's.png', slots: [[{ id: 8230, key: 'PhaseRush', name: 'Irrupción de Fase', icon: 'pr.png' }]] },
    { id: 8300, key: 'Inspiration', name: 'Inspiración', icon: 'i.png', slots: [[]] },
  ],
  'spells.json': [
    { id: 'SummonerFlash', name: 'Destello', image: 'SummonerFlash.png' },
    { id: 'SummonerSmite', name: 'Castigo', image: 'SummonerSmite.png' },
    { id: 'SummonerDot', name: 'Ignición', image: 'SummonerDot.png' },
  ],
  'stats.json': { patch: null, generatedAt: null, champions: {} },
}

beforeEach(() => {
  localStorage.clear()
  vi.stubGlobal('fetch', async (url: string) => {
    const data = files[url.split('/').pop()!]
    return { ok: data !== undefined, status: 200, json: async () => data }
  })
})

describe('App', () => {
  it('muestra el título y carga los datos', async () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: /asistente de draft/i })).toBeInTheDocument()
    expect(await screen.findByText(/Tu rol/)).toBeInTheDocument()
  })

  it('permite elegir un campeón para un slot de aliado', async () => {
    render(<App />)
    await screen.findByText(/Tu rol/)
    fireEvent.click(screen.getAllByRole('button', { name: /Jungla: vacío/ })[0])
    fireEvent.click(screen.getAllByRole('button', { name: 'Kayn' })[0])
    await waitFor(() => expect(screen.getByRole('button', { name: /Jungla: Kayn/ })).toBeInTheDocument())
  })

  it('guarda el rol elegido en los ajustes', async () => {
    render(<App />)
    fireEvent.click(await screen.findByRole('button', { name: 'Ajustes' }))
    fireEvent.click(screen.getAllByRole('button', { name: 'Mid' })[0])
    expect(JSON.parse(localStorage.getItem('draft-lol-settings-v2')!).role).toBe('mid')
  })

  it('muestra sugerencias y permite abrir el plan de partida', async () => {
    render(<App />)
    expect(await screen.findByText(/Sugerencias/)).toBeInTheDocument()
    fireEvent.click(screen.getAllByRole('button', { name: /Ver runas, build y plan/i })[0])
    expect(await screen.findByText(/Plan de partida/i)).toBeInTheDocument()
    expect(screen.getByText(/Principal amenaza rival/i)).toBeInTheDocument()
  })
})