import { test, expect, describe, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import '@testing-library/jest-dom'

import Card from './Card'
import { AuthProvider } from '../context/AuthProvider'

const mockCar = {
  brand: 'TOYOTA',
  model: 'TOYOTA Camry',
  image_urls: 'camry.jpg',
  description: 'A mid-size sedan.',
}

function renderCard() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <Card car={mockCar} type="model" />
      </AuthProvider>
    </MemoryRouter>
  )
}

beforeEach(() => {
  localStorage.clear()
})

describe('Quick save star on car cards', () => {
  test('logged out: the star links to the login page', () => {
    renderCard()
    expect(screen.getByRole('link', { name: 'Log in to save cars' })).toHaveAttribute('href', '/profile')
  })

  test('logged in: clicking the star saves the car, clicking again unsaves it', async () => {
    // start already logged in as the demo user (id 1)
    localStorage.setItem('autovault-current-user', '1')
    const user = userEvent.setup()
    renderCard()

    const star = screen.getByRole('button', { name: 'Save TOYOTA Camry' })
    expect(star).toHaveAttribute('aria-pressed', 'false')

    await user.click(star)
    expect(star).toHaveAttribute('aria-pressed', 'true')
    expect(localStorage.getItem('autovault-users')).toContain('TOYOTA Camry')

    await user.click(star)
    expect(star).toHaveAttribute('aria-pressed', 'false')
    expect(localStorage.getItem('autovault-users')).not.toContain('TOYOTA Camry')
  })
})