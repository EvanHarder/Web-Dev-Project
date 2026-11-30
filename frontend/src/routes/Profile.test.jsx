import { test, expect, describe, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import '@testing-library/jest-dom'

import Profile from './Profile'
import SaveButton from '../components/SaveButton'
import { AuthProvider } from '../context/AuthProvider'

const mockCar = {
  brand: 'TOYOTA',
  model: 'TOYOTA Camry',
  image_urls: 'camry.jpg',
  description: 'A mid-size sedan.',
}

function renderWithAuth(ui) {
  return render(
    <MemoryRouter>
      <AuthProvider>{ui}</AuthProvider>
    </MemoryRouter>
  )
}

async function logInAsDemo(user) {
  await user.type(screen.getByLabelText('Email'), 'demo@autovault.com')
  await user.type(screen.getByLabelText('Password'), 'demo1234')
  await user.click(screen.getByRole('button', { name: 'Log in' }))
}

// each test starts logged out with only the demo account
beforeEach(() => {
  localStorage.clear()
})

describe('Login', () => {
  test('shows an error for a wrong password', async () => {
    const user = userEvent.setup()
    renderWithAuth(<Profile />)

    await user.type(screen.getByLabelText('Email'), 'demo@autovault.com')
    await user.type(screen.getByLabelText('Password'), 'wrongpass')
    await user.click(screen.getByRole('button', { name: 'Log in' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Incorrect email or password.')
  })

  test('logs in and stays logged in after a refresh (localStorage)', async () => {
    const user = userEvent.setup()
    const { unmount } = renderWithAuth(<Profile />)

    await logInAsDemo(user)
    expect(screen.getByRole('heading', { name: 'User profile' })).toBeInTheDocument()

    // unmounting + rendering again is like refreshing the page
    unmount()
    renderWithAuth(<Profile />)
    expect(screen.getByRole('heading', { name: 'User profile' })).toBeInTheDocument()
  })
})

describe('Sign up', () => {
  async function fillSignup(user, password, confirm) {
    await user.click(screen.getByRole('button', { name: 'Sign up' }))
    await user.type(screen.getByLabelText('Name'), 'Ramisa')
    await user.type(screen.getByLabelText('Email'), 'ramisa@example.com')
    await user.type(screen.getByLabelText('Password'), password)
    await user.type(screen.getByLabelText('Confirm password'), confirm)
    await user.click(screen.getByRole('button', { name: 'Create account' }))
  }

  test('rejects a password shorter than 8 characters', async () => {
    const user = userEvent.setup()
    renderWithAuth(<Profile />)
    await fillSignup(user, 'short', 'short')
    expect(screen.getByRole('alert')).toHaveTextContent('Password must be at least 8 characters.')
  })

  test('rejects passwords that do not match', async () => {
    const user = userEvent.setup()
    renderWithAuth(<Profile />)
    await fillSignup(user, 'password123', 'password456')
    expect(screen.getByRole('alert')).toHaveTextContent('Passwords do not match.')
  })

  test('creates an account and logs the new user in', async () => {
    const user = userEvent.setup()
    renderWithAuth(<Profile />)
    await fillSignup(user, 'password123', 'password123')
    expect(screen.getByRole('heading', { name: 'User profile' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Ramisa' })).toBeInTheDocument()
  })
})

describe('Saved cars', () => {
  test('saving a car on the detail button shows it on the profile, and remove deletes it', async () => {
    const user = userEvent.setup()
    renderWithAuth(
      <>
        <SaveButton car={mockCar} />
        <Profile />
      </>
    )

    // logged out: the button asks you to log in instead
    expect(screen.getByRole('link', { name: 'Log in to save' })).toBeInTheDocument()

    await logInAsDemo(user)
    expect(screen.getByText(/No saved cars yet/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Save car/ }))
    expect(screen.getByText('TOYOTA Camry')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Saved/ })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Remove TOYOTA Camry from saved cars' }))
    expect(screen.getByText(/No saved cars yet/)).toBeInTheDocument()
  })
})