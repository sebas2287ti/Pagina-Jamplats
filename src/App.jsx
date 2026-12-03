import { Routes, Route, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import Home from './pages/Home.jsx'
import SobreNosotros from './pages/SobreNosotros.jsx'
import Contacto from './pages/Contacto.jsx'
import ProductoPage from './pages/ProductoPage.jsx'
import AdminPanel from './pages/AdminPanel.jsx'

function App() {
  const location = useLocation()
  const isAdminRoute = location.pathname.startsWith('/admin-jamplast')

  return (
    <div className="min-h-screen flex flex-col">
      {!isAdminRoute && <Navbar />}

      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/sobre-nosotros" element={<SobreNosotros />} />
          <Route path="/contacto" element={<Contacto />} />

          <Route path="/productos/:slug" element={<ProductoPage />} />

          <Route path="/admin-jamplast" element={<AdminPanel />} />
        </Routes>
      </main>

      {!isAdminRoute && <Footer />}
    </div>
  )
}

export default App
