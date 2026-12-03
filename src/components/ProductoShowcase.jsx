import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useContent } from '../context/ContentContext.jsx'
import { useSeo } from '../utils/useSeo.js'

function ProductoShowcase({ slug }) {
  const { content } = useContent()
  const producto = content.productos?.[slug]

  const productSchema = useMemo(() => {
    if (!producto) return null
    return {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: producto.nombreCompleto || producto.nombre,
      description: producto.hero?.descripcion || '',
      category: producto.categoriaNombre,
      image: producto.menuImagen,
      brand: {
        '@type': 'Brand',
        name: 'Jamplast S.A.S.',
      },
    }
  }, [producto])

  useSeo({
    title: producto
      ? `${producto.nombre} (${producto.categoriaNombre}) | Jamplast S.A.S.`
      : 'Producto | Jamplast S.A.S.',
    description: producto?.hero?.descripcion || '',
    jsonLd: productSchema,
  })

  const variantes = producto?.estudio?.variantes || []
  const vistas = producto?.estudio?.vistas || []
  const specs = producto?.especificaciones || {}
  const categoriasSpecs = specs.categorias || []
  const etapasProceso = specs.etapasProceso || []
  const calc = specs.calculadora || {
    unidadNombre: producto?.nombre || 'Resina',
    kgPorBulto: 25,
    bultosPorEstiba: 40,
    co2PorKg: 1.85,
    defaultTon: 2,
  }

  const [varianteIdx, setVarianteIdx] = useState(0)
  const [vistaIdx, setVistaIdx] = useState(0)

  const [tabSpec, setTabSpec] = useState('ficha')
  const [catActiva, setCatActiva] = useState(categoriasSpecs[0]?.id || 'todas')
  const [filaExpandida, setFilaExpandida] = useState(null)
  const [metricaSeleccionada, setMetricaSeleccionada] = useState(0)
  const [etapaActiva, setEtapaActiva] = useState(0)
  const [toneladas, setToneladas] = useState(calc.defaultTon || 2)
  const [copiado, setCopiado] = useState(false)

  useEffect(() => {
    setVarianteIdx(0)
    setVistaIdx(0)
    setTabSpec('ficha')
    setCatActiva(categoriasSpecs[0]?.id || 'todas')
    setFilaExpandida(null)
    setMetricaSeleccionada(0)
    setEtapaActiva(0)
    setToneladas(calc.defaultTon || 2)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [slug])

  if (!producto) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-24 text-center">
        <h1 className="text-3xl font-black text-[#1c7605]">Producto no encontrado</h1>
        <Link
          to="/"
          className="mt-6 inline-block px-6 py-3 rounded-full bg-[#1c7605] text-white font-bold"
        >
          Volver al inicio
        </Link>
      </div>
    )
  }

  const varianteActual = variantes[varianteIdx] || variantes[0] || {}
  const vistaActual = vistas[vistaIdx] || vistas[0] || {}

  const imagenActiva =
    vistaIdx === 0
      ? varianteActual.imagen || vistaActual.imagen || producto.menuImagen
      : vistaActual.imagen || varianteActual.imagen || producto.menuImagen

  const categoriaActual = content.categoriasMenu?.find(
    (c) => c.id === producto.categoriaId
  )
  const hermanos = (categoriaActual?.productos || [])
    .map((s) => content.productos?.[s])
    .filter(Boolean)

  const kilosTotales = Math.round(toneladas * 1000)
  const bultosTotales = Math.ceil(kilosTotales / (calc.kgPorBulto || 25))
  const estibasTotales = (bultosTotales / (calc.bultosPorEstiba || 40)).toFixed(2)
  const co2MitigadoKg = Math.round(kilosTotales * (calc.co2PorKg || 1.85))
  const co2MitigadoTon = (co2MitigadoKg / 1000).toFixed(2)
  const arbolesEquivalentes = Math.max(1, Math.round(co2MitigadoKg / 21))
  const modalidadLogistica =
    toneladas < 1
      ? 'Despacho por Bultos (Entrega Inmediata)'
      : toneladas < 5
        ? 'Despacho por Estiba Industrial (1 Ton)'
        : 'Suministro Programado Prioritario (+5 Ton/mes)'

  const copiarFicha = async () => {
    const lineas = [
      `JAMPLAST S.A.S. — FICHA TÉCNICA: ${producto.nombreCompleto || producto.nombre}`,
      `Línea: ${producto.categoriaNombre} | Código: ${varianteActual.codigo || 'STD'}`,
      '',
      '--- INDICADORES CLAVE ---',
      ...(specs.metricasVisuales || []).map(
        (m) => `• ${m.nombre}: ${m.rangoTexto} (${m.nota})`
      ),
      '',
      ...categoriasSpecs.flatMap((cat) => [
        `--- ${cat.nombre.toUpperCase()} ---`,
        ...cat.filas.map((f) => `• ${f.parametro}: ${f.valor}`),
        '',
      ]),
    ].join('\n')
    try {
      await navigator.clipboard.writeText(lineas)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2500)
    } catch {
      setCopiado(false)
    }
  }

  const categoriaVisible =
    categoriasSpecs.find((c) => c.id === catActiva) || categoriasSpecs[0]
  const etapaActual = etapasProceso[etapaActiva] || etapasProceso[0]
  const tarjetasBento = producto.bento?.tarjetas || []

  return (
    <div className="w-full bg-white text-[#1c7605] pb-28 selection:bg-[#85d208]/40">
      <div className="sticky top-0 z-30 w-full bg-white/85 backdrop-blur-xl border-b border-[#4ea505]/20">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-[#85d208]/25 text-[#1c7605] text-[11px] font-extrabold uppercase tracking-wider">
              {producto.categoriaNombre}
            </span>
            <span className="text-base font-extrabold tracking-tight text-[#1c7605]">
              {producto.nombre}
            </span>
          </div>

          <div className="flex items-center gap-5 text-xs font-semibold">
            <a
              href="#estudio-visual"
              className="hidden sm:inline-block text-[#1c7605]/80 hover:text-[#4ea505] transition-colors"
            >
              {producto.estudio?.tituloAncla || 'Estudio Visual'}
            </a>
            <a
              href="#bento-ingenieria"
              className="hidden sm:inline-block text-[#1c7605]/80 hover:text-[#4ea505] transition-colors"
            >
              Ingeniería
            </a>
            <a
              href="#especificaciones-interactivas"
              className="hidden sm:inline-block text-[#1c7605]/80 hover:text-[#4ea505] transition-colors"
            >
              Especificaciones
            </a>
            <Link
              to={`/contacto?producto=${encodeURIComponent(producto.nombre)}`}
              className="px-4 py-1.5 rounded-full bg-[#1c7605] hover:bg-[#4ea505] text-white font-bold transition-colors shadow-xs"
            >
              Cotizar
            </Link>
          </div>
        </div>
      </div>

      <section className="max-w-5xl mx-auto px-6 pt-16 pb-10 text-center space-y-5">
        <span className="inline-block text-xs sm:text-sm font-extrabold uppercase tracking-widest text-[#4ea505]">
          {producto.hero?.etiqueta}
        </span>

        <h1 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight text-[#1c7605] leading-[1.06]">
          {producto.hero?.tituloLinea1}
          <span className="block bg-gradient-to-r from-[#1c7605] via-[#4ea505] to-[#85d208] bg-clip-text text-transparent">
            {producto.hero?.tituloLinea2}
          </span>
        </h1>

        <p className="text-lg sm:text-xl text-[#1c7605]/80 max-w-2xl mx-auto font-medium leading-relaxed">
          {producto.hero?.descripcion}
        </p>
      </section>

      <section id="estudio-visual" className="max-w-6xl mx-auto px-6 py-8">
        <div
          className={`relative w-full h-[420px] sm:h-[500px] md:h-[560px] rounded-[36px] overflow-hidden shadow-2xl border border-[#4ea505]/25 bg-gradient-to-br ${
            varianteActual.claseEscenario || 'from-[#1c7605] to-[#4ea505]'
          } transition-all duration-700 ease-out flex flex-col items-center justify-between p-6 sm:p-10`}
        >
          {imagenActiva && (
            <>
              <img
                key={`${slug}-${varianteIdx}-${vistaIdx}-${imagenActiva}`}
                src={imagenActiva}
                alt={`${producto.nombre} - ${vistaActual.etiqueta || varianteActual.nombre}`}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out scale-100"
              />
              <div
                className="absolute inset-0 transition-all duration-500"
                style={{
                  background: `linear-gradient(180deg, rgba(15,23,12,0.42) 0%, rgba(15,23,12,0.12) 45%, rgba(15,23,12,0.68) 100%)`,
                }}
              />
              {slug === 'pp-colores' && varianteActual.hex && (
                <div
                  className="absolute inset-0 mix-blend-multiply opacity-25 transition-colors duration-500 pointer-events-none"
                  style={{ backgroundColor: varianteActual.hex }}
                />
              )}
            </>
          )}

          <div className="relative z-10 w-full flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="px-4 py-1.5 rounded-full bg-white/95 backdrop-blur-md text-[#1c7605] text-xs font-extrabold uppercase tracking-wider shadow-sm">
                {varianteActual.codigo || 'JAMPLAST-STD'}
              </span>
              {vistaActual.etiqueta && (
                <span className="hidden sm:inline-block px-3.5 py-1.5 rounded-full bg-[#1c7605]/85 backdrop-blur-md text-white text-xs font-bold shadow-sm">
                  {vistaActual.etiqueta}
                </span>
              )}
            </div>

            {vistas.length > 0 && (
              <div className="flex items-center gap-1.5 bg-white/95 backdrop-blur-md p-1.5 rounded-full shadow-md">
                {vistas.map((v, idx) => (
                  <button
                    key={v.id || idx}
                    type="button"
                    onClick={() => setVistaIdx(idx)}
                    title={v.etiqueta}
                    className={`px-3 h-8 rounded-full text-xs font-black transition-all cursor-pointer ${
                      vistaIdx === idx
                        ? 'bg-[#1c7605] text-white scale-105 shadow-xs'
                        : 'text-[#1c7605] hover:bg-[#85d208]/30'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="relative z-10 w-full flex flex-col items-center text-center space-y-3 mt-auto">
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.45)]">
              {varianteActual.nombre || producto.nombre}
            </h2>
            {varianteActual.descripcion && (
              <p className="max-w-2xl px-5 py-3 rounded-2xl bg-white/92 backdrop-blur-md text-[#1c7605] text-xs sm:text-sm font-semibold shadow-lg">
                {varianteActual.descripcion}
              </p>
            )}
          </div>
        </div>

        {vistas.length > 1 && (
          <div className="mt-4 grid grid-cols-3 gap-3 max-w-2xl mx-auto">
            {vistas.map((v, idx) => {
              const activa = idx === vistaIdx
              return (
                <button
                  key={v.id || idx}
                  type="button"
                  onClick={() => setVistaIdx(idx)}
                  className={`group flex items-center gap-3 p-2 rounded-2xl border-2 text-left transition-all duration-200 cursor-pointer ${
                    activa
                      ? 'border-[#1c7605] bg-[#85d208]/20 shadow-sm'
                      : 'border-[#4ea505]/20 bg-white hover:border-[#4ea505]'
                  }`}
                >
                  <div className="w-12 h-10 rounded-xl overflow-hidden flex-shrink-0 bg-[#1c7605]/10">
                    {v.imagen && (
                      <img
                        src={v.imagen}
                        alt={v.etiqueta}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    )}
                  </div>
                  <span className="text-[11px] sm:text-xs font-bold text-[#1c7605] leading-tight line-clamp-2">
                    {v.etiqueta}
                  </span>
                </button>
              )
            })}
          </div>
        )}

        {variantes.length > 0 && (
          <div className="mt-8 flex flex-col items-center space-y-4">
            <span className="text-sm font-extrabold text-[#1c7605]">
              {producto.estudio?.variantesEtiqueta || 'Acabado seleccionado:'}{' '}
              <span className="text-[#4ea505]">{varianteActual.nombre}</span>
            </span>

            {variantes.length > 4 ? (
              <div className="inline-flex flex-wrap items-center justify-center gap-4 px-6 py-4 rounded-full bg-white shadow-xl border border-[#4ea505]/30">
                {variantes.map((item, idx) => {
                  const activo = idx === varianteIdx
                  return (
                    <button
                      key={item.id || idx}
                      type="button"
                      onClick={() => {
                        setVarianteIdx(idx)
                        setVistaIdx(0)
                      }}
                      aria-label={item.nombre}
                      title={item.nombre}
                      className={`w-9 h-9 rounded-full transition-all duration-300 cursor-pointer ${
                        item.claseCirculo || 'bg-[#1c7605]'
                      } ${
                        activo
                          ? 'ring-3 ring-offset-3 ring-[#1c7605] scale-115 shadow-md'
                          : 'opacity-80 hover:opacity-100 hover:scale-110'
                      }`}
                    />
                  )
                })}
              </div>
            ) : (
              <div className="inline-flex flex-wrap items-center justify-center gap-2.5 p-2 rounded-3xl sm:rounded-full bg-white shadow-xl border border-[#4ea505]/30">
                {variantes.map((item, idx) => {
                  const activo = idx === varianteIdx
                  return (
                    <button
                      key={item.id || idx}
                      type="button"
                      onClick={() => {
                        setVarianteIdx(idx)
                        setVistaIdx(0)
                      }}
                      className={`flex items-center gap-2.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-extrabold transition-all duration-200 cursor-pointer ${
                        activo
                          ? 'bg-[#1c7605] text-white shadow-md scale-[1.02]'
                          : 'bg-transparent text-[#1c7605] hover:bg-[#85d208]/20'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full flex-shrink-0 ${
                          item.claseCirculo || 'bg-[#85d208]'
                        } ${activo ? 'ring-2 ring-white' : ''}`}
                      />
                      <span>{item.nombre}</span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </section>

      {tarjetasBento.length >= 5 && (
        <section id="bento-ingenieria" className="max-w-6xl mx-auto px-6 pt-20 space-y-10">
          <div className="text-center space-y-2">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#4ea505]">
              {producto.bento?.etiqueta}
            </span>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-[#1c7605]">
              {producto.bento?.titulo}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-7 p-8 sm:p-10 rounded-[32px] bg-[#1c7605] text-white flex flex-col justify-between min-h-[290px] shadow-lg hover:shadow-xl transition-shadow">
              <div className="space-y-3">
                <span className="text-xs font-extrabold uppercase tracking-widest text-[#85d208]">
                  {tarjetasBento[0].etiqueta}
                </span>
                <h3 className="text-2xl sm:text-4xl font-black leading-tight">
                  {tarjetasBento[0].titulo}
                </h3>
              </div>
              <p className="text-sm sm:text-base text-white/85 leading-relaxed pt-6">
                {tarjetasBento[0].descripcion}
              </p>
            </div>

            <div className="md:col-span-5 p-8 sm:p-10 rounded-[32px] bg-[#85d208]/20 border-2 border-[#4ea505]/30 flex flex-col justify-between min-h-[290px]">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#4ea505]">
                {tarjetasBento[1].etiqueta}
              </span>
              <div className="my-4">
                <span className="text-6xl sm:text-7xl font-black text-[#1c7605] tracking-tighter">
                  {tarjetasBento[1].metrica}
                </span>
                {tarjetasBento[1].unidad && (
                  <span className="text-2xl font-black text-[#4ea505] ml-2">
                    {tarjetasBento[1].unidad}
                  </span>
                )}
              </div>
              <p className="text-sm font-semibold text-[#1c7605]/85 leading-relaxed">
                {tarjetasBento[1].descripcion}
              </p>
            </div>

            <div className="md:col-span-4 p-8 rounded-[32px] bg-white border-2 border-[#4ea505]/30 flex flex-col justify-between hover:border-[#1c7605] transition-colors">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#4ea505]">
                {tarjetasBento[2].etiqueta}
              </span>
              <div className="text-3xl sm:text-4xl font-black text-[#1c7605] my-4">
                {tarjetasBento[2].metrica}
              </div>
              <p className="text-sm text-[#1c7605]/80 font-medium">
                {tarjetasBento[2].descripcion}
              </p>
            </div>

            <div className="md:col-span-4 p-8 rounded-[32px] bg-white border-2 border-[#4ea505]/30 flex flex-col justify-between hover:border-[#1c7605] transition-colors">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#4ea505]">
                {tarjetasBento[3].etiqueta}
              </span>
              <div className="text-3xl sm:text-4xl font-black text-[#1c7605] my-4">
                {tarjetasBento[3].metrica}
              </div>
              <p className="text-sm text-[#1c7605]/80 font-medium">
                {tarjetasBento[3].descripcion}
              </p>
            </div>

            <div className="md:col-span-4 p-8 rounded-[32px] bg-[#4ea505] text-white flex flex-col justify-between shadow-md">
              <span className="text-xs font-extrabold uppercase tracking-widest text-white/90">
                {tarjetasBento[4].etiqueta}
              </span>
              <div className="text-4xl sm:text-5xl font-black my-4">
                {tarjetasBento[4].metrica}
              </div>
              <p className="text-sm text-white/90 font-medium">
                {tarjetasBento[4].descripcion}
              </p>
            </div>
          </div>
        </section>
      )}

      <section
        id="especificaciones-interactivas"
        className="max-w-6xl mx-auto px-6 pt-24 space-y-10"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b-2 border-[#1c7605] pb-6">
          <div className="space-y-2">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#85d208]/25 text-[#1c7605] text-xs font-extrabold uppercase tracking-widest">
              {specs.etiqueta || `Línea ${producto.nombre}`}
            </span>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-[#1c7605]">
              {specs.titulo || 'Especificaciones Técnicas'}
            </h2>
          </div>

          <div className="inline-flex flex-wrap p-1.5 rounded-2xl bg-[#85d208]/20 border border-[#4ea505]/30 gap-1">
            {[
              { id: 'ficha', label: 'Indicadores y Ficha' },
              { id: 'proceso', label: 'Proceso de Planta 360°' },
              { id: 'simulador', label: 'Simulador Lote & CO₂' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTabSpec(tab.id)}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all duration-200 cursor-pointer ${
                  tabSpec === tab.id
                    ? 'bg-[#1c7605] text-white shadow-md'
                    : 'text-[#1c7605] hover:bg-white/80'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {tabSpec === 'ficha' && (
          <div className="space-y-10">
            {specs.metricasVisuales?.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {specs.metricasVisuales.map((metrica, idx) => {
                  const activa = metricaSeleccionada === idx
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setMetricaSeleccionada(idx)}
                      className={`text-left p-6 rounded-3xl border-2 transition-all duration-300 cursor-pointer ${
                        activa
                          ? 'border-[#1c7605] bg-[#85d208]/15 shadow-lg -translate-y-0.5'
                          : 'border-[#4ea505]/25 bg-white hover:border-[#4ea505]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-[#4ea505]">
                          {metrica.nombre}
                        </span>
                        <span className="px-3 py-1 rounded-full bg-[#1c7605] text-white text-xs font-black whitespace-nowrap">
                          {metrica.rangoTexto}
                        </span>
                      </div>

                      <div className="w-full h-3 rounded-full bg-[#1c7605]/10 overflow-hidden mb-3">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#1c7605] via-[#4ea505] to-[#85d208] transition-all duration-700"
                          style={{ width: `${Math.min(100, Math.max(12, metrica.porcentaje || 85))}%` }}
                        />
                      </div>

                      <p className="text-xs sm:text-sm font-medium text-[#1c7605]/85 leading-relaxed">
                        {metrica.nota}
                      </p>
                    </button>
                  )
                })}
              </div>
            )}

            <div className="rounded-[32px] border-2 border-[#4ea505]/30 bg-white overflow-hidden shadow-md">
              <div className="px-6 py-5 bg-[#85d208]/15 border-b border-[#4ea505]/25 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  {categoriasSpecs.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setCatActiva(cat.id)
                        setFilaExpandida(null)
                      }}
                      className={`px-4 py-2 rounded-full text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                        categoriaVisible?.id === cat.id
                          ? 'bg-[#1c7605] text-white shadow-sm'
                          : 'bg-white text-[#1c7605] border border-[#4ea505]/30 hover:border-[#1c7605]'
                      }`}
                    >
                      {cat.nombre}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={copiarFicha}
                  className="px-4 py-2 rounded-full bg-white hover:bg-[#1c7605] text-[#1c7605] hover:text-white border border-[#1c7605] text-xs font-extrabold transition-colors cursor-pointer"
                >
                  {copiado ? '✓ Ficha copiada' : 'Copiar Ficha Técnica'}
                </button>
              </div>

              <div className="divide-y divide-[#4ea505]/20">
                {(categoriaVisible?.filas || []).map((fila, idx) => {
                  const key = `${categoriaVisible?.id}-${idx}`
                  const abierta = filaExpandida === key
                  return (
                    <div key={key} className="transition-colors hover:bg-[#85d208]/10">
                      <button
                        type="button"
                        onClick={() => setFilaExpandida(abierta ? null : key)}
                        className="w-full px-6 py-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-center text-left cursor-pointer"
                      >
                        <div className="md:col-span-4 flex items-center gap-3">
                          <span
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black transition-transform duration-300 ${
                              abierta
                                ? 'bg-[#1c7605] text-white rotate-45'
                                : 'bg-[#85d208]/30 text-[#1c7605]'
                            }`}
                          >
                            +
                          </span>
                          <span className="text-sm sm:text-base font-extrabold text-[#1c7605]">
                            {fila.parametro}
                          </span>
                        </div>
                        <div className="md:col-span-7 text-sm sm:text-base font-semibold text-[#1c7605]/90">
                          {fila.valor}
                        </div>
                        <div className="md:col-span-1 text-right hidden md:block text-xs font-bold text-[#4ea505]">
                          {abierta ? 'Ocultar' : 'Detalle'}
                        </div>
                      </button>

                      {abierta && fila.detalle && (
                        <div className="px-6 pb-5 md:pl-16">
                          <div className="p-4 rounded-2xl bg-[#1c7605] text-white text-xs sm:text-sm font-medium leading-relaxed shadow-inner">
                            <span className="text-[#85d208] font-extrabold uppercase tracking-wider text-[11px] block mb-1">
                              Nota de Ingeniería Jamplast SAS
                            </span>
                            {fila.detalle}
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {tabSpec === 'proceso' && etapasProceso.length > 0 && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {etapasProceso.map((etapa, idx) => {
                const activa = idx === etapaActiva
                const completada = idx < etapaActiva
                return (
                  <button
                    key={etapa.paso}
                    type="button"
                    onClick={() => setEtapaActiva(idx)}
                    className={`p-4 rounded-2xl border-2 text-left transition-all duration-300 cursor-pointer flex flex-col justify-between min-h-[115px] ${
                      activa
                        ? 'bg-[#1c7605] text-white border-[#1c7605] shadow-xl -translate-y-1'
                        : completada
                          ? 'bg-[#85d208]/20 text-[#1c7605] border-[#4ea505]'
                          : 'bg-white text-[#1c7605] border-[#4ea505]/25 hover:border-[#4ea505]'
                    }`}
                  >
                    <span
                      className={`text-xs font-black px-2.5 py-0.5 rounded-full w-fit ${
                        activa
                          ? 'bg-[#85d208] text-[#1c7605]'
                          : 'bg-[#85d208]/30 text-[#1c7605]'
                      }`}
                    >
                      Paso {etapa.paso}
                    </span>
                    <span className="text-xs sm:text-sm font-extrabold leading-snug mt-3">
                      {etapa.titulo}
                    </span>
                  </button>
                )
              })}
            </div>

            {etapaActual && (
              <div className="rounded-[32px] bg-gradient-to-br from-[#1c7605] to-[#134e03] text-white p-8 sm:p-10 shadow-2xl space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-xs font-extrabold uppercase tracking-widest text-[#85d208]">
                      Etapa {etapaActual.paso} de {etapasProceso.length} • Protocolo Industrial
                    </span>
                    <h3 className="text-2xl sm:text-4xl font-black">
                      {etapaActual.titulo}
                    </h3>
                  </div>

                  <span className="px-4 py-2 rounded-full bg-[#85d208] text-[#1c7605] text-xs sm:text-sm font-black uppercase tracking-wider">
                    {etapaActual.indicador}
                  </span>
                </div>

                <div className="w-full h-2.5 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#85d208] transition-all duration-500"
                    style={{
                      width: `${((etapaActiva + 1) / etapasProceso.length) * 100}%`,
                    }}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                  <div className="p-6 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 space-y-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#85d208]">
                      ¿Qué ocurre en esta etapa?
                    </span>
                    <p className="text-sm sm:text-base text-white/95 leading-relaxed font-medium">
                      {etapaActual.resumen}
                    </p>
                  </div>

                  <div className="p-6 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 space-y-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#85d208]">
                      Punto de Control de Calidad
                    </span>
                    <p className="text-sm sm:text-base text-white/95 leading-relaxed font-medium">
                      {etapaActual.control}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      setEtapaActiva((prev) =>
                        prev === 0 ? etapasProceso.length - 1 : prev - 1
                      )
                    }
                    className="px-5 py-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                  >
                    ← Etapa Anterior
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setEtapaActiva((prev) =>
                        prev === etapasProceso.length - 1 ? 0 : prev + 1
                      )
                    }
                    className="px-5 py-2.5 rounded-full bg-[#85d208] hover:bg-white text-[#1c7605] text-xs sm:text-sm font-black transition-colors cursor-pointer"
                  >
                    Siguiente Etapa →
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {tabSpec === 'simulador' && (
          <div className="rounded-[32px] border-2 border-[#4ea505]/35 bg-white p-8 sm:p-10 shadow-xl space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-widest text-[#4ea505]">
                  Calculadora de Suministro y Sostenibilidad
                </span>
                <h3 className="text-2xl sm:text-3xl font-black text-[#1c7605] mt-1">
                  Simula tu pedido de {calc.unidadNombre || producto.nombre}
                </h3>
              </div>

              <div className="flex flex-wrap gap-2">
                {[0.5, 1, 2, 5, 10, 25].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setToneladas(preset)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
                      toneladas === preset
                        ? 'bg-[#1c7605] text-white'
                        : 'bg-[#85d208]/20 text-[#1c7605] hover:bg-[#85d208]/40'
                    }`}
                  >
                    {preset < 1 ? `${preset * 1000} kg` : `${preset} Ton`}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-[#85d208]/15 border border-[#4ea505]/25 space-y-4">
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-bold text-[#1c7605]">
                  Volumen mensual / por lote estimado:
                </span>
                <span className="text-3xl sm:text-4xl font-black text-[#1c7605]">
                  {toneladas < 1
                    ? `${kilosTotales.toLocaleString('es-CO')} kg`
                    : `${toneladas} Toneladas`}{' '}
                  <span className="text-sm font-bold text-[#4ea505]">
                    ({kilosTotales.toLocaleString('es-CO')} kg)
                  </span>
                </span>
              </div>

              <input
                type="range"
                min="0.25"
                max="50"
                step="0.25"
                value={toneladas}
                onChange={(e) => setToneladas(Number(e.target.value))}
                className="w-full accent-[#1c7605] h-2.5 bg-white rounded-lg cursor-pointer"
              />

              <div className="flex justify-between text-[11px] font-bold text-[#4ea505]">
                <span>250 kg (10 bultos)</span>
                <span>10 Ton</span>
                <span>25 Ton</span>
                <span>50 Ton / mes</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-[#1c7605] text-white space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-[#85d208]">
                  Empaque Requerido
                </span>
                <div className="text-3xl font-black">
                  {bultosTotales.toLocaleString('es-CO')}
                </div>
                <span className="text-xs text-white/85 block">
                  Bultos herméticos de {calc.kgPorBulto} kg
                </span>
              </div>

              <div className="p-5 rounded-2xl bg-[#85d208]/20 border border-[#4ea505]/30 space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-[#4ea505]">
                  Logística en Estibas
                </span>
                <div className="text-3xl font-black text-[#1c7605]">
                  {estibasTotales}
                </div>
                <span className="text-xs text-[#1c7605]/80 block">
                  Estibas industriales ({calc.bultosPorEstiba} bultos c/u)
                </span>
              </div>

              <div className="p-5 rounded-2xl bg-[#4ea505] text-white space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-white/90">
                  CO₂ Mitigado
                </span>
                <div className="text-3xl font-black">
                  {co2MitigadoTon} Ton
                </div>
                <span className="text-xs text-white/90 block">
                  Equivalente a ~{arbolesEquivalentes.toLocaleString('es-CO')} árboles/año
                </span>
              </div>

              <div className="p-5 rounded-2xl bg-white border-2 border-[#1c7605]/25 space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-[#4ea505]">
                  Residuo Recuperado
                </span>
                <div className="text-3xl font-black text-[#1c7605]">
                  {kilosTotales.toLocaleString('es-CO')} kg
                </div>
                <span className="text-xs text-[#1c7605]/80 block">
                  Reintegrados en economía circular
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-2xl bg-[#85d208]/15 border border-[#4ea505]/30">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#4ea505]">
                  Modalidad sugerida para tu operación
                </span>
                <div className="text-base sm:text-lg font-black text-[#1c7605]">
                  {modalidadLogistica}
                </div>
              </div>
              <Link
                to={`/contacto?producto=${encodeURIComponent(
                  producto.nombre
                )}&volumen=${encodeURIComponent(
                  `${kilosTotales} kg (${bultosTotales} bultos)`
                )}`}
                className="px-6 py-3 rounded-full bg-[#1c7605] hover:bg-[#4ea505] text-white text-sm font-extrabold shadow-md transition-all hover:-translate-y-0.5 whitespace-nowrap"
              >
                Cotizar este volumen →
              </Link>
            </div>
          </div>
        )}
      </section>

      {hermanos.length > 1 && (
        <section className="max-w-6xl mx-auto px-6 pt-20">
          <div className="border-t border-[#4ea505]/25 pt-12 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl sm:text-2xl font-black text-[#1c7605]">
                Más en línea {producto.categoriaNombre}
              </h3>
              <Link
                to="/contacto"
                className="text-xs sm:text-sm font-extrabold text-[#4ea505] hover:text-[#1c7605]"
              >
                ¿Necesitas una formulación especial? →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {hermanos.map((item) => {
                const esActual = item.slug === slug
                return (
                  <Link
                    key={item.slug}
                    to={`/productos/${item.slug}`}
                    className={`group relative h-44 rounded-3xl overflow-hidden border-2 transition-all duration-300 flex items-end p-5 ${
                      esActual
                        ? 'border-[#1c7605] ring-2 ring-[#85d208] shadow-lg'
                        : 'border-[#4ea505]/25 hover:border-[#4ea505] hover:-translate-y-1 shadow-sm'
                    }`}
                  >
                    {item.menuImagen && (
                      <img
                        src={item.menuImagen}
                        alt={item.nombre}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0d3502]/85 via-[#0d3502]/30 to-transparent" />
                    <div className="relative z-10 w-full flex items-center justify-between">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#85d208]">
                          {esActual ? 'Viendo ahora' : item.categoriaNombre}
                        </span>
                        <div className="text-lg font-black text-white">
                          {item.nombre}
                        </div>
                      </div>
                      <span className="w-8 h-8 rounded-full bg-white/90 text-[#1c7605] font-black flex items-center justify-center group-hover:bg-[#85d208] transition-colors">
                        →
                      </span>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}

export default ProductoShowcase
