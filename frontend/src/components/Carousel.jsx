import { useState, useEffect } from 'react';

// returns a carousel component that cycles images every 5 seconds
function Carousel({ images }) {
    const [currentIndex, setCurrentIndex] = useState(0);

    useEffect(() => {
        // cycle every 5 seconds
        const timer = setInterval(() => {
            setCurrentIndex((prevIndex) =>
                (prevIndex + 1) % images.length
            );
        }, 5000);

        return () => clearInterval(timer);
    }, [images.length]);

    return (
        <div className="relative w-full max-w-3xl mx-auto">
            <div className="relative w-full aspect-[16/9] overflow-hidden rounded-lg">
                {images.map((image, index) => (
                    <img
                        key={image}
                        src={image}
                        alt={`Slide ${index + 1}`}
                        className={`absolute inset-0 w-full h-full object-cover transition-all duration-1000 ease-in-out
                            ${currentIndex === index ? 'opacity-100 scale-100' : 'opacity-0 scale-105'}
                        `}
                    />
                ))}
            </div>
        </div>
    );
}

export default Carousel;
