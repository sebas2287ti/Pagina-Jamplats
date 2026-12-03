import { Link } from 'react-router-dom'
import { useContent } from '../context/ContentContext.jsx'

function InfoColumns() {
  const { content } = useContent()
  const columnas = content.home?.infoColumns || []

  return (
    <section className="w-full bg-white py-16 px-4 sm:px-8">
      <div className="max-w-6xl mx-auto space-y-12">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <span className="inline-block px-4 py-1 rounded-full bg-[#85d208]/25 text-[#1c7605] text-xs font-extrabold uppercase tracking-widest">
            Portafolio Industrial Jamplast SAS
          </span>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-[#1c7605]">
            Soluciones en Resinas Recuperadas
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {columnas.map((col, idx) => (
            <div
              key={col.id || idx}
              className="group flex flex-col justify-between rounded-[28px] overflow-hidden border-2 border-[#4ea505]/25 hover:border-[#1c7605] bg-white shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              <div>
                <div className="relative h-52 w-full overflow-hidden bg-[#1c7605]/10">
                  {col.imagen && (
                    <img
                      src={col.imagen}
                      alt={col.titulo}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                  {col.etiqueta && (
                    <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/95 backdrop-blur-sm text-[#1c7605] text-[11px] font-extrabold uppercase tracking-wider shadow-sm">
                      {col.etiqueta}
                    </span>
                  )}
                </div>

                <div className="p-7 text-center space-y-3">
                  <h3 className="text-xl font-black uppercase tracking-wide text-[#1c7605] group-hover:text-[#4ea505] transition-colors">
                    {col.titulo}
                  </h3>
                  <p className="text-sm sm:text-base text-[#1c7605]/80 leading-relaxed">
                    {col.descripcion}
                  </p>
                </div>
              </div>

              <div className="px-7 pb-7">
                <Link
                  to={col.ruta || '/contacto'}
                  className="block w-full py-3 px-6 rounded-full bg-[#1c7605] hover:bg-[#4ea505] active:bg-[#85d208] text-white font-bold text-center text-sm sm:text-base shadow-md hover:shadow-lg transition-all duration-300"
                >
                  {col.textoBoton || 'Explorar'}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default InfoColumns
