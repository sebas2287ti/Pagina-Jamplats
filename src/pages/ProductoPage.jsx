import { useParams } from 'react-router-dom'
import ProductoShowcase from '../components/ProductoShowcase.jsx'

function ProductoPage({ slugFijo }) {
  const { slug } = useParams()
  return <ProductoShowcase slug={slugFijo || slug} />
}

export default ProductoPage
