import { useEffect, useState } from 'react'
import usersData from '../data/users.json'
import { AuthContext } from './useAuth'

const USERS_KEY = 'autovault-users'
const CURRENT_USER_KEY = 'autovault-current-user'

//read a saved value from localStorage,
function loadFromStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : fallback
  } catch {
    return fallback
  }
}

export function AuthProvider({ children }) {
  // all accounts
  const [users, setUsers] = useState(() => loadFromStorage(USERS_KEY, usersData))

  //only logged-in user's id is stored
  const [currentUserId, setCurrentUserId] = useState(() =>
    loadFromStorage(CURRENT_USER_KEY, null)
  )

  //save to localStorage whenever changed
  useEffect(() => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users))
  }, [users])

  useEffect(() => {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(currentUserId))
  }, [currentUserId])

  //derived state: no second copy of the user that could get out of sync
  const currentUser = users.find((u) => u.id === currentUserId) ?? null

  const login = (email, password) => {
    const user = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    )
    if (!user) return false
    setCurrentUserId(user.id)
    return true
  }

  //creates a new account unless the email is already used, then logs in
  const signup = ({ name, email, password }) => {
    const cleanEmail = email.trim()
    const taken = users.some((u) => u.email.toLowerCase() === cleanEmail.toLowerCase())
    if (taken) {
      return { ok: false, error: 'An account with that email already exists.' }
    }

    const newUser = { id: Date.now(), name: name.trim(), email: cleanEmail, password, savedCars: [] }
    setUsers((prev) => [...prev, newUser])
    setCurrentUserId(newUser.id)
    return { ok: true }
  }

  const logout = () => setCurrentUserId(null)

  //replaces the logged-in user in the list without mutating it
  const updateCurrentUser = (update) => {
    setUsers((prev) => prev.map((u) => (u.id === currentUserId ? update(u) : u)))
  }

  const updateName = (name) => updateCurrentUser((u) => ({ ...u, name }))

  const isSaved = (model) =>
    currentUser ? currentUser.savedCars.some((car) => car.model === model) : false

  const saveCar = (car) =>
    updateCurrentUser((u) =>
      u.savedCars.some((saved) => saved.model === car.model)
        ? u
        : { ...u, savedCars: [...u.savedCars, car] }
    )

  const removeCar = (model) =>
    updateCurrentUser((u) => ({
      ...u,
      savedCars: u.savedCars.filter((car) => car.model !== model),
    }))

  const value = { currentUser, login, signup, logout, updateName, isSaved, saveCar, removeCar }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

