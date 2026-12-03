import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useContent } from '../context/ContentContext.jsx'
import { useSeo } from '../utils/useSeo.js'

function Contacto() {
  const { content } = useContent()
  const info = content.contacto || {}

  useSeo({
    title: 'Contacto y Cotizaciones | Jamplast S.A.S.',
    description:
      'Solicita cotización o muestras de pellets PP Natural, PP Colores, PP Negro, PEAD o servicio de maquila de peletizado en Jamplast S.A.S.',
  })
  const productosLista = Object.values(content.productos || {})
  const [searchParams] = useSearchParams()

  const [form, setForm] = useState({
    nombre: '',
    empresa: '',
    correo: '',
    telefono: '',
    producto: searchParams.get('producto') || 'PP Natural',
    volumen: searchParams.get('volumen') || '',
    mensaje: '',
  })
  const [estado, setEstado] = useState({ enviando: false, exito: false, error: '' })

  useEffect(() => {
    const p = searchParams.get('producto')
    const v = searchParams.get('volumen')
    if (p || v) {
      setForm((prev) => ({
        ...prev,
        producto: p || prev.producto,
        volumen: v || prev.volumen,
      }))
    }
  }, [searchParams])

  const enviar = async (e) => {
    e.preventDefault()
    setEstado({ enviando: true, exito: false, error: '' })
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) {
        setEstado({
          enviando: false,
          exito: false,
          error: data.error || 'No se pudo enviar la solicitud.',
        })
        return
      }
      setEstado({ enviando: false, exito: true, error: '' })
      setForm({
        nombre: '',
        empresa: '',
        correo: '',
        telefono: '',
        producto: 'PP Natural',
        volumen: '',
        mensaje: '',
      })
    } catch {
      setEstado({
        enviando: false,
        exito: false,
        error: 'Error de conexión con el servidor. Intenta nuevamente.',
      })
    }
  }

  return (
    <div className="w-full bg-white text-[#1c7605] py-16 px-6">
      <div className="max-w-6xl mx-auto space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="inline-block px-4 py-1.5 rounded-full bg-[#85d208]/25 text-[#1c7605] text-xs font-extrabold uppercase tracking-widest">
            {info.badge || 'Atención Comercial y Técnica'}
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-[#1c7605]">
            {info.titulo || 'Contacto'}
          </h1>
          <p className="text-base sm:text-lg text-[#1c7605]/80 leading-relaxed">
            {info.descripcion}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div className="p-7 rounded-[28px] bg-[#1c7605] text-white space-y-6 shadow-xl">
              <h2 className="text-2xl font-black">Canales Directos</h2>

              <div className="space-y-4 text-sm">
                <div className="p-4 rounded-2xl bg-white/10">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#85d208] block">
                    Teléfono / WhatsApp Comercial
                  </span>
                  <span className="text-base font-bold mt-1 block">
                    {info.telefono}
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-white/10">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#85d208] block">
                    Correo Electrónico
                  </span>
                  <span className="text-base font-bold mt-1 block">
                    {info.correo}
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-white/10">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#85d208] block">
                    Planta de Procesamiento
                  </span>
                  <span className="text-sm font-semibold mt-1 block">
                    {info.direccion}
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-white/10">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#85d208] block">
                    Horario de Atención
                  </span>
                  <span className="text-sm font-semibold mt-1 block">
                    {info.horario}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <form
            onSubmit={enviar}
            className="lg:col-span-7 p-8 rounded-[28px] bg-white border-2 border-[#4ea505]/30 shadow-lg space-y-5"
          >
            <h2 className="text-2xl font-black text-[#1c7605]">
              Solicitar Cotización o Muestra
            </h2>

            {estado.exito && (
              <div className="p-4 rounded-2xl bg-[#85d208]/25 border border-[#4ea505] text-[#1c7605] text-sm font-bold">
                ✓ ¡Solicitud enviada correctamente! El equipo de Jamplast SAS se pondrá en contacto contigo pronto.
              </div>
            )}

            {estado.error && (
              <div className="p-4 rounded-2xl bg-red-50 border border-red-300 text-red-700 text-sm font-bold">
                {estado.error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-[#4ea505] mb-1.5">
                  Nombre completo *
                </label>
                <input
                  type="text"
                  required
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border-2 border-[#4ea505]/25 focus:border-[#1c7605] focus:outline-none text-sm font-medium"
                  placeholder="Tu nombre"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-[#4ea505] mb-1.5">
                  Empresa
                </label>
                <input
                  type="text"
                  value={form.empresa}
                  onChange={(e) => setForm({ ...form, empresa: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border-2 border-[#4ea505]/25 focus:border-[#1c7605] focus:outline-none text-sm font-medium"
                  placeholder="Nombre de tu compañía"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-[#4ea505] mb-1.5">
                  Correo corporativo *
                </label>
                <input
                  type="email"
                  required
                  value={form.correo}
                  onChange={(e) => setForm({ ...form, correo: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border-2 border-[#4ea505]/25 focus:border-[#1c7605] focus:outline-none text-sm font-medium"
                  placeholder="correo@empresa.com"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-[#4ea505] mb-1.5">
                  Teléfono / WhatsApp
                </label>
                <input
                  type="tel"
                  value={form.telefono}
                  onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border-2 border-[#4ea505]/25 focus:border-[#1c7605] focus:outline-none text-sm font-medium"
                  placeholder="+57 300 000 0000"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-[#4ea505] mb-1.5">
                  Producto o Servicio de interés
                </label>
                <select
                  value={form.producto}
                  onChange={(e) => setForm({ ...form, producto: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border-2 border-[#4ea505]/25 focus:border-[#1c7605] focus:outline-none text-sm font-bold bg-white"
                >
                  {productosLista.map((p) => (
                    <option key={p.slug} value={p.nombre}>
                      {p.categoriaNombre} — {p.nombre}
                    </option>
                  ))}
                  <option value="Otro / Desarrollo especial">
                    Otro / Desarrollo especial
                  </option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-[#4ea505] mb-1.5">
                  Volumen estimado
                </label>
                <input
                  type="text"
                  value={form.volumen}
                  onChange={(e) => setForm({ ...form, volumen: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border-2 border-[#4ea505]/25 focus:border-[#1c7605] focus:outline-none text-sm font-medium"
                  placeholder="Ej. 2 Toneladas / 80 bultos"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#4ea505] mb-1.5">
                Detalles técnicos o mensaje *
              </label>
              <textarea
                rows="4"
                required
                value={form.mensaje}
                onChange={(e) => setForm({ ...form, mensaje: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border-2 border-[#4ea505]/25 focus:border-[#1c7605] focus:outline-none text-sm font-medium"
                placeholder="Cuéntanos sobre tu proceso (inyección, soplado, extrusión o maquila), color deseado y frecuencia de entrega..."
              />
            </div>

            <button
              type="submit"
              disabled={estado.enviando}
              className="w-full py-3.5 px-6 rounded-full bg-[#1c7605] hover:bg-[#4ea505] disabled:opacity-60 text-white font-extrabold text-sm sm:text-base shadow-lg transition-all cursor-pointer"
            >
              {estado.enviando ? 'Enviando solicitud...' : 'Enviar Solicitud Comercial →'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Contacto
