import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import Comparison_Selection_Temp from '../components/Comparison_Selection_Temp'
import SaveButton from '../components/SaveButton'

function Detail() {
  const location = useLocation()
  const { state } = location
  const navigate = useNavigate()
  const car = state?.data
  const [showComparisonSelection, setShowComparisonSelection] = useState(false)
  const compareButtonRef = useRef(null)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.key])

  console.log('Detail state:', car)
  /* add fall back if car is undefined */
  /* (search database) */

  if (!car) {
    return (
      <section className="pt-16">
        <div className="relative">
          <img
            src="/image.png"
            alt="Featured car"
            className="relative top-0 left-0 h-110 w-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-neutral-900 to-transparent" />
        </div>
        <div className="mx-auto max-w-6xl px-4 py-8 text-center text-neutral-200">
          <p>Please select a car first.</p>
          <Link to="/" className="mt-4 inline-block text-blue-400 underline hover:text-blue-300">
            Go to Home
          </Link>
        </div>
      </section>
    )
  }

  const details = [
  { label: 'Make', value: car.brand },
  { label: 'Model', value: car.model },
  { label: 'Production Years', value: car.production_years },
  { label: 'Body Style', value: car.body_style },
  { label: 'Engine', value: car.engine_specs_title },
  { label: 'Cylinders', value: car.cylinders },
  { label: 'Displacement', value: car.displacement },
  { label: 'Power', value: car.power },
  { label: 'Torque', value: car.torque },
  { label: 'Fuel', value: car.fuel },
  { label: 'Transmission', value: car.gearbox },
  { label: 'Drivetrain', value: car.drive_type },
]
  const image = car.image_urls?.split(',')[0]?.trim() || '/image.png'

  const openComparison = (secondCar) => {
    navigate('/compare', { state: { cars: [car, secondCar] } })
  }

  const openComparisonSelector = (event) => {
    compareButtonRef.current = event.currentTarget
    setShowComparisonSelection(true)
  }

  return (
    <section className="pt-24">
      <article className="overflow-hidden rounded-lg border border-neutral-800 bg-neutral-950 shadow-md">
        <div className="flex h-64 items-center justify-center bg-neutral-900 p-4 md:h-96">
          <img
            className="h-full w-full object-contain"
            src={image}
            alt={`${car.brand} ${car.model}`}
          />
        </div>

        <div className="p-5 md:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-3xl font-thin text-neutral-100">
              {car.brand} {car.model}
            </h2>
            <div className="flex flex-wrap gap-3">
              {/*save/unsave button*/}
              <SaveButton car={car} />
              <button
              ref={compareButtonRef}
              type="button"
              onClick={openComparisonSelector}
              aria-label={`Compare ${car.brand} ${car.model}`}
              className="rounded-md border border-neutral-700 bg-neutral-900 px-4 py-2 font-medium text-neutral-200 transition-all duration-300 hover:border-blue-500 hover:text-blue-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
            >
              Compare
            </button>
            </div>
          </div>
          <dl className="space-y-3">
            {details.map(({ label, value }) => (
              <div key={label} className="grid grid-cols-[minmax(10rem,auto)_1fr] gap-4 rounded-lg border border-neutral-800 bg-neutral-900 p-4">
                <dt className="font-medium text-neutral-300">{label}</dt>
                <dd className="text-neutral-100">{value || 'Not provided'}</dd>
              </div>
            ))}
          </dl>
        </div>
      </article>
      {showComparisonSelection && (
        <Comparison_Selection_Temp
          returnFocusRef={compareButtonRef}
          onVehicleSelect={openComparison}
          onCancel={() => setShowComparisonSelection(false)}
        />
      )}
    </section>
  )
}

export default Detail