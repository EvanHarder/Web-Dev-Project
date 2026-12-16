import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Comparison_Selection_Temp from '../components/Comparison_Selection_Temp'
import { cleanCarData } from '../utils/formatCarList'

// Rechart imports
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';

// colours for radar chart comparison
const colors = [
  '#7209b7',
  '#3a0ca3',
  '#4361ee',
  '#4cc9f0',
];

// returns the unit for a given metric, or whole object if no metric is provided
function MetricUnit(metric) {
  const units = {
    'Power': 'HP',
    'Torque': 'Nm',
    'Combined MPG': 'MPG',
    'Curb Weight': 'lbs',
    'Fuel Capacity': 'L',
    'Cargo Volume': 'L',
  };

  if (metric) {
    return units[metric] || '';
  }
  
  return units;
}

// returns a clean value formatted for comparision
function convertMetrics(metric, value) {
  if (!value || typeof value !== 'string') return 0;

  // factor converts to consistent units
  const patterns = {
    Power: [
      { regex: /([\d.]+)\s*hp\b/i, factor: 1 },
      { regex: /([\d.]+)\s*bhp\b/i, factor: 1 },
      { regex: /([\d.]+)\s*kw\b/i, factor: 1.34102 },
    ],
    Torque: [
      { regex: /([\d.]+)\s*nm\b/i, factor: 1 },
      { regex: /([\d.]+)\s*lb-?ft\b/i, factor: 1.35582 },
    ],
    'Combined MPG': [
      { regex: /([\d.]+)\s*mpg\b/i, factor: 1 },
    ],
    'Curb Weight': [
      { regex: /([\d.]+)\s*lbs\b/i, factor: 1 },
    ],
    'Fuel Capacity': [
      { regex: /([\d.]+)\s*L\b/i, factor: 1 },
    ],
    'Cargo Volume': [
      { regex: /([\d.]+)\s*L\b/i, factor: 1 },
    ],
  };

  const metricPatterns = patterns[metric];

  if (!metricPatterns) return null;

  for (const { regex, factor } of metricPatterns) {
    const match = value.match(regex);
    if (match) {
      return Number(match[1]) * factor;
    }
  }

  return null;
}

function getBestMetricIndexes(values, label) {
  const metricValues = values.map((value) => convertMetrics(label, value));
  const comparableValues = metricValues.filter(
    (value) => value !== null && Number.isFinite(value) && value > 0
  )

  if (comparableValues.length < 2) {
    return new Set()
  }

  const lowerIsBetter = label === 'Curb Weight'
  const bestValue = lowerIsBetter
    ? Math.min(...comparableValues)
    : Math.max(...comparableValues)
  const bestIndexes = new Set()
  metricValues.forEach((value, index) => {
    if (value === bestValue) {
      bestIndexes.add(index)
    }
  })
  return bestIndexes
}

function Compare() {
  const location = useLocation()
  const { state } = location
  const initialCars = Array.isArray(state?.cars)
    ? state.cars
    : state?.data
      ? [state.data]
      : []
  const [showAddCar, setShowAddCar] = useState(false)
  const comparisonTableRef = useRef(null)
  const addCarTriggerRef = useRef(null)
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.key])

  const handleComparisonScrollKeyDown = (event) => {
    if (event.target !== event.currentTarget) return

    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      event.currentTarget.scrollBy({
        left: event.key === 'ArrowLeft' ? -120 : 120,
        behavior: 'smooth',
      })
    }
  }

  const selectedCar = initialCars.length ? cleanCarData(initialCars[0]) : null

  const [comparisonCars, setComparisonCars] = useState(
    initialCars.map((car) => ({
      ...car,
      image: car.image_urls ? car.image_urls.split(',')[0] : null,
    }))
  )

  const getDetails = (vehicle) => cleanCarData(vehicle)
  const comparisonDetails = comparisonCars.map(getDetails)
  const metrics = Object.keys(MetricUnit());

  // prepare data for Recharts data chart
  const compareData = useMemo(() => {
    // convert metrics to a consistent unit and store in a new object
    const rawData = metrics.map((metric) => {
      const point = { subject: metric };

      comparisonCars.forEach((car, index) => {
        const details = cleanCarData(car);
        const detail = details.find((item) => item.label === metric);

        point[`car-${index}-actual`] = convertMetrics(
          metric,
          detail?.value
        );
      });

      return point;
    });
    const lowerIsBetter = ['Curb Weight']; // weight is better when lower

    // normalize values to a 1-100 scale
    return rawData.map((point) => {
      const actualValues = comparisonCars.map(
        (_, index) => point[`car-${index}-actual`]
      );
    
      const validValues = actualValues.filter(
        (value) => value !== null && Number.isFinite(value) && value > 0
      );

      const average = (validValues.length
        ? validValues.reduce((sum, value) => sum + value, 0) /
          validValues.length
        : null
      );

      const normalizedPoint = { subject: point.subject };
    
      comparisonCars.forEach((_, index) => {
        const value = point[`car-${index}-actual`];
        normalizedPoint[`car-${index}-actual`] = value; // save actual value for tooltip display
        let score;
      
        // if lowerIsBetter, invert the score calculation
        if (lowerIsBetter.includes(point.subject)) {
            score = 50 + ((average - value) / average) * 150;
        } else {
            score = 50 + ((value - average) / average) * 150;
        }
        
        normalizedPoint[`car-${index}`] = Math.max(
          0,
          Math.min(100, score)
        );
      });
    
      return normalizedPoint;
    });
  }, [comparisonCars, metrics]);
