import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useContent } from '../context/ContentContext.jsx'

function MediaCarousel({ intervaloMs = 10000 }) {
  const { content } = useContent()
  const items = content.home?.carousel || []

  const [indiceActual, setIndiceActual] = useState(0)
  const videoRefs = useRef({})

  const safeIndex = items.length > 0 ? indiceActual % items.length : 0
  const itemActual = items[safeIndex]

  const irAlSiguiente = () => {
    if (items.length <= 1) return
    setIndiceActual((prev) => (prev >= items.length - 1 ? 0 : prev + 1))
  }

  const irAlAnterior = () => {
    if (items.length <= 1) return
    setIndiceActual((prev) => (prev <= 0 ? items.length - 1 : prev - 1))
  }

  useEffect(() => {
    if (items.length <= 1) return
    const temporizador = setInterval(() => {
      setIndiceActual((prev) => (prev >= items.length - 1 ? 0 : prev + 1))
    }, intervaloMs)
    return () => clearInterval(temporizador)
  }, [safeIndex, intervaloMs, items.length])

  useEffect(() => {
    Object.entries(videoRefs.current).forEach(([idxStr, el]) => {
      if (!el) return
      if (Number(idxStr) === safeIndex && itemActual?.tipo === 'video') {
        el.currentTime = 0
        el.play().catch(() => {})
      } else {
        el.pause()
      }
    })
  }, [safeIndex, itemActual?.tipo])

  if (items.length === 0) return null

  return (
    <div className="relative w-full overflow-hidden rounded-none bg-[#0d2804]">
      <div className="relative h-[460px] sm:h-[540px] md:h-[620px] w-full overflow-hidden">
        <div
          className="flex h-full w-full transition-transform duration-700 ease-in-out"
          style={{ transform: `translateX(-${safeIndex * 100}%)` }}
        >
          {items.map((item, idx) => (
            <div
              key={item.id || idx}
              className="relative w-full h-full flex-shrink-0 overflow-hidden"
            >
              {item.tipo === 'video' ? (
                <video
                  ref={(el) => {
                    videoRefs.current[idx] = el
                  }}
                  src={item.url}
                  poster={item.poster || '/media/servicio-maquila.jpg'}
                  className="w-full h-full object-cover"
                  autoPlay
                  muted
                  loop
                  playsInline
                />
              ) : (
                <img
                  src={item.url}
                  alt={item.titulo || `Diapositiva ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              )}

              <div className="absolute inset-0 bg-gradient-to-r from-[#092102]/85 via-[#092102]/45 to-transparent" />

              <div className="absolute inset-0 flex items-center">
                <div className="max-w-7xl mx-auto w-full px-14 sm:px-20">
                  <div className="max-w-2xl space-y-5">
                    {item.badge && (
                      <span className="inline-block px-4 py-1.5 rounded-full bg-[#85d208] text-[#1c7605] text-xs font-black uppercase tracking-widest shadow-md">
                        {item.badge}
                      </span>
                    )}
                    {item.titulo && (
                      <h2 className="text-3xl sm:text-5xl md:text-6xl font-black text-white tracking-tight leading-[1.08] drop-shadow-lg">
                        {item.titulo}
                      </h2>
                    )}
                    {item.subtitulo && (
                      <p className="text-sm sm:text-lg text-white/90 font-medium leading-relaxed max-w-xl">
                        {item.subtitulo}
                      </p>
                    )}
                    {item.ctaTexto && item.ctaRuta && (
                      <div className="pt-2">
                        <Link
                          to={item.ctaRuta}
                          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white hover:bg-[#85d208] text-[#1c7605] font-extrabold text-sm sm:text-base shadow-xl transition-all duration-300 hover:-translate-y-0.5"
                        >
                          <span>{item.ctaTexto}</span>
                          <span>→</span>
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={irAlAnterior}
          aria-label="Anterior"
          className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-12 h-12 flex items-center justify-center rounded-full bg-[#1c7605]/80 hover:bg-[#85d208] text-white hover:text-[#1c7605] border-2 border-[#85d208]/60 backdrop-blur-sm shadow-lg transition-all duration-300 ease-out hover:scale-110 active:scale-95 cursor-pointer"
        >
          &#10094;
        </button>

        <button
          type="button"
          onClick={irAlSiguiente}
          aria-label="Siguiente"
          className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-12 h-12 flex items-center justify-center rounded-full bg-[#1c7605]/80 hover:bg-[#85d208] text-white hover:text-[#1c7605] border-2 border-[#85d208]/60 backdrop-blur-sm shadow-lg transition-all duration-300 ease-out hover:scale-110 active:scale-95 cursor-pointer"
        >
          &#10095;
        </button>

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2.5 bg-black/35 backdrop-blur-md px-4 py-2 rounded-full">
          {items.map((item, idx) => (
            <button
              key={item.id || idx}
              type="button"
              aria-label={`Ir a diapositiva ${idx + 1}`}
              onClick={() => setIndiceActual(idx)}
              className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                idx === safeIndex
                  ? 'w-8 bg-[#85d208]'
                  : 'w-2.5 bg-white/50 hover:bg-white'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export default MediaCarousel
