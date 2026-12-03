import { useContent } from '../context/ContentContext.jsx'
import { useSeo } from '../utils/useSeo.js'

function SobreNosotros() {
  const { content } = useContent()
  const data = content.sobreNosotros || {}
  const pilaresOperativos = data.pilaresOperativos || []
  const impactosAmbientales = data.impactosAmbientales || []

  useSeo({
    title: 'Sobre Nosotros | Peletizados y Envases Jamplast S.A.S.',
    description:
      'Conoce nuestra misión, visión 2035, capacidad operativa de +200 Ton/mes y estrategia Cero Desperdicio en economía circular de plásticos PP y PEAD.',
  })

  return (
    <div className="w-full bg-white text-[#1c7605] pb-20">
      <section className="max-w-5xl mx-auto px-6 sm:px-12 pt-10 pb-12">
        <div className="overflow-hidden rounded-3xl shadow-xl border-2 border-[#4ea505]/35 bg-[#0d2804]">
          <div className="relative aspect-video w-full">
            <video
              key={data.videoUrl}
              src={data.videoUrl}
              poster={data.videoPoster || '/media/hero-planta.jpg'}
              className="w-full h-full object-cover"
              autoPlay
              muted
              loop
              playsInline
              controls
            />
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6 sm:px-12 space-y-14">
        <div className="text-center space-y-4">
          <span className="inline-block px-4 py-1.5 rounded-full text-xs sm:text-sm font-extrabold uppercase tracking-wider bg-[#85d208]/25 text-[#1c7605]">
            {data.badge}
          </span>

          <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-[#1c7605]">
            {data.titulo}
          </h1>

          <p className="text-lg sm:text-xl font-bold text-[#4ea505] max-w-3xl mx-auto">
            {data.subtitulo}{' '}
            <span className="block text-base sm:text-lg font-extrabold uppercase tracking-wide text-[#1c7605] mt-2">
              {data.lema}
            </span>
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="p-7 rounded-2xl bg-white border-2 border-[#85d208]/40 shadow-sm hover:shadow-md hover:border-[#4ea505] transition-all duration-300">
            <h2 className="text-xl font-extrabold text-[#1c7605] mb-3 flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#85d208] inline-block" />
              {data.bloque1Titulo}
            </h2>
            <p className="text-base leading-relaxed text-[#1c7605]/90">
              {data.bloque1Texto}
            </p>
          </div>

          <div className="p-7 rounded-2xl bg-white border-2 border-[#85d208]/40 shadow-sm hover:shadow-md hover:border-[#4ea505] transition-all duration-300">
            <h2 className="text-xl font-extrabold text-[#1c7605] mb-3 flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#4ea505] inline-block" />
              {data.bloque2Titulo}
            </h2>
            <p className="text-base leading-relaxed text-[#1c7605]/90">
              {data.bloque2Texto}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="group relative p-8 rounded-3xl bg-white border-2 border-[#1c7605]/25 hover:border-[#1c7605] shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#85d208]/25 text-[#1c7605] text-xs font-extrabold uppercase tracking-wider">
                {data.misionBadge}
              </div>

              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-wide text-[#1c7605] border-b-2 border-[#85d208] pb-3">
                Misión
              </h2>

              <p className="text-sm sm:text-base leading-relaxed text-[#1c7605]/90 pt-1">
                {data.misionTexto}
              </p>
            </div>
          </div>

          <div className="group relative p-8 rounded-3xl bg-white border-2 border-[#4ea505]/35 hover:border-[#4ea505] shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#4ea505]/20 text-[#1c7605] text-xs font-extrabold uppercase tracking-wider">
                {data.visionBadge}
              </div>

              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-wide text-[#1c7605] border-b-2 border-[#4ea505] pb-3">
                Visión
              </h2>

              <p className="text-sm sm:text-base leading-relaxed text-[#1c7605]/90 pt-1">
                {data.visionTexto}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl bg-white border-2 border-[#1c7605]/20 p-8 sm:p-10 shadow-md">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 text-center lg:text-left space-y-2 border-b lg:border-b-0 lg:border-r border-[#4ea505]/30 pb-6 lg:pb-0 lg:pr-8">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#4ea505]">
                {data.capacidadEtiqueta}
              </span>
              <div className="text-5xl sm:text-6xl font-black text-[#1c7605] tracking-tight">
                {data.capacidadNumero}{' '}
                <span className="text-2xl sm:text-3xl text-[#4ea505]">
                  {data.capacidadUnidad}
                </span>
              </div>
              <div className="w-20 h-1.5 bg-[#85d208] rounded-full mx-auto lg:mx-0 my-3" />
              <p className="text-sm sm:text-base text-[#1c7605]/85 leading-relaxed pt-1">
                {data.capacidadTexto}
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {pilaresOperativos.map((pilar, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-4 rounded-xl bg-[#85d208]/15 border border-[#85d208]/40 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#85d208]/25"
                >
                  <span className="w-6 h-6 rounded-full bg-[#1c7605] text-white text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="text-sm font-bold text-[#1c7605] leading-snug">
                    {pilar}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="p-8 rounded-3xl bg-white border-2 border-[#4ea505]/30 space-y-4">
            <h2 className="text-2xl font-black uppercase text-[#1c7605]">
              Estrategia de Cero Desperdicio
            </h2>
            <p className="text-sm sm:text-base text-[#1c7605]/85 leading-relaxed">
              {data.ceroDesperdicioTexto}
            </p>
            <div className="space-y-3 pt-2">
              <div className="p-4 rounded-xl bg-[#85d208]/15 border-l-4 border-[#1c7605]">
                <h3 className="font-extrabold text-[#1c7605] text-sm uppercase">
                  Retorno al Flujo
                </h3>
                <p className="text-xs sm:text-sm text-[#1c7605]/85 mt-1">
                  Cero pérdida de polímero apto: el material se somete nuevamente
                  a molienda y se reincorpora al proceso térmico.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#85d208]/15 border-l-4 border-[#4ea505]">
                <h3 className="font-extrabold text-[#1c7605] text-sm uppercase">
                  Segunda Vida
                </h3>
                <p className="text-xs sm:text-sm text-[#1c7605]/85 mt-1">
                  Valorización del 100% del residuo hacia líneas de menor
                  requerimiento técnico, logrando el cierre total del ciclo.
                </p>
              </div>
            </div>
          </div>

          <div className="p-8 rounded-3xl bg-white border-2 border-[#4ea505]/30 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <h2 className="text-2xl font-black uppercase text-[#1c7605]">
                Impacto Ambiental y Valor de Marca
              </h2>
              <p className="text-sm sm:text-base text-[#1c7605]/85 leading-relaxed">
                Al elegirnos como aliados estratégicos, su organización no solo
                adquiere resinas de alta calidad, sino que integra a su cadena
                de valor un modelo de Responsabilidad Ambiental cuantificable:
              </p>
            </div>

            <ul className="space-y-3 pt-2">
              {impactosAmbientales.map((impacto, idx) => (
                <li
                  key={idx}
                  className="flex items-center gap-3 p-3 rounded-xl bg-[#85d208]/15 text-sm font-bold text-[#1c7605]"
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-[#4ea505] flex-shrink-0" />
                  <span>{impacto}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  )
}

export default SobreNosotros
