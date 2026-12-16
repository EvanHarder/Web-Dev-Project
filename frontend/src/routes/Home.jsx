import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom';
import { getCarBrands, getCarModels, isCancelled } from '../lib/api'
import Searchbar from '../components/Searchbar'
import Dropdown from '../components/Dropdown'
import Card from '../components/Card'
import CardSkeleton from '../components/CardSkeleton'
const backgroundImage = "./image.png"

const alphabet = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'
];

const sortOptions = [
  { id: -1, name: 'Alphabetical', value: 'none' },
  { id: 0, name: 'Ascending: A-Z', value: 'asc' },
  { id: 1, name: 'Descending: Z-A', value: 'desc' },
  { id: 2, name: 'Low to High', value: 'low' },
  { id: 3, name: 'High to Low', value: 'high' },
];

const fuelOptions = [
  { id: 0, name: 'All', value: 'all' },
  { id: 1, name: 'Gasoline', value: 'Gasoline' },
  { id: 2, name: 'Diesel', value: 'Diesel' },
  { id: 3, name: 'Electric', value: 'Electric' },
  { id: 4, name: 'Hybrid', value: 'Hybrid' },
];

const bodyOptions = [
  { id: 0, name: 'All', value: 'all' },
  { id: 1, name: 'Truck', value: 'Truck' },
  { id: 2, name: 'Van', value: 'Van' },
  { id: 3, name: 'Hatchback', value: 'Hatchback' },
  { id: 4, name: 'SUV', value: 'SUV' },
  { id: 5, name: 'Wagon', value: 'Wagon' },
  { id: 6, name: 'Coupé', value: 'Coupé' },
];

const gearOptions = [
  { id: 0, name: 'All', value: 'all' },
  { id: 1, name: 'Manual', value: 'manual' },
  { id: 2, name: 'Automatic', value: 'automatic' },
];

const driveOptions = [
  { id: 0, name: 'All', value: 'all' },
  { id: 1, name: 'All Wheel Drive', value: 'All Wheel Drive' },
  { id: 2, name: 'Front Wheel Drive', value: 'Front Wheel Drive' },
  { id: 3, name: 'Rear Wheel Drive', value: 'Rear Wheel Drive' },
];

