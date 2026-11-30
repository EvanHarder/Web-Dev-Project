import { useState } from 'react'

const inputClass =
  'block w-full p-3 text-sm border border-neutral-700 rounded-lg bg-neutral-800 text-white focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 focus:outline-none'

function Login({ onLogin, onSwitch }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    const success = onLogin(email, password)
    if (!success) {
      setError('Incorrect email or password.')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-sm space-y-4">
      <h1 className="text-2xl font-bold">Log in</h1>
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-neutral-300 mb-1">Email</label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium text-neutral-300 mb-1">Password</label>
        <input
          id="password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass}
        />
      </div>

      <button type="submit" className="w-full rounded-lg bg-(--accent) p-3 font-medium text-neutral-950 focus:outline-none focus:ring-2 focus:ring-white">
        Log in
      </button>

      <p className="text-sm text-neutral-400">No account?{' '}
        <button type="button" onClick={onSwitch} className="underline text-neutral-200 hover:text-blue-400">Sign up</button>
      </p>
    </form>
  )
}

export default Login
