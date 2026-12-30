import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('App', () => {
  it('muestra el título', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: /asistente de draft/i })).toBeInTheDocument()
  })
})
