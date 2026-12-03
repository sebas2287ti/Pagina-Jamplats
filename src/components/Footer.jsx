import { Link } from 'react-router-dom'
import { useContent } from '../context/ContentContext.jsx'

function Footer() {
  const { content } = useContent()
  const contacto = content.contacto || {}

  return (
    <footer className="w-full bg-[#134e03] text-white border-t-4 border-[#85d208]">
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-5 space-y-4">
          <div className="inline-block bg-white px-4 py-2 rounded-2xl">
            <img
              src="/logos/jamplast-texto.png"
              alt="Jamplast SAS"
              className="h-9 w-auto object-contain"
            />
          </div>
          <p className="text-sm text-white/80 leading-relaxed max-w-md">
            {content.brand?.lema ||
              'Impulsando la Economía Circular con Materia Prima de Calidad.'}{' '}
            Capacidad operativa de +200 Ton/mes en resinas de Polipropileno (PP)
            y PEAD.
          </p>
        </div>

        <div className="md:col-span-3 space-y-3">
          <h4 className="text-xs font-extrabold uppercase tracking-widest text-[#85d208]">
            Portafolio
          </h4>
          <ul className="space-y-2 text-sm text-white/85">
            <li>
              <Link to="/productos/pp-natural" className="hover:text-[#85d208]">
                Inyección — PP Natural / Colores / Negro
              </Link>
            </li>
            <li>
              <Link to="/productos/pead-natural" className="hover:text-[#85d208]">
                Extrusión — PEAD Natural / Blanco / Negro
              </Link>
            </li>
            <li>
              <Link
                to="/productos/servicio-procesamiento"
                className="hover:text-[#85d208]"
              >
                Maquila y Soporte a Residuos
              </Link>
            </li>
            <li>
              <Link to="/sobre-nosotros" className="hover:text-[#85d208]">
                Sobre Nosotros
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-4 space-y-3">
          <h4 className="text-xs font-extrabold uppercase tracking-widest text-[#85d208]">
            Contacto Industrial
          </h4>
          <div className="space-y-1.5 text-sm text-white/85">
            <p>{contacto.correo}</p>
            <p>{contacto.telefono}</p>
            <p className="text-xs text-white/70">{contacto.direccion}</p>
          </div>
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/65">
          <span>
            © {new Date().getFullYear()} Peletizados y Envases Jamplast S.A.S. Todos los derechos reservados.
          </span>
          <Link
            to="/admin-jamplast"
            className="inline-flex items-center gap-1.5 text-white/50 hover:text-[#85d208] transition-colors"
            title="Acceso exclusivo para propietarios"
          >
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
            <span>Portal Propietarios</span>
          </Link>
        </div>
      </div>
    </footer>
  )
}

export default Footer