// AI ASSISTED, 1
  const addVehicleToComparison = (vehicle) => {
    setComparisonCars((current) => [
      ...current,
      { ...vehicle, image: vehicle.image_urls ? vehicle.image_urls.split(',')[0] : null },
    ])
    setShowAddCar(false)
  }

  const openAddCarDialog = (event) => {
    addCarTriggerRef.current = event.currentTarget
    setShowAddCar(true)
  }
//AI ASSISTED, CHECK 2 IN AI USAGE
  const removeVehicleFromComparison = (indexToRemove) => {
    setComparisonCars((current) => (
      current.length > 1
        ? current.filter((_, index) => index !== indexToRemove)
        : current
    ))
  }

  return (
    <section className="pt-24">
      {selectedCar ? (
        <>
          <div
            ref={comparisonTableRef}
            role="region"
            aria-label="Vehicle comparison table"
            aria-describedby="comparison-scroll-instructions"
            tabIndex={0}
            onKeyDown={handleComparisonScrollKeyDown}
            className="mt-6 overflow-x-auto rounded-lg border border-neutral-800 bg-neutral-950 shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
          >
            <p id="comparison-scroll-instructions" className="sr-only">
              Focus this region and use the left and right arrow keys to scroll horizontally.
            </p>
            <table className="w-full min-w-[700px] table-fixed border-collapse text-left">
            <caption className="sr-only">Vehicle specifications comparison</caption>
            <thead>
              <tr className="bg-neutral-900">
                <th scope="col" className="w-40 border-b border-neutral-800 p-4 text-sm font-medium text-neutral-300">
                  Specification
                </th>
                {comparisonCars.map((vehicle, index) => (
                  <th
                    key={`${vehicle.brand}-${vehicle.model}-${index}`}
                    scope="col"
                    className="min-w-[260px] border-b border-l border-neutral-800 p-4 align-top"
                  >
                    <div className="relative mb-4">
                      <img
                        className="block h-48 w-full object-contain"
                        src={vehicle.image}
                        alt={`${vehicle.brand} ${vehicle.model}`}
                      />
                      {comparisonCars.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeVehicleFromComparison(index)}
                          aria-label={`Remove ${vehicle.brand} ${vehicle.model} from comparison`}
                          className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-transparent text-3xl font-bold leading-none text-red-500 transition-colors hover:text-red-400 focus:outline-none focus:ring-2 focus:ring-red-300"
                        >
                          ×
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="text-2xl font-thin text-neutral-100">
                        {vehicle.brand} {vehicle.model}
                      </h2>
                      {index === comparisonCars.length - 1 && comparisonCars.length < 4 && (
                        <button
                          type="button"
                          onClick={openAddCarDialog}
                          className="rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm font-medium text-neutral-200 transition-all duration-300 hover:border-blue-500 hover:text-blue-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
                        >
                          Add another car
                        </button>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {comparisonDetails[0].map(({ label }, detailIndex) => {
                const values = comparisonDetails.map((details) => details[detailIndex].value)
                const bestIndexes = metrics.includes(label)
                  ? getBestMetricIndexes(values, label)
                  : new Set()

                return (
                  <tr key={label} className="border-b border-neutral-800 last:border-b-0">
                    <th scope="row" className="bg-neutral-950 p-4 text-sm font-medium text-neutral-300">
                      {label}
                    </th>
                    {comparisonDetails.map((details, index) => (
                      <td
                        key={`${comparisonCars[index].brand}-${comparisonCars[index].model}-${label}`}
                        className="border-l border-neutral-800 bg-neutral-900 p-4 align-top text-neutral-100"
                      >
                        {details[detailIndex].value || 'Not provided'}
                        {bestIndexes.has(index) && (
                          <span
                            role="img"
                            className="ml-2 text-amber-400"
                            aria-label={`Best ${label.toLowerCase()} value in matching units`}
                            title={`Best ${label.toLowerCase()} value in matching units`}
                          >
                            ★
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
            </table>
          </div>
          {comparisonCars.length > 1 && (
            <div className="mt-4 flex justify-center">
              <p className="inline-flex items-center gap-2 rounded-md border border-neutral-800 bg-neutral-900/70 px-3 py-2 text-sm text-neutral-300">
                <span className="text-amber-400" aria-hidden="true">★</span>
                Marks the best value for each chart metric; lower curb weight is better.
              </p>
            </div>
          )}

          {/* Recharts */}
          <div className="mt-4 border border-neutral-800 bg-neutral-950 p-6">
            <h2 className="mb-2 text-xl font-medium text-white">
              Vehicle Comparison
            </h2>

            <p className="mb-6 text-sm text-neutral-400">
              Compare performance across selected vehicles.
            </p>

            <div className="h-96 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart
                  data={compareData}
                >      
                  <PolarGrid stroke="#404040" />
                  <PolarAngleAxis
                    dataKey="subject"
                    tick={{ fill: '#d4d4d4', fontSize: 15 }}
                  />
                  <PolarRadiusAxis
                    angle={30}
                    domain={[0, 100]}
                    ticks={[0, 25, 50, 75, 100]}
                    tick={{ fill: '#737373', fontSize: 12 }}
                  />
                    {comparisonCars.map((car, index) => {  
                      return (
                        <Radar
                          key={`${car.model}-${index}`}
                          name={`${car.model}`}
                          dataKey={`car-${index}`}
                          stroke={colors[index]}
                          fill={colors[index]}
                          fillOpacity={0.15}
                          strokeWidth={2}
                          connectNulls
                        />
                      );
                    })}

                    <Tooltip
                        content={({ active, payload }) => {
                          if (!active || !payload?.length) return null;
                        
                          const metric = payload[0].payload.subject;
                          const unit = MetricUnit(metric);
                        
                          return (
                            <div className="rounded-lg border border-neutral-700 bg-neutral-900 p-4 shadow-xl">
                              <p className="mb-3 font-semibold text-white">
                                {metric}
                              </p>
                          
                              {comparisonCars.map((car, index) => {
                                const actualValue =
                                  payload[0].payload[`car-${index}-actual`];
                              
                                return (
                                  <div
                                    key={index}
                                    className="mb-2 flex items-center gap-2 text-sm"
                                  >
                                    <span
                                      className="h-2 w-2 rounded-full"
                                      style={{ backgroundColor: colors[index] }}
                                    />

                                    <span className="text-neutral-300">
                                      {car.model}:
                                    </span>
                                
                                    <span className="font-medium text-white">
                                      {actualValue !== null && actualValue !== undefined
                                        ? `${actualValue.toFixed(1)} ${unit}`
                                        : 'Not provided'}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          );
                        }}
                      />
                    <Legend />         
                </RadarChart>              
              </ResponsiveContainer>
            </div>
          </div>
        </>
      ) : (
        <div className="mt-6 rounded-lg border border-gray-200 bg-gray-50 p-6 shadow-sm">
          <p className="text-gray-600">Choose a vehicle from the home page to start comparing.</p>
          <Link to="/" className="mt-4 inline-block text-blue-700 underline">Browse vehicles</Link>
        </div>
      )}

      {showAddCar && (
        <Comparison_Selection_Temp
          fallbackFocusRef={comparisonTableRef}
          returnFocusRef={addCarTriggerRef}
          onVehicleSelect={addVehicleToComparison}
          onCancel={() => setShowAddCar(false)}
        />
      )}
    </section>
  )
}

export default Compare
