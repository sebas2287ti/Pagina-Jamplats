import MediaCarousel from '../components/MediaCarousel.jsx'
import InfoColumns from '../components/InfoColumns.jsx'
import { useSeo } from '../utils/useSeo.js'

function Home() {
  useSeo({
    title: 'Jamplast S.A.S. | Peletizado de Plástico, Polipropileno (PP) y PEAD en Colombia',
    description:
      'Transformamos plástico recuperado en pellets de Polipropileno (PP) y PEAD de 3–4 mm con capacidad de +200 Ton/mes, doble filtrado y maquila industrial.',
  })

  return (
    <div className="w-full">
      <MediaCarousel intervaloMs={10000} />

      <InfoColumns />
    </div>
  )
}

export default Home
