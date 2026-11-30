import { useEffect, useRef, useState } from 'react'
import { getCarBrands, getCarModels } from '../lib/api'

function Comparison_Selection_Temp({
  fallbackFocusRef,
  returnFocusRef,
  onVehicleSelect,
  onCancel,
}) {
  const dialogRef = useRef(null)
  const [makes, setMakes] = useState([])
  const [models, setModels] = useState([])
  const [selectedMake, setSelectedMake] = useState('')
  const [selectedModel, setSelectedModel] = useState('')
  const [error, setError] = useState('')
  const [loadingMakes, setLoadingMakes] = useState(true)
  const [loadingModels, setLoadingModels] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    const previousFocus = returnFocusRef?.current || document.activeElement
    dialog.showModal()

    return () => {
      if (dialog.open) dialog.close()
      const target = previousFocus.isConnected && previousFocus !== document.body
        ? previousFocus
        : fallbackFocusRef?.current
      target?.focus()
    }
  }, [fallbackFocusRef, returnFocusRef])

  useEffect(() => {
    let active = true

    getCarBrands()
      .then((data) => {
        if (active) setMakes(data.makes)
      })
      .catch(() => {
        if (active) setError('Unable to load vehicle makes. Please try again.')
      })
      .finally(() => {
        if (active) setLoadingMakes(false)
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!selectedMake) {
      setModels([])
      return
    }

    let active = true
    setLoadingModels(true)
    setError('')

    getCarModels(selectedMake)
      .then((data) => {
        if (active) setModels(data)
      })
      .catch(() => {
        if (active) setError('Unable to load models for this make. Please try again.')
      })
      .finally(() => {
        if (active) setLoadingModels(false)
      })

    return () => {
      active = false
    }
  }, [selectedMake])

  const handleSelectVehicle = () => {
    const vehicle = models.find((model) => model.model === selectedModel)
    if (!vehicle) return

    onVehicleSelect(vehicle)
    setSelectedMake('')
    setSelectedModel('')
  }

  return (
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-labelledby="add-car-dialog-title"
      onCancel={onCancel}
      className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-lg border border-neutral-700 bg-neutral-950 p-6 text-neutral-100 shadow-xl backdrop:bg-black/70"
    >
      <h2 id="add-car-dialog-title" className="text-2xl font-thin text-neutral-100">
        Add another comparison?
      </h2>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-neutral-300">
          Make
          <select
            value={selectedMake}
            onChange={(event) => {
              setSelectedMake(event.target.value)
              setSelectedModel('')
            }}
            disabled={loadingMakes}
            className="mt-2 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-neutral-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400 disabled:opacity-50"
          >
            <option value="">
              {loadingMakes ? 'Loading makes...' : 'Choose a make'}
            </option>
            {makes.map((make) => (
              <option key={make.make} value={make.make}>{make.make}</option>
            ))}
          </select>
        </label>

        <label className="text-sm font-medium text-neutral-300">
          Model
          <select
            value={selectedModel}
            onChange={(event) => setSelectedModel(event.target.value)}
            disabled={!selectedMake || loadingModels}
            className="mt-2 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-neutral-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400 disabled:opacity-50"
          >
            <option value="">
              {loadingModels ? 'Loading models...' : 'Choose a model'}
            </option>
            {models.map((model) => (
              <option key={model.model} value={model.model}>{model.model}</option>
            ))}
          </select>
        </label>
      </div>

      {error && <p role="alert" className="mt-3 text-sm text-red-400">{error}</p>}

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md px-4 py-2 text-neutral-300 hover:text-neutral-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSelectVehicle}
          disabled={!selectedModel || loadingModels}
          className="rounded-md border border-blue-500 bg-blue-600 px-4 py-2 font-medium text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-300 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Add to comparison
        </button>
      </div>
    </dialog>
  )
}

export default Comparison_Selection_Temp
