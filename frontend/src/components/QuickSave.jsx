import { Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

const starClass =
  'absolute right-2 top-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-neutral-950/80 text-2xl leading-none text-amber-400 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-amber-300 transition-all duration-200'

//star in the corner of car card for quick saving while browsing
function QuickSave({ car }) {
  const auth = useAuth()
  if (!auth || !car?.model) return null

  const { currentUser, isSaved, saveCar, removeCar } = auth

  if (!currentUser) {
    return (
      <Link to="/profile" aria-label="Log in to save cars" title="Log in to save cars" className={starClass}>
        <span aria-hidden="true">☆</span>
      </Link>
    )
  }

  const saved = isSaved(car.model)

  return (
    <button
      type="button"
      onClick={() => (saved ? removeCar(car.model) : saveCar(car))}
      aria-pressed={saved}
      aria-label={`Save ${car.model}`}
      title={saved ? 'Saved' : 'Save car'}
      className={starClass}
    >
      <span aria-hidden="true">{saved ? '★' : '☆'}</span>
    </button>
  )
}

export default QuickSave