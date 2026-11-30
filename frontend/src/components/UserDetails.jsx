import { useState } from 'react'

function UserDetails({ user, onSave }) {
  const [isEditing, setIsEditing] = useState(false)
  const [name, setName] = useState(user.name)
  const handleSubmit = (e) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (trimmed === '') return
    onSave(trimmed)
    setIsEditing(false)
  }

  const handleCancel = () => {
    //throw away unsaved changes
    setName(user.name)
    setIsEditing(false)
  }

  const inputClass = (editable) =>
    `block w-full p-2.5 text-sm border border-neutral-700 rounded-lg text-white ${
      editable ? 'bg-neutral-800 focus:ring-2 focus:ring-blue-500/50 focus:outline-none' : 'bg-neutral-900'
    }`

  return (
    <section aria-labelledby="user-details-heading" className="border border-neutral-800 rounded-lg overflow-hidden bg-neutral-950">
      <h2 id="user-details-heading" className="p-4 border-b border-neutral-800 font-bold">{user.name}</h2>

      <form onSubmit={handleSubmit} className="p-4 space-y-4">
        <div>
          <label htmlFor="profile-name" className="block mb-1.5 text-sm font-bold text-neutral-300">Full name</label>
          <input
            id="profile-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            readOnly={!isEditing}
            required
            className={inputClass(isEditing)}
          />
        </div>

        <div>
          <label htmlFor="profile-email" className="block mb-1.5 text-sm font-bold text-neutral-300">Email</label>
          <input
            id="profile-email"
            type="email"
            value={user.email}
            readOnly
            className={inputClass(false)}
          />
        </div>

        {isEditing ? (
          <div className="flex gap-2">
            <button type="submit" className="flex-1 rounded-lg bg-(--accent) px-4 py-2 text-sm font-medium text-neutral-950 focus:outline-none focus:ring-2 focus:ring-white">
              Save
            </button>
            <button type="button" onClick={handleCancel} className="flex-1 rounded-lg border border-neutral-700 px-4 py-2 text-sm hover:border-blue-500">
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="w-full rounded-lg border border-neutral-700 px-4 py-2 text-sm hover:border-blue-500 hover:text-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          >
            Edit details
          </button>
        )}
      </form>
    </section>
  )
}

export default UserDetails
