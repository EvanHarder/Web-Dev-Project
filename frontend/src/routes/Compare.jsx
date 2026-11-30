import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Comparison_Selection_Temp from '../components/Comparison_Selection_Temp'

//Added since we now need to grab data instead of passing through details
function normalizeVehicle(vehicle) {
  return {
    brand: vehicle.brand,
    model: vehicle.model,
    year: vehicle.year || vehicle.production_years || 'Not provided',
    vin: vehicle.vin || 'Not provided',
    engineSize: vehicle.engineSize || vehicle.engine_specs_title || vehicle.displacement || 'Not provided',
    transmission: vehicle.transmission || vehicle.gearbox || 'Not provided',
    bodyStyle: vehicle.bodyStyle || vehicle.body_style || 'Not provided',
    image: vehicle.image || vehicle.image_urls?.split(',')[0],
    production_years: vehicle.production_years || 'Not provided',
    cylinders: vehicle.cylinders || 'Not provided',
    displacement: vehicle.displacement || 'Not provided',
    power: vehicle.power || 'Not provided',
    torque: vehicle.torque || 'Not provided',
    fuel: vehicle.fuel || 'Not provided',
    gearbox: vehicle.gearbox || 'Not provided',
    drive_type: vehicle.drive_type || 'Not provided',
  }
}

function getHighestMetricIndexes(values, label) {
  const units = label === 'Power' ? 'BHP|HP|KW' : 'LB-FT|NM'
  const metricPattern = new RegExp(`([+-]?\\d+(?:\\.\\d+)?)\\s*(${units})\\b`, 'gi')
  const parsedValues = values.map((value) => {
    if (typeof value !== 'string') return []

    return Array.from(value.matchAll(metricPattern), (match) => ({
      amount: Number(match[1]),
      unit: match[2].toLowerCase(),
    }))
  })

  if (parsedValues.length < 2 || parsedValues.some((entries) => entries.length === 0)) {
    return new Set()
  }

  const sharedUnit = parsedValues[0].find(({ unit }) => (
    parsedValues.every((entries) => entries.some((entry) => entry.unit === unit))
  ))?.unit
  if (!sharedUnit) {
    return new Set()
  }

  const comparableValues = parsedValues.map((entries) => (
    entries.find((entry) => entry.unit === sharedUnit)
  ))
  const highestAmount = Math.max(...comparableValues.map((value) => value.amount))
  return new Set(
    comparableValues
      .map((value, index) => value.amount === highestAmount ? index : -1)
      .filter((index) => index !== -1)
  )
}

