import { useState } from 'react'
import { useAuth } from '../context/useAuth'
import Login from './Login'
import Signup from './Signup'
import UserDetails from '../components/UserDetails'
import SavedCars from '../components/SavedCars'

function Profile() {
  //state now comes from AuthContext and localStorage
  const { currentUser, login, signup, logout, updateName, removeCar } = useAuth()

  //which form to show when logged out
  const [showSignup, setShowSignup] = useState(false)

  const handleLogout = () => {
    logout()
    setShowSignup(false)
  }

  const pageClass = 'mx-auto max-w-5xl px-4 pt-28 pb-8 text-neutral-100'

  //if not logged in show signup or login
  if (!currentUser) {
    return (
      <main className={pageClass}>
        {showSignup ? (
          <Signup onSignup={signup} onSwitch={() => setShowSignup(false)} />
        ) : (
          <Login onLogin={login} onSwitch={() => setShowSignup(true)} />
        )}
      </main>
    )
  }

  //showing profile after logging in
  return (
    <main className={pageClass}>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">User profile</h1>
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-lg border border-neutral-700 px-4 py-2 text-sm hover:border-blue-500 hover:text-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
        >
          Sign out
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-6 items-start">
        {/* key resets the form if a different user logs in */}
        <UserDetails key={currentUser.id} user={currentUser} onSave={updateName} />
        <SavedCars cars={currentUser.savedCars} onRemove={removeCar} />
      </div>
    </main>
  )
}

export default Profile
