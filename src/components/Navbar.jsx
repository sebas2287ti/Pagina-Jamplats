import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useContent } from '../context/ContentContext.jsx'

function Navbar() {
  const { content } = useContent()
  const categorias = content.categoriasMenu || []
  const productosMap = content.productos || {}

  const [menuAbierto, setMenuAbierto] = useState(false)
  const [lineaActiva, setLineaActiva] = useState(categorias[0]?.id || 'inyeccion')
  const navRef = useRef(null)

  useEffect(() => {
    const manejarClickFuera = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setMenuAbierto(false)
      }
    }
    document.addEventListener('mousedown', manejarClickFuera)
    return () => document.removeEventListener('mousedown', manejarClickFuera)
  }, [])

  const lineaSeleccionada =
    categorias.find((cat) => cat.id === lineaActiva) || categorias[0]

  const tarjetasActivas = (lineaSeleccionada?.productos || [])
    .map((slug, idx) => {
      const p = productosMap[slug]
      if (!p) return null
      return {
        numero: String(idx + 1),
        slug: p.slug,
        titulo: p.nombre,
        ruta: `/productos/${p.slug}`,
        imagen: p.menuImagen || p.estudio?.vistas?.[0]?.imagen || '',
        colorCuadro:
          idx === 0
            ? 'bg-[#1c7605]'
            : idx === 1
              ? 'bg-[#4ea505]'
              : 'bg-[#85d208]',
      }
    })
    .filter(Boolean)

  const claseColumnas =
    tarjetasActivas.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'

  return (
    <header
      ref={navRef}
      className="relative z-50 w-full bg-white border-b border-[#4ea505]/25 shadow-sm select-none"
    >
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link
          to="/"
          onClick={() => setMenuAbierto(false)}
          className="flex items-center group"
        >
          <img
            src="/logos/jamplast-texto.png"
            alt="Jamplast SAS - Peletizados y Envases"
            className="h-10 sm:h-11 w-auto object-contain transition-transform duration-300 ease-out group-hover:scale-105"
          />
        </Link>

        <nav className="flex items-center gap-4 sm:gap-10">
          <Link
            to="/sobre-nosotros"
            onClick={() => setMenuAbierto(false)}
            className="px-3 sm:px-4 py-2 rounded-full text-sm sm:text-[15px] font-bold text-[#1c7605] hover:bg-[#85d208]/20 hover:text-[#4ea505] transition-all duration-200"
          >
            Sobre nosotros
          </Link>

          <button
            type="button"
            onClick={() => setMenuAbierto((prev) => !prev)}
            className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full text-sm sm:text-[15px] font-bold transition-all duration-200 cursor-pointer ${
              menuAbierto
                ? 'bg-[#85d208]/25 text-[#1c7605]'
                : 'text-[#1c7605] hover:bg-[#85d208]/20 hover:text-[#4ea505]'
            }`}
          >
            <span>Productos</span>
            <svg
              className={`w-4 h-4 text-[#85d208] transition-transform duration-300 ease-out ${
                menuAbierto ? 'rotate-180 text-[#1c7605]' : ''
              }`}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>

          <Link
            to="/contacto"
            onClick={() => setMenuAbierto(false)}
            className="px-3 sm:px-4 py-2 rounded-full text-sm sm:text-[15px] font-bold text-[#1c7605] hover:bg-[#85d208]/20 hover:text-[#4ea505] transition-all duration-200"
          >
            Contacto
          </Link>
        </nav>

        <div className="hidden md:flex items-center text-xs font-bold tracking-widest text-[#4ea505]">
          ESP/<span className="text-[#1c7605]">ENG</span>
        </div>
      </div>

      <div
        className={`absolute left-0 right-0 top-full pt-2 px-4 md:px-8 z-50 transition-all duration-300 ease-out origin-top ${
          menuAbierto
            ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
            : 'opacity-0 -translate-y-3 scale-95 pointer-events-none'
        }`}
      >
        <div className="max-w-6xl mx-auto bg-white rounded-[28px] p-6 md:p-7 shadow-2xl border border-[#4ea505]/30">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
            <div className="md:col-span-3 bg-gradient-to-b from-[#85d208]/30 via-[#4ea505]/15 to-[#85d208]/5 rounded-2xl p-5 flex flex-col gap-2 min-h-[280px] border border-[#85d208]/30">
              <span className="text-[15px] font-semibold text-[#4ea505] px-4 pt-1 pb-2">
                Productos
              </span>

              {categorias.map((linea) => {
                const activa = linea.id === lineaSeleccionada?.id
                return (
                  <button
                    key={linea.id}
                    type="button"
                    onMouseEnter={() => setLineaActiva(linea.id)}
                    onClick={() => setLineaActiva(linea.id)}
                    className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl text-left text-[15px] font-bold transition-all duration-200 ease-out cursor-pointer ${
                      activa
                        ? 'bg-white text-[#1c7605] shadow-sm'
                        : 'bg-transparent text-[#1c7605] hover:bg-white hover:text-[#1c7605]'
                    }`}
                  >
                    <span>{linea.nombre}</span>
                    <span className="text-xs text-[#4ea505]">
                      {linea.productos?.length || 0}
                    </span>
                  </button>
                )
              })}
            </div>

            <div
              className={`md:col-span-9 grid grid-cols-1 ${claseColumnas} gap-5 min-h-[280px]`}
            >
              {tarjetasActivas.map((tarjeta) => (
                <Link
                  key={tarjeta.slug}
                  to={tarjeta.ruta}
                  onClick={() => setMenuAbierto(false)}
                  className={`group relative w-full h-full min-h-[220px] sm:min-h-[290px] rounded-2xl overflow-hidden shadow-md hover:shadow-xl border-2 border-[#4ea505]/30 hover:border-[#85d208] transition-all duration-300 ease-out hover:-translate-y-1 cursor-pointer flex items-end p-5 ${tarjeta.colorCuadro}`}
                >
                  {tarjeta.imagen ? (
                    <>
                      <img
                        src={tarjeta.imagen}
                        alt={tarjeta.titulo}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0d3502]/85 via-[#0d3502]/30 to-transparent group-hover:from-[#0d3502]/75 transition-colors duration-300" />
                    </>
                  ) : (
                    <span className="absolute inset-0 flex items-center justify-center text-white/25 font-black text-8xl select-none">
                      {tarjeta.numero}
                    </span>
                  )}

                  <div className="relative z-10 w-full">
                    <span className="block text-xl font-black uppercase tracking-wide text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:translate-x-1 leading-snug">
                      {tarjeta.titulo}
                    </span>
                    <span className="mt-2 inline-block h-1 w-10 rounded-full bg-[#85d208] transition-all duration-300 group-hover:w-16 group-hover:bg-white" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Navbar
