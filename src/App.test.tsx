import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import App from './App.tsx'

test('home page says what PlateForward is', () => {
  render(<App />)

  expect(
    screen.getByRole('heading', { level: 1, name: 'PlateForward' }),
  ).toBeInTheDocument()
  expect(screen.getByText(/surplus food/i)).toBeInTheDocument()
})
