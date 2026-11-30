import { createContext, useContext } from 'react'

// holds the user data so any page can use it
export const AuthContext = createContext(null)

// lets a component get the user data and functions
export function useAuth() {
  return useContext(AuthContext)
}