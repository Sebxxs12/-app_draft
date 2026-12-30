import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'

const files: Record<string, unknown> = {
  'meta.json': { version: '16.1.1', locale: 'es_MX', updatedAt: '' },
  'champions.json': [
    { id: 'Gwen', key: '887', name: 'Gwen', title: '', tags: [], image: 'Gwen.png' },
    { id: 'Lux', key: '99', name: 'Lux', title: '', tags: [], image: 'Lux.png' },
    { id: 'Kayn', key: '141', name: 'Kayn', title: '', tags: [], image: 'Kayn.png' },
  ],
  'items.json': [],
  'runes.json': [],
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
})