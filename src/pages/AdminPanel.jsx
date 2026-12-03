import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useContent } from '../context/ContentContext.jsx'
import { DEFAULT_CONTENT } from '../data/defaultContent.js'
import AdminMediaField from '../components/AdminMediaField.jsx'
import AdminAiStudio from '../components/AdminAiStudio.jsx'
import { useSeo } from '../utils/useSeo.js'

function cloneDeep(obj) {
  return JSON.parse(JSON.stringify(obj))
}

function AdminPanel() {
  useSeo({
    title: 'Portal Propietarios | Jamplast S.A.S.',
    description: 'Acceso restringido para propietarios.',
    noindex: true,
  })
  const { content, refreshContent, setContentLocal } = useContent()

  const [checkingAuth, setCheckingAuth] = useState(true)
  const [auth, setAuth] = useState({
    authenticated: false,
    securityPaused: false,
    username: '',
    csrfToken: '',
    mustRotateRecommended: false,
    activeSessions: [],
    auditLogs: [],
  })

  const [loginForm, setLoginForm] = useState({
    username: '',
    password: '',
    masterPin: '',
  })
  const [showPass, setShowPass] = useState(false)
  const [loginError, setLoginError] = useState('')
  const [loggingIn, setLoggingIn] = useState(false)

  const [draft, setDraft] = useState(() => cloneDeep(content))
  const [dirty, setDirty] = useState(false)
  const [activeTab, setActiveTab] = useState('productos')
  const [selectedSlug, setSelectedSlug] = useState('pp-colores')
  const [saving, setSaving] = useState(false)
  const [statusBanner, setStatusBanner] = useState({ type: '', text: '' })

  const [mediaLibrary, setMediaLibrary] = useState([])
  const [inquiries, setInquiries] = useState([])

  const [credForm, setCredForm] = useState({
    currentPassword: '',
    currentMasterPin: '',
    newUsername: '',
    newPassword: '',
    newMasterPin: '',
  })
  const [credStatus, setCredStatus] = useState({ type: '', text: '' })

  const showToast = (type, text) => {
    setStatusBanner({ type, text })
    setTimeout(() => setStatusBanner({ type: '', text: '' }), 4500)
  }

  const loadSession = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/session', { cache: 'no-store' })
      if (!res.ok) {
        setAuth((prev) => ({ ...prev, authenticated: false }))
        return
      }
      const data = await res.json()
      if (data.authenticated) {
        setAuth({
          authenticated: true,
          securityPaused: Boolean(data.securityPaused),
          username: data.username || '',
          csrfToken: data.csrfToken || '',
          mustRotateRecommended: Boolean(data.mustRotateRecommended),
          activeSessions: data.activeSessions || [],
          auditLogs: data.auditLogs || [],
        })
      } else {
        setAuth((prev) => ({ ...prev, authenticated: false, securityPaused: false }))
      }
    } catch {
      setAuth((prev) => ({ ...prev, authenticated: false }))
    } finally {
      setCheckingAuth(false)
    }
  }, [])

  const loadAdminResources = useCallback(async () => {
    try {
      const [mRes, iRes] = await Promise.all([
        fetch('/api/admin/media', { cache: 'no-store' }),
        fetch('/api/admin/inquiries', { cache: 'no-store' }),
      ])
      if (mRes.ok) {
        const md = await mRes.json()
        setMediaLibrary(md.items || [])
      }
      if (iRes.ok) {
        const id = await iRes.json()
        setInquiries(id.items || [])
      }
    } catch {
    }
  }, [])

  useEffect(() => {
    loadSession()
  }, [loadSession])

  useEffect(() => {
    if (!dirty) {
      setDraft(cloneDeep(content))
    }
  }, [content, dirty])

  useEffect(() => {
    if (auth.authenticated) {
      loadAdminResources()
    }
  }, [auth.authenticated, loadAdminResources])

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoginError('')
    setLoggingIn(true)
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm),
      })
      const data = await res.json()
      if (!res.ok) {
        setLoginError(data.error || 'Acceso denegado.')
        return
      }
      setLoginForm({ username: '', password: '', masterPin: '' })
      await loadSession()
      await refreshContent()
    } catch {
      setLoginError('No se pudo conectar con el servidor de autenticación.')
    } finally {
      setLoggingIn(false)
    }
  }

  const handleResumeSecurity = async () => {
    try {
      await fetch('/api/admin/security/resume', {
        method: 'POST',
        headers: { 'X-CSRF-Token': auth.csrfToken },
      })
    } finally {
      setAuth({
        authenticated: false,
        securityPaused: false,
        username: '',
        csrfToken: '',
        mustRotateRecommended: false,
        activeSessions: [],
        auditLogs: [],
      })
    }
  }

  const handleLogout = async (allDevices = false) => {
    try {
      await fetch(allDevices ? '/api/admin/logout-all' : '/api/admin/logout', {
        method: 'POST',
        headers: { 'X-CSRF-Token': auth.csrfToken },
      })
    } finally {
      setAuth({
        authenticated: false,
        username: '',
        csrfToken: '',
        mustRotateRecommended: false,
        activeSessions: [],
        auditLogs: [],
      })
    }
  }

  const updateDraft = (updater) => {
    setDraft((prev) => {
      const next = cloneDeep(prev)
      updater(next)
      return next
    })
    setDirty(true)
  }

  const publishReelAutomatically = async ({ videoUrl, titulo, descripcion, destino }) => {
    const next = cloneDeep(draft)
    if (destino === 'carrusel' || destino === 'ambos') {
      const slides = next.home?.carousel || []
      const videoIdx = slides.findIndex((s) => s.tipo === 'video')
      const slideData = {
        id: videoIdx >= 0 ? slides[videoIdx].id : `reel-${Date.now()}`,
        tipo: 'video',
        url: videoUrl,
        poster: slides[videoIdx]?.poster || '/media/servicio-maquila.jpg',
        badge: 'Reel IA Jamplast',
        titulo: titulo || 'Innovación en Economía Circular',
        subtitulo:
          descripcion ||
          'Conoce nuestros pellets recuperados de 3–4 mm y tecnología de peletizado industrial.',
        ctaTexto: 'Cotizar Lote',
        ctaRuta: '/contacto',
      }
      if (videoIdx >= 0) {
        slides[videoIdx] = slideData
      } else {
        slides.unshift(slideData)
      }
      next.home.carousel = slides
    }
    if (destino === 'sobre-nosotros' || destino === 'ambos') {
      next.sobreNosotros.videoUrl = videoUrl
    }

    const res = await fetch('/api/admin/content', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': auth.csrfToken,
      },
      body: JSON.stringify({
        content: next,
        summary: `Reel IA publicado automáticamente en ${destino}`,
      }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      throw new Error(data.error || 'No se pudo subir automáticamente el Reel.')
    }
    setDraft(next)
    setContentLocal(next)
    setDirty(false)
    loadSession()
    return true
  }

  const saveContent = async (summary = 'Actualización desde Panel de Administradores') => {
    setSaving(true)
    try {
      const res = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': auth.csrfToken,
        },
        body: JSON.stringify({ content: draft, summary }),
      })
      const data = await res.json()
      if (!res.ok) {
        showToast('error', data.error || 'No se pudieron guardar los cambios.')
        return
      }
      setContentLocal(draft)
      setDirty(false)
      showToast('ok', '✓ Cambios guardados y publicados en vivo en toda la página.')
      loadSession()
    } catch {
      showToast('error', 'Error de red al guardar los cambios.')
    } finally {
      setSaving(false)
    }
  }

  const resetDefaults = async () => {
    const ok = window.confirm(
      '¿Seguro que deseas restaurar todos los textos e imágenes al estado oficial predeterminado? Esta acción sobrescribirá tus cambios.'
    )
    if (!ok) return
    try {
      const res = await fetch('/api/admin/content/reset', {
        method: 'POST',
        headers: { 'X-CSRF-Token': auth.csrfToken },
      })
      if (res.ok) {
        setDraft(cloneDeep(DEFAULT_CONTENT))
        setContentLocal(DEFAULT_CONTENT)
        setDirty(false)
        showToast('ok', 'Contenido restaurado a los valores oficiales predeterminados.')
        loadSession()
      }
    } catch {
      showToast('error', 'No se pudo restaurar el contenido.')
    }
  }

  const handleUpdateCredentials = async (e) => {
    e.preventDefault()
    setCredStatus({ type: '', text: '' })
    try {
      const res = await fetch('/api/admin/credentials', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': auth.csrfToken,
        },
        body: JSON.stringify(credForm),
      })
      const data = await res.json()
      if (!res.ok) {
        setCredStatus({ type: 'error', text: data.error || 'No se pudo actualizar.' })
        return
      }
      setCredForm({
        currentPassword: '',
        currentMasterPin: '',
        newUsername: '',
        newPassword: '',
        newMasterPin: '',
      })
      setCredStatus({
        type: 'ok',
        text: '✓ Credenciales de propietario actualizadas y cifradas con scrypt.',
      })
      loadSession()
    } catch {
      setCredStatus({ type: 'error', text: 'Error de conexión.' })
    }
  }

  const deleteInquiry = async (id) => {
    const res = await fetch(`/api/admin/inquiries/${id}`, {
      method: 'DELETE',
      headers: { 'X-CSRF-Token': auth.csrfToken },
    })
    if (res.ok) {
      setInquiries((prev) => prev.filter((i) => i.id !== id))
    }
  }

  if (checkingAuth) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-white text-[#1c7605]">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 rounded-full border-4 border-[#85d208] border-t-[#1c7605] animate-spin mx-auto" />
          <p className="text-sm font-bold">Verificando bóveda de seguridad...</p>
        </div>
      </div>
    )
  }

  if (!auth.authenticated) {
    return (
      <div className="min-h-[82vh] bg-gradient-to-br from-[#0e3603] via-[#1c7605] to-[#134e03] flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-md bg-white rounded-[32px] p-8 sm:p-10 shadow-2xl border-2 border-[#85d208]/60 space-y-6">
          <div className="text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-[#1c7605] text-[#85d208] mx-auto flex items-center justify-center shadow-lg">
              <svg
                className="w-7 h-7"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
            </div>
            <span className="inline-block px-3 py-1 rounded-full bg-[#85d208]/25 text-[#1c7605] text-[11px] font-extrabold uppercase tracking-widest">
              Acceso Restringido • Solo Propietarios
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-[#1c7605]">
              Panel de Control Jamplast
            </h1>
            <p className="text-xs sm:text-sm text-[#1c7605]/75">
              Verificación en dos factores obligatoria (Contraseña + Clave Maestra PIN). Todos los accesos quedan registrados.
            </p>
          </div>

          {loginError && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-300 text-red-700 text-xs font-bold">
              ⚠ {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#4ea505] mb-1">
                Usuario Propietario
              </label>
              <input
                type="text"
                autoComplete="username"
                required
                value={loginForm.username}
                onChange={(e) =>
                  setLoginForm({ ...loginForm, username: e.target.value })
                }
                placeholder="admin.jamplast"
                className="w-full px-4 py-3 rounded-xl border-2 border-[#4ea505]/25 focus:border-[#1c7605] focus:outline-none text-sm font-semibold text-[#1c7605]"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#4ea505] mb-1">
                Contraseña Maestra
              </label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={loginForm.password}
                  onChange={(e) =>
                    setLoginForm({ ...loginForm, password: e.target.value })
                  }
                  placeholder="••••••••••••"
                  className="w-full px-4 py-3 rounded-xl border-2 border-[#4ea505]/25 focus:border-[#1c7605] focus:outline-none text-sm font-semibold text-[#1c7605] pr-16"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#4ea505] hover:text-[#1c7605] cursor-pointer"
                >
                  {showPass ? 'Ocultar' : 'Ver'}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#4ea505] mb-1">
                Clave Maestra PIN (2º Factor)
              </label>
              <input
                type="password"
                inputMode="numeric"
                required
                value={loginForm.masterPin}
                onChange={(e) =>
                  setLoginForm({ ...loginForm, masterPin: e.target.value })
                }
                placeholder="6 dígitos de propietario"
                className="w-full px-4 py-3 rounded-xl border-2 border-[#4ea505]/25 focus:border-[#1c7605] focus:outline-none text-sm font-semibold tracking-widest text-[#1c7605]"
              />
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3.5 rounded-full bg-[#1c7605] hover:bg-[#4ea505] disabled:opacity-60 text-white font-extrabold text-sm shadow-lg transition-all cursor-pointer"
            >
              {loggingIn ? 'Verificando firma criptográfica...' : 'Desbloquear Panel Seguro →'}
            </button>
          </form>

          <div className="pt-3 border-t border-[#4ea505]/20 flex flex-wrap items-center justify-center gap-2 text-[10px] font-bold text-[#4ea505]">
            <span className="px-2.5 py-1 rounded-full bg-[#85d208]/15">scrypt + Salt</span>
            <span className="px-2.5 py-1 rounded-full bg-[#85d208]/15">Cookie HttpOnly</span>
            <span className="px-2.5 py-1 rounded-full bg-[#85d208]/15">Anti-CSRF</span>
            <span className="px-2.5 py-1 rounded-full bg-[#85d208]/15">Bloqueo 5 intentos</span>
          </div>
        </div>
      </div>
    )
  }

  const productosList = Object.values(draft.productos || {})
  const productoEdit = draft.productos?.[selectedSlug] || productosList[0]

  return (
    <div className="min-h-screen bg-[#f6faf3] text-[#1c7605] pb-24">
      <div className="sticky top-0 z-40 bg-[#134e03] text-white border-b-2 border-[#85d208] shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full bg-[#85d208] text-[#1c7605] text-xs font-black uppercase tracking-wider">
              Admin Propietario
            </span>
            <div>
              <h1 className="text-base sm:text-lg font-black leading-tight">
                Panel de Control Jamplast SAS
              </h1>
              <span className="text-[11px] text-white/75">
                Sesión verificada: <strong>{auth.username}</strong>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {dirty && (
              <span className="px-3 py-1 rounded-full bg-amber-400 text-neutral-950 text-xs font-black">
                Cambios sin guardar
              </span>
            )}
            <button
              type="button"
              disabled={saving}
              onClick={() => saveContent()}
              className="px-5 py-2 rounded-full bg-[#85d208] hover:bg-white text-[#1c7605] text-xs sm:text-sm font-black shadow-md transition-colors cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Guardando...' : '💾 Guardar y Publicar'}
            </button>
            <Link
              to="/"
              className="px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition-colors"
            >
              Ver Web ↗
            </Link>
            <button
              type="button"
              onClick={() => handleLogout(false)}
              className="px-4 py-2 rounded-full bg-red-600/90 hover:bg-red-500 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              Salir
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pt-8 space-y-6">
        {auth.securityPaused && (
          <div className="p-4 rounded-2xl bg-orange-50 border-2 border-orange-400 text-orange-950 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs sm:text-sm font-bold">
              ⚠️ Seguridad temporalmente pausada (solo en localhost) para que puedas revisar el portal sin escribir clave. Recuerda reactivarla al terminar.
            </p>
            <button
              type="button"
              onClick={handleResumeSecurity}
              className="px-4 py-2 rounded-full bg-[#1c7605] hover:bg-[#4ea505] text-white text-xs font-extrabold cursor-pointer shadow-sm"
            >
              🔒 Reactivar Seguridad Ahora
            </button>
          </div>
        )}

        {auth.mustRotateRecommended && (
          <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 text-amber-900 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs sm:text-sm font-bold">
              🔐 Seguridad recomendada: Estás usando las credenciales iniciales de instalación. Te recomendamos cambiar tu contraseña y Clave Maestra PIN en la pestaña <strong>Seguridad</strong>.
            </p>
            <button
              type="button"
              onClick={() => setActiveTab('seguridad')}
              className="px-4 py-1.5 rounded-full bg-amber-500 hover:bg-amber-600 text-white text-xs font-extrabold cursor-pointer"
            >
              Ir a Seguridad →
            </button>
          </div>
        )}

        {statusBanner.text && (
          <div
            className={`fixed bottom-5 right-5 z-50 max-w-md p-4 rounded-2xl text-sm font-bold border-2 shadow-2xl ${
              statusBanner.type === 'ok'
                ? 'bg-[#f4fbe8] border-[#4ea505] text-[#1c7605]'
                : 'bg-red-50 border-red-400 text-red-700'
            }`}
          >
            {statusBanner.text}
          </div>
        )}

        <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-[#4ea505]/25 shadow-sm">
          {[
            { id: 'productos', label: '📦 Productos (8)' },
            { id: 'ia', label: '🎬 Influencer IA & Google Flow' },
            { id: 'inicio', label: '🏠 Inicio (Carrusel y Columnas)' },
            { id: 'empresa', label: '🏭 Sobre Nosotros y Contacto' },
            { id: 'media', label: `🖼️ Galería y Videos (${mediaLibrary.length})` },
            { id: 'cotizaciones', label: `📩 Cotizaciones (${inquiries.length})` },
            { id: 'seguridad', label: '🛡️ Seguridad y Auditoría' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#1c7605] text-white shadow-sm'
                  : 'text-[#1c7605] hover:bg-[#85d208]/20'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'ia' && (
          <AdminAiStudio
            csrfToken={auth.csrfToken}
            mediaLibrary={mediaLibrary}
            onToast={showToast}
            onMediaUpdated={loadAdminResources}
            onPublishReel={publishReelAutomatically}
          />
        )}

        {activeTab === 'productos' && productoEdit && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-3 bg-white rounded-3xl p-4 border border-[#4ea505]/25 shadow-sm space-y-2">
              <span className="block px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#4ea505]">
                Selecciona un producto
              </span>
              {productosList.map((p) => (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => setSelectedSlug(p.slug)}
                  className={`w-full flex items-center gap-3 p-2.5 rounded-2xl text-left transition-all cursor-pointer ${
                    selectedSlug === p.slug
                      ? 'bg-[#1c7605] text-white shadow-md'
                      : 'hover:bg-[#85d208]/20 text-[#1c7605]'
                  }`}
                >
                  <img
                    src={p.menuImagen}
                    alt={p.nombre}
                    className="w-10 h-10 rounded-xl object-cover flex-shrink-0 bg-white/20"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-black truncate">{p.nombre}</div>
                    <div
                      className={`text-[10px] font-bold ${
                        selectedSlug === p.slug ? 'text-[#85d208]' : 'text-[#4ea505]'
                      }`}
                    >
                      {p.categoriaNombre}
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <div className="lg:col-span-9 space-y-6">
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#4ea505]/25 shadow-sm space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#4ea505]/20 pb-4">
                  <div>
                    <span className="text-xs font-extrabold uppercase text-[#4ea505]">
                      Editando • {productoEdit.categoriaNombre}
                    </span>
                    <h2 className="text-2xl font-black text-[#1c7605]">
                      {productoEdit.nombre}
                    </h2>
                  </div>
                  <Link
                    to={`/productos/${productoEdit.slug}`}
                    className="px-4 py-1.5 rounded-full bg-[#85d208]/25 text-[#1c7605] text-xs font-extrabold hover:bg-[#85d208]/50"
                  >
                    Ver página del producto ↗
                  </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-extrabold uppercase text-[#4ea505] mb-1">
                      Nombre corto (Menú y Sub-barra)
                    </label>
                    <input
                      type="text"
                      value={productoEdit.nombre}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.productos[selectedSlug].nombre = e.target.value
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#4ea505]/30 text-sm font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold uppercase text-[#4ea505] mb-1">
                      Etiqueta superior Hero
                    </label>
                    <input
                      type="text"
                      value={productoEdit.hero?.etiqueta || ''}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.productos[selectedSlug].hero.etiqueta = e.target.value
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#4ea505]/30 text-sm font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-extrabold uppercase text-[#4ea505] mb-1">
                      Título Principal — Línea 1
                    </label>
                    <input
                      type="text"
                      value={productoEdit.hero?.tituloLinea1 || ''}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.productos[selectedSlug].hero.tituloLinea1 = e.target.value
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#4ea505]/30 text-sm font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold uppercase text-[#4ea505] mb-1">
                      Título Principal — Línea 2 (Degradado verde)
                    </label>
                    <input
                      type="text"
                      value={productoEdit.hero?.tituloLinea2 || ''}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.productos[selectedSlug].hero.tituloLinea2 = e.target.value
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#4ea505]/30 text-sm font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase text-[#4ea505] mb-1">
                    Descripción Hero
                  </label>
                  <textarea
                    rows="2"
                    value={productoEdit.hero?.descripcion || ''}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.productos[selectedSlug].hero.descripcion = e.target.value
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#4ea505]/30 text-sm"
                  />
                </div>

                <AdminMediaField
                  label="Imagen de Tarjeta en el Mega Menú (Productos)"
                  value={productoEdit.menuImagen}
                  onChange={(url) =>
                    updateDraft((d) => {
                      d.productos[selectedSlug].menuImagen = url
                    })
                  }
                  csrfToken={auth.csrfToken}
                  mediaLibrary={mediaLibrary}
                  onMediaUploaded={loadAdminResources}
                />
              </div>

              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#4ea505]/25 shadow-sm space-y-5">
                <h3 className="text-lg font-black text-[#1c7605]">
                  Galería del Estudio Visual (Vistas 1, 2 y 3)
                </h3>
                <div className="space-y-5">
                  {(productoEdit.estudio?.vistas || []).map((vista, idx) => (
                    <div
                      key={vista.id || idx}
                      className="p-4 rounded-2xl bg-[#f6faf3] border border-[#4ea505]/20 space-y-3"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-7 h-7 rounded-full bg-[#1c7605] text-white text-xs font-black flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <input
                          type="text"
                          value={vista.etiqueta}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.productos[selectedSlug].estudio.vistas[idx].etiqueta =
                                e.target.value
                            })
                          }
                          className="flex-1 px-3 py-1.5 rounded-xl bg-white border border-[#4ea505]/30 text-xs font-bold"
                          placeholder="Nombre de la vista"
                        />
                      </div>
                      <AdminMediaField
                        label={`Fotografía Vista #${idx + 1}`}
                        value={vista.imagen}
                        onChange={(url) =>
                          updateDraft((d) => {
                            d.productos[selectedSlug].estudio.vistas[idx].imagen = url
                          })
                        }
                        csrfToken={auth.csrfToken}
                        mediaLibrary={mediaLibrary}
                        onMediaUploaded={loadAdminResources}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#4ea505]/25 shadow-sm space-y-5">
                <h3 className="text-lg font-black text-[#1c7605]">
                  Variantes / Acabados Seleccionables ({productoEdit.estudio?.variantes?.length || 0})
                </h3>
                <div className="space-y-4">
                  {(productoEdit.estudio?.variantes || []).map((v, idx) => (
                    <div
                      key={v.id || idx}
                      className="p-4 rounded-2xl bg-[#f6faf3] border border-[#4ea505]/20 space-y-3"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={v.nombre}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.productos[selectedSlug].estudio.variantes[idx].nombre =
                                e.target.value
                            })
                          }
                          className="px-3 py-2 rounded-xl bg-white border border-[#4ea505]/30 text-xs font-bold"
                          placeholder="Nombre variante"
                        />
                        <input
                          type="text"
                          value={v.codigo}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.productos[selectedSlug].estudio.variantes[idx].codigo =
                                e.target.value
                            })
                          }
                          className="px-3 py-2 rounded-xl bg-white border border-[#4ea505]/30 text-xs font-mono font-bold"
                          placeholder="Código SERIE-..."
                        />
                      </div>
                      <textarea
                        rows="2"
                        value={v.descripcion}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.productos[selectedSlug].estudio.variantes[idx].descripcion =
                              e.target.value
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-white border border-[#4ea505]/30 text-xs"
                        placeholder="Descripción del acabado"
                      />
                      <AdminMediaField
                        label={`Imagen para ${v.nombre}`}
                        value={v.imagen}
                        onChange={(url) =>
                          updateDraft((d) => {
                            d.productos[selectedSlug].estudio.variantes[idx].imagen = url
                          })
                        }
                        csrfToken={auth.csrfToken}
                        mediaLibrary={mediaLibrary}
                        onMediaUploaded={loadAdminResources}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#4ea505]/25 shadow-sm space-y-5">
                <h3 className="text-lg font-black text-[#1c7605]">
                  Tarjetas Bento de Ingeniería
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    value={productoEdit.bento?.etiqueta || ''}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.productos[selectedSlug].bento.etiqueta = e.target.value
                      })
                    }
                    className="px-3.5 py-2 rounded-xl border border-[#4ea505]/30 text-xs font-bold"
                    placeholder="Subtítulo Bento"
                  />
                  <input
                    type="text"
                    value={productoEdit.bento?.titulo || ''}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.productos[selectedSlug].bento.titulo = e.target.value
                      })
                    }
                    className="px-3.5 py-2 rounded-xl border border-[#4ea505]/30 text-xs font-bold"
                    placeholder="Título Bento"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(productoEdit.bento?.tarjetas || []).map((t, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-[#f6faf3] border border-[#4ea505]/20 space-y-2"
                    >
                      <span className="text-[11px] font-black text-[#4ea505]">
                        Tarjeta Bento #{idx + 1}
                      </span>
                      <input
                        type="text"
                        value={t.etiqueta || ''}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.productos[selectedSlug].bento.tarjetas[idx].etiqueta =
                              e.target.value
                          })
                        }
                        className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#4ea505]/25 text-xs font-bold"
                        placeholder="Etiqueta"
                      />
                      <input
                        type="text"
                        value={t.titulo || t.metrica || ''}
                        onChange={(e) =>
                          updateDraft((d) => {
                            if ('titulo' in d.productos[selectedSlug].bento.tarjetas[idx]) {
                              d.productos[selectedSlug].bento.tarjetas[idx].titulo =
                                e.target.value
                            } else {
                              d.productos[selectedSlug].bento.tarjetas[idx].metrica =
                                e.target.value
                            }
                          })
                        }
                        className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#4ea505]/25 text-xs font-black"
                        placeholder="Título o métrica destacada"
                      />
                      <textarea
                        rows="2"
                        value={t.descripcion || ''}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.productos[selectedSlug].bento.tarjetas[idx].descripcion =
                              e.target.value
                          })
                        }
                        className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#4ea505]/25 text-xs"
                        placeholder="Descripción"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#4ea505]/25 shadow-sm space-y-5">
                <h3 className="text-lg font-black text-[#1c7605]">
                  Especificaciones Técnicas Interactivas (Medidores y Tabla)
                </h3>

                <div className="space-y-3">
                  <span className="text-xs font-extrabold uppercase text-[#4ea505]">
                    Barras e Indicadores Visuales
                  </span>
                  {(productoEdit.especificaciones?.metricasVisuales || []).map(
                    (m, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-2xl bg-[#f6faf3] border border-[#4ea505]/20 grid grid-cols-1 sm:grid-cols-12 gap-2.5"
                      >
                        <input
                          type="text"
                          value={m.nombre}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.productos[selectedSlug].especificaciones.metricasVisuales[
                                idx
                              ].nombre = e.target.value
                            })
                          }
                          className="sm:col-span-4 px-3 py-1.5 rounded-lg bg-white border border-[#4ea505]/25 text-xs font-bold"
                        />
                        <input
                          type="text"
                          value={m.rangoTexto}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.productos[selectedSlug].especificaciones.metricasVisuales[
                                idx
                              ].rangoTexto = e.target.value
                            })
                          }
                          className="sm:col-span-3 px-3 py-1.5 rounded-lg bg-white border border-[#4ea505]/25 text-xs font-black"
                        />
                        <input
                          type="number"
                          min="10"
                          max="100"
                          value={m.porcentaje}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.productos[selectedSlug].especificaciones.metricasVisuales[
                                idx
                              ].porcentaje = Number(e.target.value)
                            })
                          }
                          className="sm:col-span-2 px-3 py-1.5 rounded-lg bg-white border border-[#4ea505]/25 text-xs font-bold"
                          title="Porcentaje barra (10-100)"
                        />
                        <input
                          type="text"
                          value={m.nota}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.productos[selectedSlug].especificaciones.metricasVisuales[
                                idx
                              ].nota = e.target.value
                            })
                          }
                          className="sm:col-span-3 px-3 py-1.5 rounded-lg bg-white border border-[#4ea505]/25 text-xs"
                        />
                      </div>
                    )
                  )}
                </div>

                <div className="space-y-4 pt-2">
                  <span className="text-xs font-extrabold uppercase text-[#4ea505]">
                    Parámetros Desplegables de Ingeniería
                  </span>
                  {(productoEdit.especificaciones?.categorias || []).map(
                    (cat, cIdx) => (
                      <div
                        key={cat.id || cIdx}
                        className="p-4 rounded-2xl bg-[#f6faf3] border border-[#4ea505]/20 space-y-3"
                      >
                        <div className="font-black text-sm text-[#1c7605]">
                          {cat.nombre}
                        </div>
                        {cat.filas.map((fila, fIdx) => (
                          <div
                            key={fIdx}
                            className="grid grid-cols-1 md:grid-cols-3 gap-2 bg-white p-3 rounded-xl border border-[#4ea505]/15"
                          >
                            <input
                              type="text"
                              value={fila.parametro}
                              onChange={(e) =>
                                updateDraft((d) => {
                                  d.productos[selectedSlug].especificaciones.categorias[
                                    cIdx
                                  ].filas[fIdx].parametro = e.target.value
                                })
                              }
                              className="px-2.5 py-1.5 rounded-lg border border-[#4ea505]/25 text-xs font-bold"
                              placeholder="Parámetro"
                            />
                            <input
                              type="text"
                              value={fila.valor}
                              onChange={(e) =>
                                updateDraft((d) => {
                                  d.productos[selectedSlug].especificaciones.categorias[
                                    cIdx
                                  ].filas[fIdx].valor = e.target.value
                                })
                              }
                              className="px-2.5 py-1.5 rounded-lg border border-[#4ea505]/25 text-xs font-semibold"
                              placeholder="Valor"
                            />
                            <input
                              type="text"
                              value={fila.detalle || ''}
                              onChange={(e) =>
                                updateDraft((d) => {
                                  d.productos[selectedSlug].especificaciones.categorias[
                                    cIdx
                                  ].filas[fIdx].detalle = e.target.value
                                })
                              }
                              className="px-2.5 py-1.5 rounded-lg border border-[#4ea505]/25 text-xs"
                              placeholder="Detalle desplegable"
                            />
                          </div>
                        ))}
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'inicio' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#4ea505]/25 shadow-sm space-y-5">
              <h2 className="text-xl font-black text-[#1c7605]">
                Carrusel Principal de Inicio (Imágenes y Videos)
              </h2>
              <div className="space-y-5">
                {(draft.home?.carousel || []).map((slide, idx) => (
                  <div
                    key={slide.id || idx}
                    className="p-5 rounded-2xl bg-[#f6faf3] border border-[#4ea505]/20 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="px-3 py-1 rounded-full bg-[#1c7605] text-white text-xs font-black">
                        Diapositiva #{idx + 1}
                      </span>
                      <select
                        value={slide.tipo}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.home.carousel[idx].tipo = e.target.value
                          })
                        }
                        className="px-3 py-1.5 rounded-xl bg-white border border-[#4ea505]/30 text-xs font-bold"
                      >
                        <option value="imagen">Tipo: Imagen</option>
                        <option value="video">Tipo: Video MP4 / WebM</option>
                      </select>
                    </div>

                    <AdminMediaField
                      label={
                        slide.tipo === 'video'
                          ? 'Archivo o URL de Video'
                          : 'Imagen de Fondo del Carrusel'
                      }
                      value={slide.url}
                      isVideo={slide.tipo === 'video'}
                      accept={
                        slide.tipo === 'video'
                          ? 'video/mp4,video/webm'
                          : 'image/png,image/jpeg,image/webp'
                      }
                      onChange={(url) =>
                        updateDraft((d) => {
                          d.home.carousel[idx].url = url
                        })
                      }
                      csrfToken={auth.csrfToken}
                      mediaLibrary={mediaLibrary}
                      onMediaUploaded={loadAdminResources}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={slide.badge || ''}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.home.carousel[idx].badge = e.target.value
                          })
                        }
                        placeholder="Etiqueta superior"
                        className="px-3.5 py-2 rounded-xl bg-white border border-[#4ea505]/30 text-xs font-bold"
                      />
                      <input
                        type="text"
                        value={slide.titulo || ''}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.home.carousel[idx].titulo = e.target.value
                          })
                        }
                        placeholder="Título grande"
                        className="px-3.5 py-2 rounded-xl bg-white border border-[#4ea505]/30 text-xs font-bold"
                      />
                    </div>

                    <textarea
                      rows="2"
                      value={slide.subtitulo || ''}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.home.carousel[idx].subtitulo = e.target.value
                        })
                      }
                      placeholder="Subtítulo descriptivo"
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#4ea505]/30 text-xs"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={slide.ctaTexto || ''}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.home.carousel[idx].ctaTexto = e.target.value
                          })
                        }
                        placeholder="Texto del botón"
                        className="px-3.5 py-2 rounded-xl bg-white border border-[#4ea505]/30 text-xs font-bold"
                      />
                      <input
                        type="text"
                        value={slide.ctaRuta || ''}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.home.carousel[idx].ctaRuta = e.target.value
                          })
                        }
                        placeholder="Ruta destino (ej. /productos/pp-natural)"
                        className="px-3.5 py-2 rounded-xl bg-white border border-[#4ea505]/30 text-xs font-mono"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#4ea505]/25 shadow-sm space-y-5">
              <h2 className="text-xl font-black text-[#1c7605]">
                Sección de 3 Columnas Destacadas (Inicio)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {(draft.home?.infoColumns || []).map((col, idx) => (
                  <div
                    key={col.id || idx}
                    className="p-4 rounded-2xl bg-[#f6faf3] border border-[#4ea505]/20 space-y-3"
                  >
                    <span className="text-xs font-black text-[#4ea505]">
                      Columna #{idx + 1}
                    </span>
                    <AdminMediaField
                      label="Imagen de tarjeta"
                      value={col.imagen}
                      onChange={(url) =>
                        updateDraft((d) => {
                          d.home.infoColumns[idx].imagen = url
                        })
                      }
                      csrfToken={auth.csrfToken}
                      mediaLibrary={mediaLibrary}
                      onMediaUploaded={loadAdminResources}
                    />
                    <input
                      type="text"
                      value={col.titulo}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.home.infoColumns[idx].titulo = e.target.value
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-white border border-[#4ea505]/30 text-xs font-bold"
                      placeholder="Título"
                    />
                    <textarea
                      rows="3"
                      value={col.descripcion}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.home.infoColumns[idx].descripcion = e.target.value
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-white border border-[#4ea505]/30 text-xs"
                      placeholder="Descripción"
                    />
                    <input
                      type="text"
                      value={col.textoBoton}
                      onChange={(e) =>
                        updateDraft((d) => {
                          d.home.infoColumns[idx].textoBoton = e.target.value
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-white border border-[#4ea505]/30 text-xs font-bold"
                      placeholder="Texto botón"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'empresa' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#4ea505]/25 shadow-sm space-y-5">
              <h2 className="text-xl font-black text-[#1c7605]">
                Página Sobre Nosotros (Video y Textos Corporativos)
              </h2>

              <AdminMediaField
                label="Video Corporativo (Sobre Nosotros)"
                value={draft.sobreNosotros?.videoUrl}
                isVideo={true}
                accept="video/mp4,video/webm"
                onChange={(url) =>
                  updateDraft((d) => {
                    d.sobreNosotros.videoUrl = url
                  })
                }
                csrfToken={auth.csrfToken}
                mediaLibrary={mediaLibrary}
                onMediaUploaded={loadAdminResources}
              />

              <AdminMediaField
                label="Imagen de Portada del Video (Poster)"
                value={draft.sobreNosotros?.videoPoster}
                onChange={(url) =>
                  updateDraft((d) => {
                    d.sobreNosotros.videoPoster = url
                  })
                }
                csrfToken={auth.csrfToken}
                mediaLibrary={mediaLibrary}
                onMediaUploaded={loadAdminResources}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold uppercase text-[#4ea505] mb-1">
                    Misión
                  </label>
                  <textarea
                    rows="5"
                    value={draft.sobreNosotros?.misionTexto || ''}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.sobreNosotros.misionTexto = e.target.value
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#4ea505]/30 text-xs leading-relaxed"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase text-[#4ea505] mb-1">
                    Visión
                  </label>
                  <textarea
                    rows="5"
                    value={draft.sobreNosotros?.visionTexto || ''}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.sobreNosotros.visionTexto = e.target.value
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#4ea505]/30 text-xs leading-relaxed"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#4ea505]/25 shadow-sm space-y-4">
              <h2 className="text-xl font-black text-[#1c7605]">
                Datos de Contacto Comercial
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold uppercase text-[#4ea505] mb-1">
                    Teléfono / WhatsApp
                  </label>
                  <input
                    type="text"
                    value={draft.contacto?.telefono || ''}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.contacto.telefono = e.target.value
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#4ea505]/30 text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase text-[#4ea505] mb-1">
                    Correo Electrónico
                  </label>
                  <input
                    type="text"
                    value={draft.contacto?.correo || ''}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.contacto.correo = e.target.value
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#4ea505]/30 text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase text-[#4ea505] mb-1">
                    Dirección de Planta
                  </label>
                  <input
                    type="text"
                    value={draft.contacto?.direccion || ''}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.contacto.direccion = e.target.value
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#4ea505]/30 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase text-[#4ea505] mb-1">
                    Horario de Atención
                  </label>
                  <input
                    type="text"
                    value={draft.contacto?.horario || ''}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.contacto.horario = e.target.value
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#4ea505]/30 text-sm"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'media' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#4ea505]/25 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-black text-[#1c7605]">
                  Biblioteca Multimedia de Jamplast SAS
                </h2>
                <p className="text-xs text-[#1c7605]/75">
                  Sube fotos reales de tus pellets, planta o videos MP4 (verificación binaria segura) y úsalos en cualquier producto.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-2xl bg-[#f6faf3] border border-[#4ea505]/25">
              <AdminMediaField
                label="Subir nueva fotografía (PNG / JPG / WEBP)"
                value=""
                onChange={() => {
                  loadAdminResources()
                  showToast('ok', '✓ Imagen subida a la galería segura.')
                }}
                csrfToken={auth.csrfToken}
                mediaLibrary={[]}
                onMediaUploaded={loadAdminResources}
              />
              <AdminMediaField
                label="Subir nuevo video corporativo (MP4 / WEBM)"
                value=""
                isVideo={true}
                accept="video/mp4,video/webm"
                onChange={() => {
                  loadAdminResources()
                  showToast('ok', '✓ Video subido a la galería segura.')
                }}
                csrfToken={auth.csrfToken}
                mediaLibrary={[]}
                onMediaUploaded={loadAdminResources}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {mediaLibrary.map((m) => (
                <div
                  key={m.url}
                  className="rounded-2xl overflow-hidden border border-[#4ea505]/25 bg-white shadow-xs flex flex-col"
                >
                  <div className="h-32 bg-[#1c7605]/10 overflow-hidden">
                    {m.tipo === 'video' ? (
                      <video
                        src={m.url}
                        className="w-full h-full object-cover"
                        muted
                        controls
                      />
                    ) : (
                      <img
                        src={m.url}
                        alt={m.nombre}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="p-3 space-y-1.5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-xs font-extrabold text-[#1c7605] truncate">
                        {m.nombre}
                      </div>
                      <div className="text-[10px] font-semibold text-[#4ea505]">
                        {m.origen} • {m.sizeKb} KB
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(m.url)
                        showToast('ok', `URL copiada: ${m.url}`)
                      }}
                      className="w-full py-1.5 rounded-lg bg-[#85d208]/20 hover:bg-[#1c7605] text-[#1c7605] hover:text-white text-[11px] font-extrabold transition-colors cursor-pointer"
                    >
                      Copiar URL
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'cotizaciones' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#4ea505]/25 shadow-sm space-y-5">
            <h2 className="text-xl font-black text-[#1c7605]">
              Solicitudes Comerciales y Cotizaciones
            </h2>

            {inquiries.length === 0 ? (
              <div className="p-10 text-center rounded-2xl bg-[#f6faf3] text-sm font-semibold text-[#1c7605]/70">
                Aún no se han recibido solicitudes desde el formulario de Contacto.
              </div>
            ) : (
              <div className="space-y-4">
                {inquiries.map((inq) => (
                  <div
                    key={inq.id}
                    className="p-5 rounded-2xl bg-[#f6faf3] border border-[#4ea505]/25 flex flex-col sm:flex-row justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#1c7605] text-white text-[11px] font-extrabold">
                          {inq.producto}
                        </span>
                        {inq.volumen && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#85d208]/35 text-[#1c7605] text-[11px] font-extrabold">
                            {inq.volumen}
                          </span>
                        )}
                        <span className="text-[11px] text-[#4ea505] font-bold">
                          {new Date(inq.fecha).toLocaleString('es-CO')}
                        </span>
                      </div>
                      <h3 className="text-base font-black text-[#1c7605]">
                        {inq.nombre} {inq.empresa ? `— ${inq.empresa}` : ''}
                      </h3>
                      <p className="text-xs font-bold text-[#4ea505]">
                        {inq.correo} {inq.telefono ? `• ${inq.telefono}` : ''}
                      </p>
                      <p className="text-sm text-[#1c7605]/90 pt-1">
                        {inq.mensaje}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteInquiry(inq.id)}
                      className="self-start px-3.5 py-1.5 rounded-full bg-red-50 hover:bg-red-600 text-red-700 hover:text-white text-xs font-bold border border-red-200 transition-colors cursor-pointer"
                    >
                      Archivar
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'seguridad' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleUpdateCredentials}
              className="lg:col-span-6 bg-white rounded-3xl p-6 sm:p-8 border border-[#4ea505]/25 shadow-sm space-y-4"
            >
              <h2 className="text-xl font-black text-[#1c7605]">
                Rotación de Credenciales de Propietario
              </h2>
              <p className="text-xs text-[#1c7605]/75">
                Para cambiar tu contraseña o Clave Maestra PIN, confirma primero tus credenciales actuales.
              </p>

              {credStatus.text && (
                <div
                  className={`p-3 rounded-xl text-xs font-bold ${
                    credStatus.type === 'ok'
                      ? 'bg-[#85d208]/25 text-[#1c7605]'
                      : 'bg-red-50 text-red-700 border border-red-200'
                  }`}
                >
                  {credStatus.text}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-[#4ea505] mb-1">
                    Contraseña actual *
                  </label>
                  <input
                    type="password"
                    required
                    value={credForm.currentPassword}
                    onChange={(e) =>
                      setCredForm({ ...credForm, currentPassword: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-[#4ea505]/30 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-[#4ea505] mb-1">
                    PIN actual *
                  </label>
                  <input
                    type="password"
                    required
                    value={credForm.currentMasterPin}
                    onChange={(e) =>
                      setCredForm({ ...credForm, currentMasterPin: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-[#4ea505]/30 text-xs font-bold"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-[#4ea505]/20 space-y-3">
                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-[#4ea505] mb-1">
                    Nuevo Usuario (opcional)
                  </label>
                  <input
                    type="text"
                    value={credForm.newUsername}
                    onChange={(e) =>
                      setCredForm({ ...credForm, newUsername: e.target.value })
                    }
                    placeholder={auth.username}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#4ea505]/30 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-[#4ea505] mb-1">
                    Nueva Contraseña (mín. 10 caracteres, Mayús + Minús + Número)
                  </label>
                  <input
                    type="password"
                    value={credForm.newPassword}
                    onChange={(e) =>
                      setCredForm({ ...credForm, newPassword: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-[#4ea505]/30 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-[#4ea505] mb-1">
                    Nueva Clave Maestra PIN (6 a 10 dígitos numéricos)
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    value={credForm.newMasterPin}
                    onChange={(e) =>
                      setCredForm({ ...credForm, newMasterPin: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-[#4ea505]/30 text-xs font-bold"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#1c7605] hover:bg-[#4ea505] text-white text-xs font-extrabold cursor-pointer"
              >
                Actualizar Credenciales Seguras
              </button>
            </form>

            <div className="lg:col-span-6 space-y-6">
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#4ea505]/25 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-black text-[#1c7605]">
                    Sesiones Activas ({auth.activeSessions.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() => handleLogout(true)}
                    className="px-3.5 py-1.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold cursor-pointer"
                  >
                    Revocar Todas las Sesiones
                  </button>
                </div>

                <div className="space-y-2">
                  {auth.activeSessions.map((s) => (
                    <div
                      key={s.idPrefix}
                      className="p-3 rounded-xl bg-[#f6faf3] border border-[#4ea505]/20 text-xs"
                    >
                      <div className="font-extrabold text-[#1c7605]">
                        {s.username} • IP: {s.ip}
                      </div>
                      <div className="text-[11px] text-[#4ea505] truncate">
                        Última actividad: {new Date(s.lastActivity).toLocaleString('es-CO')}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-[#4ea505]/20 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1c7605]/80">
                    Restaurar textos e imágenes oficiales de fábrica
                  </span>
                  <button
                    type="button"
                    onClick={resetDefaults}
                    className="px-3.5 py-1.5 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-extrabold cursor-pointer"
                  >
                    Restaurar Valores
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#4ea505]/25 shadow-sm space-y-3">
                <h2 className="text-lg font-black text-[#1c7605]">
                  Registro de Auditoría de Seguridad
                </h2>
                <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                  {auth.auditLogs.map((log) => (
                    <div
                      key={log.id}
                      className="p-3 rounded-xl bg-[#f6faf3] border border-[#4ea505]/15 text-xs space-y-0.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                            log.action.includes('FAILED') || log.action.includes('DENIED')
                              ? 'bg-red-100 text-red-700'
                              : 'bg-[#85d208]/30 text-[#1c7605]'
                          }`}
                        >
                          {log.action}
                        </span>
                        <span className="text-[10px] text-[#4ea505] font-bold">
                          {new Date(log.timestamp).toLocaleString('es-CO')}
                        </span>
                      </div>
                      <div className="font-semibold text-[#1c7605]">
                        {log.detail}
                      </div>
                      <div className="text-[10px] text-[#1c7605]/65">
                        Usuario: {log.username} • IP: {log.ip}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminPanel
