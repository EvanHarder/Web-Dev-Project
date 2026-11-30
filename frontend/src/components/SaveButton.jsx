import { Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

const buttonClass =
  'rounded-md border border-neutral-700 bg-neutral-900 px-4 py-2 font-medium text-neutral-200 hover:border-blue-500 hover:text-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all duration-300'

//save/unsave a car for the user 
function SaveButton({ car }) {
  const auth = useAuth()
  if (!auth || !car) return null

  const { currentUser, isSaved, saveCar, removeCar } = auth

  if (!currentUser) {
    return (
      <Link to="/profile" className={buttonClass}>
        Log in to save
      </Link>
    )
  }

  const saved = isSaved(car.model)

  return (
    <button
      type="button"
      onClick={() => (saved ? removeCar(car.model) : saveCar(car))}
      className={buttonClass}
    >
      <span aria-hidden="true" className="mr-1 text-amber-400">{saved ? '★' : '☆'}</span>
      {saved ? 'Saved' : 'Save car'}
    </button>
  )
}

export default SaveButton
