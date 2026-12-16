import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, MotionConfig } from 'framer-motion'
import { getCarModels } from '../lib/api'
import './FeaturedCars.css'

const MotionLink = motion(Link)

function shuffle(items) {
  const shuffledItems = [...items]

  for (let index = shuffledItems.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1))
    const currentItem = shuffledItems[index]
    shuffledItems[index] = shuffledItems[randomIndex]
    shuffledItems[randomIndex] = currentItem
  }

  return shuffledItems
}

// AI-assisted - see AI-USAGE.md #7
function FeaturedCars({ makes }) {
  const [vehicles, setVehicles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const previousVehicles = useRef([])

  useEffect(() => {
    let active = true

    const loadVehicles = async () => {
      setLoading(true)
      setError('')
      setVehicles([])

      try {
        const selectedMakes = shuffle(makes).slice(0, 5)
        const randomVehicles = await Promise.all(
          selectedMakes.map(async ({ make }) => {
            const models = await getCarModels(make)
            if (!Array.isArray(models) || models.length === 0) {
              throw new Error(`No models were returned for ${make}.`)
            }

            const previousModels = new Set(
              previousVehicles.current.map(({ brand, model }) => `${brand}-${model}`)
            )
            const unseenModels = models.filter(
              ({ brand, model }) => !previousModels.has(`${brand}-${model}`)
            )
            const availableModels = unseenModels.length > 0 ? unseenModels : models

            return availableModels[Math.floor(Math.random() * availableModels.length)]
          })
        )

        if (active) {
          previousVehicles.current = randomVehicles
          setVehicles(randomVehicles)
        }
      } catch (loadError) {
        console.error('Error loading featured cars:', loadError)
        if (active) {
          setError('Featured cars are unavailable right now.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadVehicles()

    return () => {
      active = false
    }
  }, [makes, reloadKey])

  return (
    <MotionConfig reducedMotion="user">
      <section className="featured-cars" aria-label="Featured cars" aria-busy={loading}>
        <header className="featured-cars-header">
          <div>
            <p>Picked from the collection</p>
            <h2>Featured cars</h2>
          </div>
          <div className="featured-cars-controls">
            <span>Choose a car to see its details</span>
            <motion.button
              type="button"
              className="featured-cars-next"
              aria-label="Show a new set of featured cars"
              title="Show a new set of featured cars"
              disabled={loading}
              onClick={() => setReloadKey((current) => current + 1)}
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.94 }}
              transition={{ duration: 0.18 }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12h14M13 5l7 7-7 7" />
              </svg>
            </motion.button>
          </div>
        </header>

        {loading ? (
          <p className="featured-cars-message" role="status">
            Finding cars to feature…
          </p>
        ) : error ? (
          <div className="featured-cars-message" role="alert">
            <span>{error}</span>
          </div>
        ) : (
          <div className="featured-cars-rail">
            {vehicles.map((vehicle, index) => {
              const modelName = vehicle.model || 'Vehicle'
              const image = vehicle.image_urls?.split(',')[0]?.trim() || '/image.png'
              const label = `View details for ${modelName}`

              return (
                <MotionLink
                  key={`${vehicle.brand}-${vehicle.model}-${index}`}
                  to={`/detail/${encodeURIComponent(modelName)}`}
                  state={{ data: vehicle }}
                  className="featured-car-card"
                  aria-label={label}
                  title={label}
                  initial={{ z: -36, scale: 0.92, opacity: 0.82 }}
                  animate={{
                    z: [-36, 42, -36],
                    scale: [0.92, 1.05, 0.92],
                    opacity: [0.82, 1, 0.82],
                  }}
                  transition={{
                    duration: 5.5,
                    ease: 'easeInOut',
                    repeat: Infinity,
                    delay: index * -0.75,
                  }}
                  whileHover={{
                    borderColor: '#8fc5f5',
                    boxShadow: '0 16px 36px rgb(0 0 0 / 70%), 0 0 18px rgb(92 161 225 / 24%)',
                    transition: { duration: 0.2, repeat: 0 },
                  }}
                >
                  <img src={image} alt="" loading="lazy" />
                  <span className="featured-car-name">{modelName}</span>
                  <span className="featured-car-years">
                    {vehicle.production_years || 'View vehicle details'}
                  </span>
                </MotionLink>
              )
            })}
          </div>
        )}
      </section>
    </MotionConfig>
  )
}

export default FeaturedCars
