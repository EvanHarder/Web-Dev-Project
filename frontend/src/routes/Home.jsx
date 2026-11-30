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

function Home({ type = 'home' }) {  
  const [filteredList, setFilteredList] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('default')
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

  // hande filtering based on if viewing makes or models
  const filterList = (car) => {
    return (car) => car.make.toLowerCase().includes(search.toLowerCase())
  }
  
  // filter based on search, filter, and sort
  const visible = filteredList.filter((car) => {
    if (car.make !== undefined) {
      return car.make.toLowerCase().includes(search.toLowerCase())
    } else {
      return car.model.toLowerCase().includes(search.toLowerCase()) ||
             car.production_years.includes(search)
    }
  })
  .sort(sortList)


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

          setSortBy('default')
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
      fetchBrands();
    } else {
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
            <p className="text-2xl font-semibold">{filteredList.length} 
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
            <p className="text-2xl font-semibold">{filteredList.length} 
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