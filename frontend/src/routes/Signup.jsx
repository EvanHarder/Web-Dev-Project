import { useState } from 'react'

const inputClass =
  'block w-full p-3 text-sm border border-neutral-700 rounded-lg bg-neutral-800 text-white focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 focus:outline-none'

const labelClass = 'block text-sm font-medium text-neutral-300 mb-1'

function SignupForm({ onSignup, onSwitch }) {

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()

    //check the form before creating the account
    if (name.trim() === '') {
      setError('Please enter your name.')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    const result = onSignup({ name, email, password })
    if (!result.ok) {
      setError(result.error)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-sm space-y-4">
      <h1 className="text-2xl font-bold">Sign up</h1>

      {/*makes screen readers announce the error */}
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}

      <div>
        <label htmlFor="signup-name" className={labelClass}>Name</label>
        <input id="signup-name" type="text" required autoComplete="name" value={name}
          onChange={(e) => setName(e.target.value)} className={inputClass} />
      </div>

      <div>
        <label htmlFor="signup-email" className={labelClass}>Email</label>
        <input id="signup-email" type="email" required autoComplete="email" value={email}
          onChange={(e) => setEmail(e.target.value)} className={inputClass} />
      </div>

      <div>
        <label htmlFor="signup-password" className={labelClass}>Password</label>
        <input id="signup-password" type="password" required autoComplete="new-password"
          aria-describedby="password-hint" value={password}
          onChange={(e) => setPassword(e.target.value)} className={inputClass} />
        <p id="password-hint" className="mt-1 text-xs text-neutral-400">At least 8 characters.</p>
      </div>

      <div>
        <label htmlFor="signup-confirm" className={labelClass}>Confirm password</label>
        <input id="signup-confirm" type="password" required autoComplete="new-password" value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)} className={inputClass} />
      </div>

      <button type="submit" className="w-full rounded-lg bg-(--accent) p-3 font-medium text-neutral-950 focus:outline-none focus:ring-2 focus:ring-white">
        Create account
      </button>

      <p className="text-sm text-neutral-400">
        Already have an account?{' '}
        <button type="button" onClick={onSwitch} className="underline text-neutral-200 hover:text-blue-400">Log in</button>
      </p>
    </form>
  )
}

export default SignupForm