function Compare() {
  const location = useLocation()
  const { state } = location
  const initialCars = Array.isArray(state?.cars)
    ? state.cars
    : state?.data
      ? [state.data]
      : []
  const [showAddCar, setShowAddCar] = useState(false)
  const comparisonTableRef = useRef(null)
  const addCarTriggerRef = useRef(null)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.key])

  const handleComparisonScrollKeyDown = (event) => {
    if (event.target !== event.currentTarget) return

    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      event.currentTarget.scrollBy({
        left: event.key === 'ArrowLeft' ? -120 : 120,
        behavior: 'smooth',
      })
    }
  }

  const selectedCar = initialCars.length ? normalizeVehicle(initialCars[0]) : null

  const [comparisonCars, setComparisonCars] = useState(
    initialCars.map(normalizeVehicle)
  )

  const getDetails = (vehicle) => [
    { label: 'Make', value: vehicle.brand },
    { label: 'Model', value: vehicle.model },
    { label: 'Production Years', value: vehicle.production_years || vehicle.year },
    { label: 'Body Style', value: vehicle.bodyStyle },
    { label: 'Engine', value: vehicle.engineSize || vehicle.engine_specs_title },
    { label: 'Cylinders', value: vehicle.cylinders },
    { label: 'Displacement', value: vehicle.displacement },
    { label: 'Power', value: vehicle.power },
    { label: 'Torque', value: vehicle.torque },
    { label: 'Fuel', value: vehicle.fuel },
    { label: 'Transmission', value: vehicle.transmission || vehicle.gearbox },
    { label: 'Drivetrain', value: vehicle.drive_type },
  ]
  const comparisonDetails = comparisonCars.map(getDetails)

  const addVehicleToComparison = (vehicle) => {
    setComparisonCars((current) => [
      ...current,
      normalizeVehicle(vehicle),
    ])
    setShowAddCar(false)
  }

  const openAddCarDialog = (event) => {
    addCarTriggerRef.current = event.currentTarget
    setShowAddCar(true)
  }

  const removeVehicleFromComparison = (indexToRemove) => {
    setComparisonCars((current) => (
      current.length > 1
        ? current.filter((_, index) => index !== indexToRemove)
        : current
    ))
  }

  return (
    <section className="pt-24">
      {selectedCar ? (
        <>
          <div
            ref={comparisonTableRef}
            role="region"
            aria-label="Vehicle comparison table"
            aria-describedby="comparison-scroll-instructions"
            tabIndex={0}
            onKeyDown={handleComparisonScrollKeyDown}
            className="mt-6 overflow-x-auto rounded-lg border border-neutral-800 bg-neutral-950 shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
          >
            <p id="comparison-scroll-instructions" className="sr-only">
              Focus this region and use the left and right arrow keys to scroll horizontally.
            </p>
            <table className="w-full min-w-[700px] table-fixed border-collapse text-left">
            <caption className="sr-only">Vehicle specifications comparison</caption>
            <thead>
              <tr className="bg-neutral-900">
                <th scope="col" className="w-40 border-b border-neutral-800 p-4 text-sm font-medium text-neutral-300">
                  Specification
                </th>
                {comparisonCars.map((vehicle, index) => (
                  <th
                    key={`${vehicle.brand}-${vehicle.model}-${index}`}
                    scope="col"
                    className="min-w-[260px] border-b border-l border-neutral-800 p-4 align-top"
                  >
                    <div className="relative mb-4">
                      <img
                        className="block h-48 w-full object-contain"
                        src={vehicle.image}
                        alt={`${vehicle.brand} ${vehicle.model}`}
                      />
                      {comparisonCars.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeVehicleFromComparison(index)}
                          aria-label={`Remove ${vehicle.brand} ${vehicle.model} from comparison`}
                          className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-transparent text-3xl font-bold leading-none text-red-500 transition-colors hover:text-red-400 focus:outline-none focus:ring-2 focus:ring-red-300"
                        >
                          ×
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="text-2xl font-thin text-neutral-100">
                        {vehicle.brand} {vehicle.model}
                      </h2>
                      {index === comparisonCars.length - 1 && comparisonCars.length < 4 && (
                        <button
                          type="button"
                          onClick={openAddCarDialog}
                          className="rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm font-medium text-neutral-200 transition-all duration-300 hover:border-blue-500 hover:text-blue-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
                        >
                          Add another car
                        </button>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {comparisonDetails[0].map(({ label }, detailIndex) => {
                const values = comparisonDetails.map((details) => details[detailIndex].value)
                const highestIndexes = ['Power', 'Torque'].includes(label)
                  ? getHighestMetricIndexes(values, label)
                  : new Set()

                return (
                  <tr key={label} className="border-b border-neutral-800 last:border-b-0">
                    <th scope="row" className="bg-neutral-950 p-4 text-sm font-medium text-neutral-300">
                      {label}
                    </th>
                    {comparisonDetails.map((details, index) => (
                      <td
                        key={`${comparisonCars[index].brand}-${comparisonCars[index].model}-${label}`}
                        className="border-l border-neutral-800 bg-neutral-900 p-4 align-top text-neutral-100"
                      >
                        {details[detailIndex].value || 'Not provided'}
                        {highestIndexes.has(index) && (
                          <span
                            role="img"
                            className="ml-2 text-amber-400"
                            aria-label={`Highest ${label.toLowerCase()} value in matching units`}
                            title={`Highest ${label.toLowerCase()} value in matching units`}
                          >
                            ★
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
            </table>
          </div>
          {comparisonCars.length > 1 && (
            <div className="mt-4 flex justify-center">
              <p className="inline-flex items-center gap-2 rounded-md border border-neutral-800 bg-neutral-900/70 px-3 py-2 text-sm text-neutral-300">
                <span className="text-amber-400" aria-hidden="true">★</span>
                Marks the highest Power or Torque.
              </p>
            </div>
          )}
        </>
      ) : (
        <div className="mt-6 rounded-lg border border-gray-200 bg-gray-50 p-6 shadow-sm">
          <p className="text-gray-600">Choose a vehicle from the home page to start comparing.</p>
          <Link to="/" className="mt-4 inline-block text-blue-700 underline">Browse vehicles</Link>
        </div>
      )}

      {showAddCar && (
        <Comparison_Selection_Temp
          fallbackFocusRef={comparisonTableRef}
          returnFocusRef={addCarTriggerRef}
          onVehicleSelect={addVehicleToComparison}
          onCancel={() => setShowAddCar(false)}
        />
      )}
    </section>
  )
}

export default Compare
