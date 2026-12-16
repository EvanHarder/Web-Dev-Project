// @vitest-environment jsdom
// AI-assisted - see AI-USAGE.md #7
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import '@testing-library/jest-dom'

import { getCarModels } from '../lib/api'
import Detail from '../routes/Detail'
import FeaturedCars from './FeaturedCars'

vi.mock('../lib/api', () => ({
  getCarModels: vi.fn(),
}))

const vehicle = {
  brand: 'TOYOTA',
  model: 'TOYOTA Camry',
  production_years: '2020-2024',
  body_style: 'Sedan',
  engine_specs_title: '2.5L',
  cylinders: '4',
  displacement: '2.5 L',
  power: '203 HP',
  torque: '184 lb-ft',
  fuel: 'Petrol',
  gearbox: 'Automatic',
  drive_type: 'FWD',
  image_urls: 'camry.jpg',
}

describe('Featured cars', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.spyOn(Math, 'random').mockReturnValue(0)
    window.scrollTo = vi.fn()
    getCarModels.mockResolvedValue([vehicle])
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  test('loads a car from the catalog and opens its detail page', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route
            path="/"
            element={<FeaturedCars makes={[{ make: 'TOYOTA' }]} />}
          />
          <Route path="/detail/:model" element={<Detail />} />
        </Routes>
      </MemoryRouter>
    )

    const vehicleLink = await screen.findByRole('link', {
      name: 'View details for TOYOTA Camry',
    })
    expect(vehicleLink).toHaveAttribute('href', '/detail/TOYOTA%20Camry')
    expect(getCarModels).toHaveBeenCalledWith('TOYOTA')

    fireEvent.click(vehicleLink)

    expect(await screen.findByRole('heading', { name: 'TOYOTA TOYOTA Camry' }))
      .toBeInTheDocument()
  })

  test('the right arrow loads a different set of cars', async () => {
    getCarModels.mockImplementation(async (make) => [
      { ...vehicle, brand: make, model: `${make} One` },
      { ...vehicle, brand: make, model: `${make} Two` },
    ])

    render(
      <MemoryRouter>
        <FeaturedCars makes={[{ make: 'TOYOTA' }, { make: 'HONDA' }]} />
      </MemoryRouter>
    )

    expect(await screen.findAllByRole('link', { name: /One/ })).toHaveLength(2)
    fireEvent.click(screen.getByRole('button', { name: 'Show a new set of featured cars' }))

    expect(await screen.findAllByRole('link', { name: /Two/ })).toHaveLength(2)
  })
})
