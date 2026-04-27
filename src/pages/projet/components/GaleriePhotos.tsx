import { useState } from "react";

interface GaleriePhotosProps {
  images: string[];
  nom: string;
}

export default function GaleriePhotos({ images, nom }: GaleriePhotosProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  const goNext = () => setActiveIndex((i) => (i + 1) % images.length);
  const goPrev = () => setActiveIndex((i) => (i - 1 + images.length) % images.length);

  return (
    <>
      <div className="relative rounded-2xl overflow-hidden bg-gray-900">
        {/* Main image */}
        <div className="relative h-72 md:h-[480px]">
          <img
            src={images[activeIndex]}
            alt={`${nom} - photo ${activeIndex + 1}`}
            className="w-full h-full object-cover object-top cursor-pointer"
            onClick={() => setLightbox(true)}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />

          {/* Navigation arrows */}
          {images.length > 1 && (
            <>
              <button
                onClick={goPrev}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-black/40 hover:bg-[#0A2342] text-white rounded-full transition-colors cursor-pointer backdrop-blur-sm"
              >
                <i className="ri-arrow-left-s-line text-xl" />
              </button>
              <button
                onClick={goNext}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-black/40 hover:bg-[#0A2342] text-white rounded-full transition-colors cursor-pointer backdrop-blur-sm"
              >
                <i className="ri-arrow-right-s-line text-xl" />
              </button>
            </>
          )}

          {/* Counter */}
          <div className="absolute bottom-4 right-4 bg-black/50 text-white text-xs px-3 py-1.5 rounded-full backdrop-blur-sm">
            {activeIndex + 1} / {images.length}
          </div>

          {/* Fullscreen button */}
          <button
            onClick={() => setLightbox(true)}
            className="absolute bottom-4 left-4 w-9 h-9 flex items-center justify-center bg-black/40 hover:bg-[#0A2342] text-white rounded-full transition-colors cursor-pointer backdrop-blur-sm"
          >
            <i className="ri-fullscreen-line" />
          </button>
        </div>

        {/* Thumbnails */}
        {images.length > 1 && (
          <div className="flex gap-2 p-3 bg-gray-900 overflow-x-auto">
            {images.map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveIndex(i)}
                className={`flex-shrink-0 w-20 h-14 rounded-lg overflow-hidden transition-all cursor-pointer ${
                  i === activeIndex ? "ring-2 ring-[#C9A227]" : "opacity-50 hover:opacity-80"
                }`}
              >
                <img src={img} alt={`Thumbnail ${i + 1}`} className="w-full h-full object-cover object-top" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
          onClick={() => setLightbox(false)}
        >
          <button
            className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center text-white hover:text-[#C9A227] cursor-pointer z-10"
            onClick={() => setLightbox(false)}
          >
            <i className="ri-close-line text-2xl" />
          </button>
          {images.length > 1 && (
            <>
              <button
                className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 flex items-center justify-center text-white hover:text-[#C9A227] cursor-pointer z-10"
                onClick={(e) => { e.stopPropagation(); goPrev(); }}
              >
                <i className="ri-arrow-left-s-line text-3xl" />
              </button>
              <button
                className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 flex items-center justify-center text-white hover:text-[#C9A227] cursor-pointer z-10"
                onClick={(e) => { e.stopPropagation(); goNext(); }}
              >
                <i className="ri-arrow-right-s-line text-3xl" />
              </button>
            </>
          )}
          <img
            src={images[activeIndex]}
            alt={`${nom} - photo ${activeIndex + 1}`}
            className="max-w-5xl max-h-[85vh] w-full h-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}
