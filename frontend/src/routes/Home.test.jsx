import { test, expect, describe, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import '@testing-library/jest-dom'

import { getCarModels } from '../lib/api'
import Home from './Home'

vi.mock('../lib/api', () => ({
  getCarBrands: vi.fn(),
  getCarModels: vi.fn(),
  isCancelled: vi.fn((error) => error?.name === 'CanceledError'),
}))

function renderModelsPage() {
  return render(
    <MemoryRouter initialEntries={['/Toyota']}>
      <Routes>
        <Route path="/:make" element={<Home type="model" />} />
      </Routes>
    </MemoryRouter>
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  window.scrollTo = vi.fn()
})

describe('Home live data', () => {
  test('shows an error message when models fail to load', async () => {
    getCarModels.mockRejectedValue(new Error('Network Error'))
    renderModelsPage()

    expect(await screen.findByText(/Error fetching Toyota models/i)).toBeInTheDocument()
  })

  test('cancels the request when you leave the page before it finishes', () => {
    getCarModels.mockReturnValue(new Promise(() => {}))
    const { unmount } = renderModelsPage()

    const signal = getCarModels.mock.calls[0][1]
    expect(signal.aborted).toBe(false)

    unmount()
    expect(signal.aborted).toBe(true)
  })
})