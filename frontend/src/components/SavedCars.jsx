import { Link } from 'react-router-dom'
import Card from './Card'

function SavedCars({ cars, onRemove }) {
  return (
    <section aria-labelledby="saved-cars-heading">
      <div className="flex items-center justify-between mb-4">
        <h2 id="saved-cars-heading" className="text-2xl font-bold">Saved cars</h2>
        {/* adding a car sends the user to the browse page */}
        <Link to="/" className="rounded-lg border border-neutral-700 px-4 py-2 text-sm hover:border-blue-500 hover:text-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40">
          Add a car
        </Link>
      </div>

      {cars.length === 0 ? (
        <p className="text-neutral-400">No saved cars yet. Browse our collection and press "Save car" on a vehicle.</p>
      ) : (
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {cars.map((car) => (
            <li key={car.model} className="flex flex-col gap-2">
              <Card car={car} type="model" />
              <button
                type="button"
                onClick={() => onRemove(car.model)}
                aria-label={`Remove ${car.model} from saved cars`}
                className="rounded-lg border border-neutral-700 px-4 py-2 text-sm text-red-400 hover:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-300"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default SavedCars
