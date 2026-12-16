// @vitest-environment jsdom

import { beforeEach, describe, expect, test, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import '@testing-library/jest-dom'

import Compare from './Compare'

vi.mock('../lib/api', () => ({
  getCarBrands: vi.fn().mockResolvedValue({ makes: [] }),
  getCarModels: vi.fn().mockResolvedValue([]),
}))

const cars = [
  {
    brand: 'Acme',
    model: 'Roadster',
    production_years: '2020-2024',
    body_style: 'Coupe',
    engine_specs_title: 'V6',
    cylinders: '6',
    displacement: '3.0 L',
    power: '213.3 KW @ 6200 RPM290 HP @ 6200 RPM286 BHP @ 6200 RPM',
    torque: '267 lb-ft @ 4700 RPM362 Nm @ 4700 RPM',
    combined: '30 mpg US',
    unladen_weight: '3000 lbs',
    fuel_capacity: '15 L',
    cargo_volume: '400 L',
    fuel: 'Petrol',
    gearbox: 'Automatic',
    drive_type: 'AWD',
    image_urls: 'acme.jpg',
  },
  {
    brand: 'Bravo',
    model: 'Touring',
    production_years: '2021-2025',
    body_style: 'Sedan',
    engine_specs_title: 'V8',
    cylinders: '8',
    displacement: '4.0 L',
    power: '404.2 KW @ 6000 RPM550 HP @ 6000 RPM544 BHP @ 6000 RPM',
    torque: '568 lb-ft @ 4500 RPM770 Nm @ 4500 RPM',
    combined: '35 mpg US',
    unladen_weight: '3500 lbs',
    fuel_capacity: '20 L',
    cargo_volume: '500 L',
    fuel: 'Petrol',
    gearbox: 'Automatic',
    drive_type: 'RWD',
    image_urls: 'bravo.jpg',
  },
]

function renderComparison(comparisonCars = cars) {
  return render(
    <MemoryRouter
      initialEntries={[{
        pathname: '/compare',
        state: { cars: comparisonCars },
      }]}
    >
      <Compare />
    </MemoryRouter>
  )
}

describe('Compare page', () => {
  beforeEach(() => {
    window.scrollTo = vi.fn()
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.setAttribute('open', '')
    }
    HTMLDialogElement.prototype.close = function close() {
      this.removeAttribute('open')
    }
  })

  test('marks the best values for the numeric graph metrics', () => {
    renderComparison()

    expect(screen.getByText('Acme Roadster')).toBeInTheDocument()
    expect(screen.getByText('Bravo Touring')).toBeInTheDocument()

    expect(screen.getAllByLabelText(/Best .* value in matching units/)).toHaveLength(6)
    expect(screen.getByLabelText('Best power value in matching units').closest('td'))
      .toHaveTextContent('404.2 KW')
    expect(screen.getByLabelText('Best torque value in matching units').closest('td'))
      .toHaveTextContent('568 lb-ft')
    expect(screen.getByLabelText('Best combined mpg value in matching units').closest('td'))
      .toHaveTextContent('35 mpg US')
    expect(screen.getByLabelText('Best curb weight value in matching units').closest('td'))
      .toHaveTextContent('3000 lbs')
    expect(screen.getByLabelText('Best fuel capacity value in matching units').closest('td'))
      .toHaveTextContent('20 L')
    expect(screen.getByLabelText('Best cargo volume value in matching units').closest('td'))
      .toHaveTextContent('500 L')
  })

  test('removes the selected car and keeps the remaining car in the comparison', () => {
    renderComparison()

    fireEvent.click(
      screen.getByRole('button', { name: 'Remove Bravo Touring from comparison' })
    )

    expect(screen.queryByText('Bravo Touring')).not.toBeInTheDocument()
    expect(screen.getByText('Acme Roadster')).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Remove Acme Roadster from comparison' })
    ).not.toBeInTheDocument()
  })

  test('opens an accessible dialog and restores focus when Escape closes it', () => {
    renderComparison()
    const openButton = screen.getByRole('button', { name: 'Add another car' })

    fireEvent.click(openButton)

    const dialog = screen.getByRole('dialog', { name: 'Add another comparison?' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')

    fireEvent(dialog, new Event('cancel', { cancelable: true }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(openButton).toHaveFocus()
  })
})