function Home({ type = 'home' }) {  
  const [filteredList, setFilteredList] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('default')
  const [fuelFilter, setFuelFilter] = useState('all')
  const [bodyFilter, setBodyFilter] = useState('all')
  const [gearFilter, setGearFilter] = useState('all')
  const [driveFilter, setDriveFilter] = useState('all')
  const [backgroundImageSrc, setBackgroundImageSrc] = useState(backgroundImage);
  const [error, setError] = useState(null);
  const { make: routeMake } = useParams();
  const make = type === 'model' ? routeMake : null;


  // used to scroll to alphabet letter when selected
  const scrollTo = (letter) => {
    const element = document.getElementById(`${letter}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // handle sorting logic for brands and makes
  const sortList = (a, b) => {
    switch(sortBy) {
      case 'asc' : return  a.make?.localeCompare(b.make)
      case 'desc' : return b.make?.localeCompare(a.make)
      case 'low' : return a.models.length - b.models.length
      case 'high' : return b.models.length - a.models.length
    }
  }
  
  // filter based on search, filter, and sort
  const visible = filteredList.filter((car) => {
    if (car.make !== undefined) {
      return car.make.toLowerCase().includes(search.toLowerCase()) ||
             car.models.toString().toLowerCase().includes(search.toLowerCase())
    } else {
      return car.brand.toLowerCase().includes(search.toLowerCase()) || 
             car.model.toLowerCase().includes(search.toLowerCase()) ||
             car.production_years.includes(search)
    }
  })
  .sort(sortList)
  .filter((car) => fuelFilter === 'all' || car.fuel.includes(fuelFilter))
  .filter((car) => bodyFilter === 'all' || car.body_style.includes(bodyFilter))
  .filter((car) => gearFilter === 'all' || car.gearbox.includes(gearFilter))
  .filter((car) => driveFilter === 'all' || car.drive_type.includes(driveFilter))



  // handle sorting of brands/makes.
  const handleSort = (selectedOption) => {

    if (selectedOption === 'asc') {
      setSortBy('asc')
    } else if (selectedOption === 'desc') {
      setSortBy('desc')
    } else if (selectedOption === 'low') {
      setSortBy('low')
    } else if (selectedOption === 'high') {
      setSortBy('high')
    } else {
      setSortBy('default')
    }
  }

  useEffect(() => {
    // scroll to top of page
    window.scrollTo({ top: 0, behavior: 'smooth' });

    //stops the old request if you switch to a different make or leave the page
    const controller = new AbortController();

    const fetchBrands = async () => {
      setLoading(true);
      setError(null);
      try {
        const make = await getCarBrands(controller.signal);
        if (controller.signal.aborted) return; // a newer request replaced this one
        setCatalog(make.makes);
        setFilteredList(make.makes);
        setBackgroundImageSrc(backgroundImage);
      } catch (error) {
        if (isCancelled(error)) return; // cancelled on purpose, not a real error
        setError('Error fetching car brands');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    const fetchCars = async () => {
      setLoading(true);
      setError(null);
      try {
          const response = await getCarModels(make, controller.signal)
          if (controller.signal.aborted) return; // a newer request replaced this one
          const updatedResponse = response.map(car => {
              const modelWithoutMake = car.model.replace(new RegExp(`^${make}\\s+`, 'i'), '');
              console.log({ ...car, modelName: modelWithoutMake })
              return { ...car, modelName: modelWithoutMake };
          })

           // get random car image from the list to use as background image
          if (updatedResponse.length > 0) {
            const randomCar = updatedResponse[Math.floor(Math.random() * updatedResponse.length)];
            setBackgroundImageSrc(randomCar.image_urls?.split(',', 1)[0] || backgroundImage);
          }

          setCatalog(updatedResponse || []);
          setFilteredList(updatedResponse || []);
      } catch (error) {
          if (isCancelled(error)) return; // cancelled on purpose, not a real error
          setFilteredList([]);
          setError(`Error fetching ${make} models`);
      } finally {
          if (!controller.signal.aborted) setLoading(false);
      }
    };
    
    if (!make) {
      setFuelFilter('all');
      setBodyFilter('all');
      setGearFilter('all');
      setDriveFilter('all');
      fetchBrands();
    } else {
      setSortBy('default');
      fetchCars();
    }

    // runs when the make changes or the page closes: cancels the request still in progress
    return () => controller.abort();

  }, [make]);

  if (type === 'home') return (
    <>
      <div className="relative">
        <img id="background-image" src={backgroundImageSrc} alt="Background" className="relative top-0 left-0 w-full h-110 object-cover" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-neutral-900 to-transparent" />
      </div>

      <main className="mx-auto max-w-6xl px-4 space-y-6 text-neutral-200">
        <Searchbar
          search={search}
          onSearchChange={setSearch}
        />

        <div className="flex flex-col items-center ">
          <div className="flex flex-wrap items-center justify-between box-border w-full space-y-8 sm:space-y-0 pt-2">
            <h1 className="text-5xl">{make ? make : 'Car Automakers & Brands'}</h1>
            <p className="text-2xl font-semibold">{visible.length} 
              <span className="text-lg text-neutral-400 font-thin">
                {make ? ' MODELS' : ' MAKES'}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-3">
            {/* alphabetical buttons */}
            {alphabet.map((letter) => (
              <button
                key={letter}
                className="px-3 py-1 rounded-md bg-neutral-800 text-white hover:bg-neutral-700 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                onClick={() => {
                  scrollTo(letter);
                }}
              >
                {letter}
              </button>
            ))}
          </div>
        </div>
        <hr className="border-neutral-800 m-0"/>
          
        {error && 
            <div className="box-border w-full flex flex-col items-center justify-center text-center m-0">
              <p className="text-red-500 text-lg">{error}, please try again later.</p>
            </div>
        }

        <div className="flex flex-col md:flex-row">
          {/* sidebar for sorting/filtering */}
          <div className="md:w-1/4 w-full flex flex-col p-4">
            <div className="sticky top-4 md:h-96 flex flex-col gap-4 p-4 rounded-xl">
              <p className="text-gray-500 text-sm leading-none">FILTER BY</p>
              <Dropdown options={sortOptions} onOptionSelect={handleSort} />
            </div>
          </div>

          {/* car brands/models container */}
          <div className={`grid grid-cols-1 md:grid-cols-2 items-center justify-center w-full gap-2 mt-4`}>
              {loading ? (
                Array.from({ length: 6 }).map((_, index) => (
                  <CardSkeleton key={index} type={type} />
                ))
              ) : (
                visible.map((car, index) => (
                  <Card key={index} car={car} type={type} />
                ))
              )}
          </div>
        </div>
      </main>
    </>
  )
    if (type === 'model') return (
    <>
      <div className="relative">
        <img id="background-image" src={backgroundImageSrc} alt="Background" className="relative top-0 left-0 w-full h-110 object-cover" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-neutral-900 to-transparent" />
      </div>

      <main className="mx-auto max-w-6xl px-4 space-y-6 text-neutral-200">
        <Searchbar
          search={search}
          onSearchChange={setSearch}
        />

        <div className="flex flex-col items-center ">
          <div className="flex flex-wrap items-center justify-between box-border w-full space-y-8 sm:space-y-0 pt-2">
            <h1 className="text-5xl">{make ? make : 'Car Automakers & Brands'}</h1>
            <p className="text-2xl font-semibold">{visible.length} 
              <span className="text-lg text-neutral-400 font-thin">
                {make ? ' MODELS' : ' MAKES'}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-3">
            {/* alphabetical buttons */}
            {alphabet.map((letter) => (
              <button
                key={letter}
                className="px-3 py-1 rounded-md bg-neutral-800 text-white hover:bg-neutral-700 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                onClick={() => {
                  scrollTo(letter);
                }}
              >
                {letter}
              </button>
            ))}
          </div>
        </div>
        <hr className="border-neutral-800 m-0"/>
          
        {error && 
            <div className="box-border w-full flex flex-col items-center justify-center text-center m-0">
              <p className="text-red-500 text-lg">{error}, please try again later.</p>
            </div>
        }

        <div className="flex flex-col md:flex-row">
          {/* sidebar for sorting/filtering */}
          <div className="md:w-1/4 w-full flex flex-col p-4">
            <div className="sticky top-4 md:h-96 flex flex-col gap-4 p-4 rounded-xl">
              <p className="text-gray-500 text-sm leading-none">FILTER BY</p>

              <p className="text-gray-500 text-sm leading-none">FUEL</p>
              <Dropdown options={fuelOptions} onOptionSelect={setFuelFilter} />

              <p className="text-gray-500 text-sm leading-none">BODY TYPE</p>
              <Dropdown options={bodyOptions} onOptionSelect={setBodyFilter} />

              <p className="text-gray-500 text-sm leading-none">GEAR TYPE</p>
              <Dropdown options={gearOptions} onOptionSelect={setGearFilter} />

              <p className="text-gray-500 text-sm leading-none">DRIVE TYPE</p>
              <Dropdown options={driveOptions} onOptionSelect={setDriveFilter} />
            </div>
          </div>

          

          {/* car brands/models container */}
          <div className={`grid grid-cols-1 md:grid-cols-2 items-center justify-center w-full gap-2 mt-4`}>
              {loading ? (
                Array.from({ length: 6 }).map((_, index) => (
                  <CardSkeleton key={index} type={type} />
                ))
              ) : (
                visible.map((car, index) => (
                  <Card key={index} car={car} type={type} />
                ))
              )}
          </div>
        </div>
      </main>
    </>
  )
}

export default Home;