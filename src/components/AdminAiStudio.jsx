import { useState, useEffect, useCallback, useRef } from 'react'

const GOOGLE_FLOW_URL = 'https://labs.google/fx/tools/flow'

const IDEAS_RAPIDAS = [
  'Quiero una influencer joven en nuestra planta mostrando en cámara lenta nuestros pellets PP Colores de 3–4 mm e invitando a cotizar.',
  'Haz un Reel llamativo sobre nuestro servicio de maquila de peletizado y estrategia Cero Desperdicio para empresas industriales.',
  'Muestra la pureza del PP Natural y los bultos herméticos de 25 kg destacando nuestra capacidad de +200 Ton/mes.',
]

function AdminAiStudio({
  csrfToken,
  mediaLibrary = [],
  onToast,
  onMediaUpdated,
  onPublishReel,
}) {
  const [aiConfig, setAiConfig] = useState({
    configured: false,
    keyHint: '',
    flashModel: 'gemini-2.5-flash',
    veoModel: 'gemini-omni-1.2-flash',
    googleAccountEmail: '',
    instagramConfigured: false,
    igUserId: '',
    igTokenHint: '',
    publicBaseUrl: '',
  })
  const [showConfigBox, setShowConfigBox] = useState(false)
  const [configForm, setConfigForm] = useState({
    apiKey: '',
    flashModel: 'gemini-2.5-flash',
    veoModel: 'gemini-omni-1.2-flash',
    googleAccountEmail: '',
    igUserId: '',
    igAccessToken: '',
    publicBaseUrl: '',
  })
  const [savingConfig, setSavingConfig] = useState(false)

  const [ideaUsuario, setIdeaUsuario] = useState('')
  const [incluirOtraPersona, setIncluirOtraPersona] = useState(false)
  const [estiloAnimacion, setEstiloAnimacion] = useState(false)
  const [referenceImages, setReferenceImages] = useState(['/media/pp-colores.jpg'])
  const [showGalleryPicker, setShowGalleryPicker] = useState(false)
  const [uploadingRef, setUploadingRef] = useState(false)
  const fileInputRef = useRef(null)

  const [generatingPrompt, setGeneratingPrompt] = useState(false)
  const [campaigns, setCampaigns] = useState([])
  const [activeCampaign, setActiveCampaign] = useState(null)
  const [editablePrompt, setEditablePrompt] = useState('')
  const [previewTab, setPreviewTab] = useState('prompt')
  const previewRef = useRef(null)

  const [renderingVideo, setRenderingVideo] = useState(false)
  const [videoStatusMsg, setVideoStatusMsg] = useState('')
  const [historyTab, setHistoryTab] = useState('videos')
  const pollTimerRef = useRef(null)

  const [reelModal, setReelModal] = useState(null)
  const [publishDestino, setPublishDestino] = useState('instagram')
  const [publishTitulo, setPublishTitulo] = useState('')
  const [publishCopy, setPublishCopy] = useState('')
  const [publishingReel, setPublishingReel] = useState(false)
  const [publishSuccess, setPublishSuccess] = useState('')
  const [instagramPermalink, setInstagramPermalink] = useState('')
  const [studioAlert, setStudioAlert] = useState({ type: '', text: '' })

  const notify = (type, text) => {
    setStudioAlert({ type, text })
    if (onToast) onToast(type, text)
  }

  const loadAiState = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/ai/config', { cache: 'no-store' })
      if (!res.ok) return
      const data = await res.json()
      if (data.config) {
        setAiConfig(data.config)
        setConfigForm((prev) => ({
          ...prev,
          flashModel: data.config.flashModel || 'gemini-2.5-flash',
          veoModel: data.config.veoModel || 'gemini-omni-1.2-flash',
          googleAccountEmail: data.config.googleAccountEmail || '',
          igUserId: data.config.igUserId || '',
          publicBaseUrl: data.config.publicBaseUrl || '',
        }))
        if (!data.config.configured) {
          setShowConfigBox(true)
        }
      }
      if (Array.isArray(data.campaigns)) {
        setCampaigns(data.campaigns)
      }
    } catch {
      return
    }
  }, [])

  useEffect(() => {
    loadAiState()
    return () => {
      if (pollTimerRef.current) clearTimeout(pollTimerRef.current)
    }
  }, [loadAiState])

  const handleSaveConfig = async (e) => {
    e.preventDefault()
    setSavingConfig(true)
    try {
      const res = await fetch('/api/admin/ai/config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken,
        },
        body: JSON.stringify(configForm),
      })
      const data = await res.json()
      if (!res.ok) {
        notify('error', data.error || 'No se pudo guardar la configuración.')
        return
      }
      setAiConfig(data.config)
      setConfigForm((prev) => ({ ...prev, apiKey: '', igAccessToken: '' }))
      setShowConfigBox(false)
      notify('ok', '✓ Credenciales de Google AI e Instagram cifradas y guardadas en el servidor.')
    } catch {
      notify('error', 'Error de conexión al guardar configuración IA.')
    } finally {
      setSavingConfig(false)
    }
  }

  const handleRemoveKey = async () => {
    const res = await fetch('/api/admin/ai/config', {
      method: 'DELETE',
      headers: { 'X-CSRF-Token': csrfToken },
    })
    if (res.ok) {
      const data = await res.json()
      setAiConfig(data.config)
      notify('ok', 'API Key de Google Gemini eliminada del servidor.')
    }
  }

  const handleUploadReference = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (referenceImages.length >= 4) {
      notify('error', 'Puedes usar hasta 4 imágenes de referencia simultáneas.')
      return
    }
    setUploadingRef(true)
    try {
      const dataBase64 = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result || ''))
        reader.onerror = () => reject(new Error('No se pudo leer la imagen.'))
        reader.readAsDataURL(file)
      })
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken,
        },
        body: JSON.stringify({
          filename: file.name,
          mimeType: file.type,
          dataBase64,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        notify('error', data.error || 'No se pudo subir la imagen de referencia.')
        return
      }
      setReferenceImages((prev) =>
        prev.includes(data.url) ? prev : [...prev, data.url].slice(0, 4)
      )
      if (onMediaUpdated) onMediaUpdated()
      notify('ok', '✓ Imagen agregada a tus referencias para el Reel.')
    } catch {
      notify('error', 'Error subiendo imagen de referencia.')
    } finally {
      setUploadingRef(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const toggleGalleryImage = (url) => {
    setReferenceImages((prev) => {
      if (prev.includes(url)) {
        return prev.filter((item) => item !== url)
      }
      if (prev.length >= 4) {
        notify('error', 'Máximo 4 imágenes de referencia por Reel.')
        return prev
      }
      return [...prev, url]
    })
  }

  const removeReferenceImage = (url) => {
    setReferenceImages((prev) => prev.filter((item) => item !== url))
  }

  const handleGeneratePrompt = async (modoBorrador = false) => {
    if (!ideaUsuario.trim()) {
      notify('error', 'Escribe primero en el cuadro de la izquierda qué quieres crear.')
      return
    }
    setGeneratingPrompt(true)
    setStudioAlert({ type: '', text: '' })
    try {
      const res = await fetch('/api/admin/ai/generate-prompt', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken,
        },
        body: JSON.stringify({
          ideaUsuario: ideaUsuario.trim(),
          referenceImages,
          incluirOtraPersona,
          estiloAnimacion,
          modoBorrador,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        notify('error', data.error || 'Error generando el prompt.')
        if (!aiConfig.configured) setShowConfigBox(true)
        return
      }

      setActiveCampaign(data.campaign)
      setEditablePrompt(data.campaign.promptGoogleFlow || '')
      setPreviewTab('prompt')
      setCampaigns((prev) => [
        data.campaign,
        ...prev.filter((c) => c.id !== data.campaign.id),
      ])
      notify(
        'ok',
        modoBorrador
          ? '✓ Minivisualización y prompt generados.'
          : `✓ Prompt multimodal creado con ${data.campaign.sourceModel}.`
      )

      setTimeout(() => {
        previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 120)
    } catch {
      notify('error', 'Error de red al conectar con el generador de prompts.')
    } finally {
      setGeneratingPrompt(false)
    }
  }

  const openReelPreviewMenu = (campaignObj) => {
    setReelModal(campaignObj)
    setPublishTitulo(campaignObj?.tituloCampana || 'Reel IA Jamplast')
    setPublishCopy(campaignObj?.copyRedes || '')
    setPublishDestino('instagram')
    setPublishSuccess('')
    setInstagramPermalink(campaignObj?.instagram?.permalink || '')
  }

  const pollVideoOperation = async (operationName, campaignId, baseCampaign) => {
    try {
      const res = await fetch('/api/admin/ai/video-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken,
        },
        body: JSON.stringify({ operationName, campaignId }),
      })
      const data = await res.json()
      if (!res.ok) {
        setRenderingVideo(false)
        setVideoStatusMsg('')
        notify('error', data.error || 'Error consultando el render de Google Veo.')
        return
      }

      if (data.done && data.url) {
        setRenderingVideo(false)
        setVideoStatusMsg('')
        const completedVideo = {
          status: 'completed',
          url: data.url,
          completedAt: new Date().toISOString(),
        }
        const updatedCampaign = {
          ...(baseCampaign || activeCampaign || {}),
          id: campaignId || baseCampaign?.id || activeCampaign?.id,
          video: { ...((baseCampaign || activeCampaign)?.video || {}), ...completedVideo },
        }
        setActiveCampaign((prev) =>
          prev && prev.id === campaignId ? updatedCampaign : prev
        )
        setCampaigns((prev) =>
          prev.map((c) => (c.id === campaignId ? updatedCampaign : c))
        )
        setHistoryTab('videos')
        if (onMediaUpdated) onMediaUpdated()
        notify('ok', '🎬 ¡Reel 9:16 generado! Abriendo menú de previsualización y subida...')
        openReelPreviewMenu(updatedCampaign)
        return
      }

      setVideoStatusMsg('Google Veo está renderizando el Reel vertical 9:16... consultando en 6 s.')
      pollTimerRef.current = setTimeout(() => {
        pollVideoOperation(operationName, campaignId, baseCampaign)
      }, 6000)
    } catch {
      setRenderingVideo(false)
      setVideoStatusMsg('')
      notify('error', 'Se interrumpió la consulta del estado del video.')
    }
  }

  const handleRenderWithVeo = async () => {
    if (!editablePrompt.trim()) {
      notify('error', 'Primero genera un prompt para el Reel.')
      return
    }
    setStudioAlert({ type: '', text: '' })
    setRenderingVideo(true)
    setVideoStatusMsg('Enviando prompt e imagen de referencia a Google Gemini Omni...')
    try {
      const primaryRef =
        activeCampaign?.referenceImages?.[0] || referenceImages[0] || ''
      const res = await fetch('/api/admin/ai/generate-video', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken,
        },
        body: JSON.stringify({
          campaignId: activeCampaign?.id,
          prompt: editablePrompt,
          referenceImageUrl: primaryRef,
          durationSeconds: 8,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setRenderingVideo(false)
        setVideoStatusMsg('')
        notify('error', data.error || 'No se pudo iniciar la generación de video.')
        if (!aiConfig.configured) setShowConfigBox(true)
        return
      }
      const snapshot = activeCampaign
      if (data.done && data.url) {
        setRenderingVideo(false)
        setVideoStatusMsg('')
        const completedVideo = {
          status: 'completed',
          url: data.url,
          completedAt: new Date().toISOString(),
        }
        const updatedCampaign = {
          ...(snapshot || {}),
          video: { ...(snapshot?.video || {}), ...completedVideo },
        }
        setActiveCampaign(updatedCampaign)
        setCampaigns((prev) =>
          prev.map((c) => (c.id === snapshot?.id ? updatedCampaign : c))
        )
        setHistoryTab('videos')
        if (onMediaUpdated) onMediaUpdated()
        notify('ok', '🎬 ¡Reel 9:16 generado! Abriendo menú de previsualización y subida...')
        openReelPreviewMenu(updatedCampaign)
        return
      }
      setVideoStatusMsg(`Render iniciado en ${data.model}. Esperando video vertical 9:16...`)
      pollTimerRef.current = setTimeout(() => {
        pollVideoOperation(data.operationName, snapshot?.id, snapshot)
      }, 6000)
    } catch {
      setRenderingVideo(false)
      setVideoStatusMsg('')
      notify('error', 'Error de red iniciando el render en Google Veo.')
    }
  }

  const handleAutoUploadReel = async () => {
    if (!reelModal?.video?.url) return
    setPublishingReel(true)
    setPublishSuccess('')
    try {
      const wantIg = publishDestino === 'instagram' || publishDestino === 'instagram-y-web'
      const wantWeb =
        publishDestino === 'carrusel' ||
        publishDestino === 'sobre-nosotros' ||
        publishDestino === 'ambos' ||
        publishDestino === 'instagram-y-web'

      let igResult = null
      if (wantIg) {
        const res = await fetch('/api/admin/ai/publish-instagram', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-CSRF-Token': csrfToken,
          },
          body: JSON.stringify({
            campaignId: reelModal.id,
            videoUrl: reelModal.video.url,
            caption: publishCopy || reelModal.copyRedes || publishTitulo,
          }),
        })
        const data = await res.json().catch(() => ({}))
        if (!res.ok) {
          throw new Error(data.error || 'No se pudo publicar el Reel en Instagram.')
        }
        igResult = data.instagram
        setInstagramPermalink(igResult?.permalink || '')
        setCampaigns((prev) =>
          prev.map((c) => (c.id === reelModal.id ? { ...c, instagram: igResult } : c))
        )
        setReelModal((prev) => (prev ? { ...prev, instagram: igResult } : prev))
      }

      if (wantWeb && onPublishReel) {
        await onPublishReel({
          videoUrl: reelModal.video.url,
          titulo: publishTitulo.trim() || reelModal.tituloCampana,
          descripcion: reelModal.resumenVisual || publishCopy.slice(0, 180),
          destino: publishDestino === 'instagram-y-web' ? 'carrusel' : publishDestino,
        })
      }

      const msg =
        publishDestino === 'instagram'
          ? '✓ ¡Reel publicado automáticamente en Instagram!'
          : publishDestino === 'instagram-y-web'
            ? '✓ ¡Reel publicado automáticamente en Instagram y en el Carrusel de tu web!'
            : '✓ ¡Reel subido y publicado automáticamente en tu página web!'
      setPublishSuccess(msg)
      notify('ok', msg)
    } catch (err) {
      notify('error', err?.message || 'No se pudo completar la subida automática.')
      if (String(err?.message || '').toLowerCase().includes('instagram')) {
        setShowConfigBox(true)
      }
    } finally {
      setPublishingReel(false)
    }
  }

  const copyAndOpenFlow = async (promptText, label = 'Prompt maestro') => {
    try {
      await navigator.clipboard.writeText(promptText)
      notify('ok', `✓ ${label} copiado. Abriendo Google Flow...`)
    } catch {
      notify('ok', 'Abriendo Google Flow...')
    }
    window.open(GOOGLE_FLOW_URL, '_blank', 'noopener,noreferrer')
  }

  const copyPlain = async (text, msg) => {
    try {
      await navigator.clipboard.writeText(text)
      notify('ok', msg)
    } catch {
      notify('error', 'No se pudo copiar al portapapeles.')
    }
  }

  const handleDeleteCampaign = async (id) => {
    const res = await fetch(`/api/admin/ai/campaigns/${id}`, {
      method: 'DELETE',
      headers: { 'X-CSRF-Token': csrfToken },
    })
    if (res.ok) {
      const data = await res.json()
      const next = data.campaigns || []
      setCampaigns(next)
      if (activeCampaign?.id === id) {
        setActiveCampaign(null)
        setEditablePrompt('')
      }
      if (reelModal?.id === id) {
        setReelModal(null)
      }
      notify('ok', 'Elemento eliminado del historial.')
    }
  }

  const galleryImagesOnly = mediaLibrary.filter((m) => m.tipo === 'imagen')
  const generatedVideos = campaigns.filter((c) => Boolean(c.video?.url))

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-[#134e03] via-[#1c7605] to-[#145304] text-white rounded-3xl p-6 sm:p-8 shadow-xl space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[#85d208] text-[#1c7605] text-[11px] font-black uppercase tracking-wider">
                Estudio Reels & Influencer IA
              </span>
              <span
                className={`px-3 py-1 rounded-full text-[11px] font-extrabold ${
                  aiConfig.configured
                    ? 'bg-white/20 text-[#85d208]'
                    : 'bg-amber-400 text-neutral-950'
                }`}
              >
                {aiConfig.configured
                  ? `✓ Google AI (${aiConfig.keyHint})`
                  : 'Google API Key pendiente'}
              </span>
              <span
                className={`px-3 py-1 rounded-full text-[11px] font-extrabold ${
                  aiConfig.instagramConfigured
                    ? 'bg-pink-500/25 text-pink-200 border border-pink-300/40'
                    : 'bg-white/15 text-white/80'
                }`}
              >
                {aiConfig.instagramConfigured
                  ? `✓ Instagram Reels Conectado`
                  : 'Instagram pendiente'}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Google Gemini Flash → Google Flow / Veo (Reels 9:16)
            </h2>
            <p className="text-xs sm:text-sm text-white/85 max-w-3xl leading-relaxed">
              Escribe tu idea libre, agrega las imágenes de referencia a la derecha para que{' '}
              <strong>{aiConfig.flashModel}</strong> las analice visualmente y genera tu Reel vertical
              9:16 con <strong>{aiConfig.veoModel}</strong> o envíalo en 1 clic a{' '}
              <strong>Google Flow</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowConfigBox((p) => !p)}
              className="px-4 py-2.5 rounded-full bg-white text-[#1c7605] hover:bg-[#85d208] text-xs font-black shadow-md transition-colors cursor-pointer"
            >
              {showConfigBox ? 'Ocultar Conexión Google' : '🔑 Configurar API Key Google'}
            </button>
            <a
              href={GOOGLE_FLOW_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs font-extrabold transition-colors"
            >
              Abrir Google Flow ↗
            </a>
          </div>
        </div>

        {showConfigBox && (
          <form
            onSubmit={handleSaveConfig}
            className="p-5 rounded-2xl bg-white text-[#1c7605] space-y-4 shadow-inner"
          >
            <div className="p-3.5 rounded-xl bg-[#85d208]/20 border border-[#4ea505]/30 text-xs text-[#1c7605] space-y-1">
              <p className="font-extrabold">
                🔒 Conexión segura con tu cuenta de Google:
              </p>
              <p className="leading-relaxed">
                1) Obtén tu <strong>Gemini API Key</strong> con tu cuenta de Google en{' '}
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-black text-[#1c7605]"
                >
                  aistudio.google.com/apikey ↗
                </a>{' '}
                y pégala abajo (se cifra con <strong>AES-256-GCM</strong> solo en el servidor).
              </p>
              <p className="leading-relaxed">
                2) Para usar tus créditos de <strong>Google Flow</strong> directamente con tu sesión de Google, usa el botón{' '}
                <strong>“Copiar Prompt y Abrir Google Flow”</strong> en la minivisualización.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-[#4ea505] mb-1">
                  Google Gemini API Key {aiConfig.configured ? `(actual: ${aiConfig.keyHint})` : ''}
                </label>
                <input
                  type="password"
                  value={configForm.apiKey}
                  onChange={(e) =>
                    setConfigForm({ ...configForm, apiKey: e.target.value })
                  }
                  placeholder={
                    aiConfig.configured
                      ? 'Déjalo vacío para conservar la clave actual'
                      : 'AIzaSy...'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#4ea505]/30 focus:border-[#1c7605] focus:outline-none text-xs font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase text-[#4ea505] mb-1">
                  Cuenta de Google vinculada a Flow (referencia)
                </label>
                <input
                  type="email"
                  value={configForm.googleAccountEmail}
                  onChange={(e) =>
                    setConfigForm({
                      ...configForm,
                      googleAccountEmail: e.target.value,
                    })
                  }
                  placeholder="tucorreo@gmail.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#4ea505]/30 focus:border-[#1c7605] focus:outline-none text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase text-[#4ea505] mb-1">
                  Modelo Google Flash (Generador de Prompts)
                </label>
                <select
                  value={configForm.flashModel}
                  onChange={(e) =>
                    setConfigForm({ ...configForm, flashModel: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#4ea505]/30 bg-white text-xs font-bold"
                >
                  <option value="gemini-2.5-flash">gemini-2.5-flash (Recomendado)</option>
                  <option value="gemini-3.8-flash">gemini-3.8-flash (Última generación)</option>
                  <option value="gemini-3.5-flash">gemini-3.5-flash</option>
                  <option value="gemini-2.5-flash-lite">gemini-2.5-flash-lite (Ultra rápido)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase text-[#4ea505] mb-1">
                  Modelo Google Video IA (Reel 9:16)
                </label>
                <select
                  value={configForm.veoModel}
                  onChange={(e) =>
                    setConfigForm({ ...configForm, veoModel: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#4ea505]/30 bg-white text-xs font-bold"
                >
                  <option value="gemini-omni-1.2-flash">gemini-omni-1.2-flash (Recomendado • Video 9:16 + Audio)</option>
                  <option value="gemini-omni-1.1-flash">gemini-omni-1.1-flash (Video 9:16)</option>
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-[#4ea505]/25 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-[#1c7605]">
                  📸 Conexión Automática con Instagram Reels (Meta Graph API v21.0)
                </span>
                <a
                  href="https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-user/media"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-extrabold text-[#4ea505] underline"
                >
                  Guía Meta Graph API ↗
                </a>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-[#4ea505] mb-1">
                    Instagram User ID (Cuenta Profesional)
                  </label>
                  <input
                    type="text"
                    value={configForm.igUserId}
                    onChange={(e) =>
                      setConfigForm({ ...configForm, igUserId: e.target.value })
                    }
                    placeholder="Ej. 17841400000000000"
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#4ea505]/30 focus:border-[#1c7605] focus:outline-none text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-[#4ea505] mb-1">
                    Instagram Access Token {aiConfig.igTokenHint ? `(${aiConfig.igTokenHint})` : ''}
                  </label>
                  <input
                    type="password"
                    value={configForm.igAccessToken}
                    onChange={(e) =>
                      setConfigForm({ ...configForm, igAccessToken: e.target.value })
                    }
                    placeholder={
                      aiConfig.instagramConfigured
                        ? 'Déjalo vacío para conservar el token'
                        : 'EAA... (permiso instagram_content_publish)'
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#4ea505]/30 focus:border-[#1c7605] focus:outline-none text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-[#4ea505] mb-1">
                    URL Pública HTTPS (para que Instagram baje el MP4)
                  </label>
                  <input
                    type="url"
                    value={configForm.publicBaseUrl}
                    onChange={(e) =>
                      setConfigForm({ ...configForm, publicBaseUrl: e.target.value })
                    }
                    placeholder="https://peletizados.jamplast-sas.workers.dev"
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#4ea505]/30 focus:border-[#1c7605] focus:outline-none text-xs font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              {aiConfig.configured ? (
                <button
                  type="button"
                  onClick={handleRemoveKey}
                  className="px-4 py-2 rounded-full bg-red-50 hover:bg-red-600 text-red-700 hover:text-white text-xs font-extrabold border border-red-200 transition-colors cursor-pointer"
                >
                  Eliminar API Key
                </button>
              ) : (
                <span />
              )}

              <button
                type="submit"
                disabled={savingConfig}
                className="px-6 py-2.5 rounded-full bg-[#1c7605] hover:bg-[#4ea505] text-white text-xs font-extrabold shadow-md cursor-pointer disabled:opacity-60"
              >
                {savingConfig ? 'Cifrando y guardando...' : '💾 Guardar Configuración Google AI'}
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-7 border border-[#4ea505]/25 shadow-sm flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#4ea505]/20 pb-3">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#4ea505]">
                  Paso 1 • Describe tu idea libremente
                </span>
                <h3 className="text-xl font-black text-[#1c7605]">
                  ¿Qué quieres que haga el Influencer IA?
                </h3>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#85d208]/25 text-[#1c7605] text-[11px] font-black">
                Formato Reel 9:16
              </span>
            </div>

            <textarea
              rows="6"
              value={ideaUsuario}
              onChange={(e) => setIdeaUsuario(e.target.value)}
              placeholder="Escribe libremente qué quieres mostrar en el Reel...&#10;&#10;Ejemplo: Quiero que una influencer joven camine por nuestra planta sosteniendo los pellets PP Colores de la imagen de referencia, muestre su calidad uniforme de 3–4 mm en cámara lenta con efecto ASMR y cierre invitando a las empresas a cotizar su lote con Jamplast S.A.S."
              className="w-full p-4 rounded-2xl bg-[#f6faf3] border-2 border-[#4ea505]/30 focus:border-[#1c7605] focus:bg-white focus:outline-none text-sm font-medium text-[#1c7605] leading-relaxed resize-y"
            />

            <div className="space-y-2">
              <span className="text-[11px] font-extrabold uppercase text-[#4ea505] block">
                Opciones activables para el prompt:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  aria-pressed={incluirOtraPersona}
                  onClick={() => setIncluirOtraPersona((v) => !v)}
                  className={`flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                    incluirOtraPersona
                      ? 'bg-[#1c7605] border-[#1c7605] text-white shadow-md'
                      : 'bg-[#f6faf3] border-[#4ea505]/30 text-[#1c7605] hover:border-[#1c7605]'
                  }`}
                >
                  <div>
                    <div className="text-xs font-black">👥 Incluir otra persona</div>
                    <div
                      className={`text-[11px] font-semibold mt-0.5 ${
                        incluirOtraPersona ? 'text-[#d9ff96]' : 'text-[#1c7605]/70'
                      }`}
                    >
                      {incluirOtraPersona
                        ? 'Activado: escena con 2 personas interactuando'
                        : 'Desactivado: solo el influencer principal'}
                    </div>
                  </div>
                  <span
                    className={`w-11 h-6 rounded-full p-0.5 flex items-center transition-colors flex-shrink-0 ${
                      incluirOtraPersona ? 'bg-[#85d208] justify-end' : 'bg-[#4ea505]/25 justify-start'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
                  </span>
                </button>

                <button
                  type="button"
                  aria-pressed={estiloAnimacion}
                  onClick={() => setEstiloAnimacion((v) => !v)}
                  className={`flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                    estiloAnimacion
                      ? 'bg-[#1c7605] border-[#1c7605] text-white shadow-md'
                      : 'bg-[#f6faf3] border-[#4ea505]/30 text-[#1c7605] hover:border-[#1c7605]'
                  }`}
                >
                  <div>
                    <div className="text-xs font-black">🎨 Estilo Animación</div>
                    <div
                      className={`text-[11px] font-semibold mt-0.5 ${
                        estiloAnimacion ? 'text-[#d9ff96]' : 'text-[#1c7605]/70'
                      }`}
                    >
                      {estiloAnimacion
                        ? 'Activado: video animado 3D / estilizado'
                        : 'Desactivado: video realista (live-action)'}
                    </div>
                  </div>
                  <span
                    className={`w-11 h-6 rounded-full p-0.5 flex items-center transition-colors flex-shrink-0 ${
                      estiloAnimacion ? 'bg-[#85d208] justify-end' : 'bg-[#4ea505]/25 justify-start'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
                  </span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-extrabold uppercase text-[#4ea505] block">
                Ideas rápidas (clic para rellenar):
              </span>
              <div className="flex flex-wrap gap-2">
                {IDEAS_RAPIDAS.map((idea, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setIdeaUsuario(idea)}
                    className="px-3 py-1.5 rounded-full bg-[#85d208]/15 hover:bg-[#85d208]/35 border border-[#4ea505]/25 text-[11px] font-bold text-[#1c7605] transition-colors cursor-pointer text-left"
                  >
                    💡 Idea {i + 1}: {idea.slice(0, 44)}...
                  </button>
                ))}
              </div>
            </div>
          </div>

          {studioAlert.text && (
            <div
              className={`p-3.5 rounded-2xl text-xs sm:text-sm font-bold border-2 flex items-start justify-between gap-3 ${
                studioAlert.type === 'ok'
                  ? 'bg-[#85d208]/20 border-[#4ea505] text-[#1c7605]'
                  : 'bg-red-50 border-red-300 text-red-700'
              }`}
            >
              <span>{studioAlert.text}</span>
              <button
                type="button"
                onClick={() => setStudioAlert({ type: '', text: '' })}
                className="text-xs font-black opacity-70 hover:opacity-100 cursor-pointer"
              >
                ✕
              </button>
            </div>
          )}

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              disabled={generatingPrompt}
              onClick={() => handleGeneratePrompt(false)}
              className="flex-1 py-3.5 px-6 rounded-full bg-[#1c7605] hover:bg-[#4ea505] disabled:opacity-60 text-white font-extrabold text-sm shadow-lg transition-all cursor-pointer"
            >
              {generatingPrompt
                ? '✨ Analizando idea e imágenes con Google Flash...'
                : '✨ Generar Prompt con Google Flash'}
            </button>

            <button
              type="button"
              disabled={generatingPrompt}
              onClick={() => handleGeneratePrompt(true)}
              className="py-3.5 px-5 rounded-full bg-[#85d208]/25 hover:bg-[#85d208]/45 text-[#1c7605] font-extrabold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              ⚡ Vista Previa (sin API Key)
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-7 border border-[#4ea505]/25 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#4ea505]/20 pb-3">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#4ea505]">
                  Referencias Visuales ({referenceImages.length}/4)
                </span>
                <h3 className="text-xl font-black text-[#1c7605]">
                  Imágenes de Referencia
                </h3>
              </div>
            </div>

            <p className="text-xs text-[#1c7605]/80 leading-relaxed">
              Sube fotos tuyas (productos, pellets, rostro del influencer o planta) o elige de tu
              galería. <strong>Google Flash las analiza visualmente</strong> para crear el prompt y{' '}
              <strong>la Ref #1</strong> se usa como guía principal del Reel.
            </p>

            {referenceImages.length === 0 ? (
              <div className="p-8 rounded-2xl border-2 border-dashed border-[#4ea505]/30 bg-[#f6faf3] text-center space-y-2">
                <div className="text-3xl">🖼️</div>
                <p className="text-xs font-bold text-[#1c7605]/75">
                  Sin imágenes seleccionadas aún. Sube una foto o elige de tu galería abajo.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {referenceImages.map((url, idx) => (
                  <div
                    key={url}
                    className={`group relative rounded-2xl overflow-hidden border-2 h-32 bg-[#f6faf3] ${
                      idx === 0
                        ? 'border-[#1c7605] ring-2 ring-[#85d208]/60'
                        : 'border-[#4ea505]/30'
                    }`}
                  >
                    <img
                      src={url}
                      alt={`Referencia ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#1c7605]/90 text-white text-[10px] font-black shadow-sm">
                      {idx === 0 ? '★ Ref #1 Principal' : `Ref #${idx + 1}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeReferenceImage(url)}
                      className="absolute top-2 right-2 w-6 h-6 rounded-full bg-red-600/90 hover:bg-red-700 text-white text-xs font-black flex items-center justify-center shadow-sm cursor-pointer"
                      title="Quitar imagen"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3 pt-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleUploadReference}
              className="hidden"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={uploadingRef || referenceImages.length >= 4}
                onClick={() => fileInputRef.current?.click()}
                className="py-2.5 px-4 rounded-full bg-[#1c7605] hover:bg-[#4ea505] disabled:opacity-50 text-white text-xs font-extrabold transition-colors cursor-pointer"
              >
                {uploadingRef ? 'Subiendo...' : '↑ Subir desde tu PC'}
              </button>

              <button
                type="button"
                onClick={() => setShowGalleryPicker((p) => !p)}
                className="py-2.5 px-4 rounded-full bg-[#85d208]/25 hover:bg-[#85d208]/45 text-[#1c7605] text-xs font-extrabold transition-colors cursor-pointer"
              >
                {showGalleryPicker ? 'Ocultar Galería' : '🖼️ Galería Jamplast'}
              </button>
            </div>

            {showGalleryPicker && (
              <div className="p-3 rounded-2xl bg-[#f6faf3] border border-[#4ea505]/30 grid grid-cols-4 gap-2 max-h-44 overflow-y-auto">
                {galleryImagesOnly.map((item) => {
                  const selected = referenceImages.includes(item.url)
                  return (
                    <button
                      key={item.url}
                      type="button"
                      onClick={() => toggleGalleryImage(item.url)}
                      title={item.nombre}
                      className={`relative h-16 rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${
                        selected
                          ? 'border-[#1c7605] ring-2 ring-[#85d208]'
                          : 'border-transparent hover:border-[#4ea505]'
                      }`}
                    >
                      <img
                        src={item.url}
                        alt={item.nombre}
                        className="w-full h-full object-cover"
                      />
                      {selected && (
                        <span className="absolute inset-0 bg-[#1c7605]/45 text-white text-sm font-black flex items-center justify-center">
                          ✓
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {activeCampaign && (
        <div
          ref={previewRef}
          className="bg-white rounded-[32px] p-6 sm:p-8 border-2 border-[#1c7605] shadow-xl space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#4ea505]/20 pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#1c7605] text-white text-[11px] font-black uppercase tracking-wider">
                  Paso 2 • Minivisualización Lista
                </span>
                <span className="px-3 py-1 rounded-full bg-[#85d208]/30 text-[#1c7605] text-[11px] font-extrabold">
                  {activeCampaign.sourceModel}
                </span>
                {activeCampaign.opciones?.incluirOtraPersona && (
                  <span className="px-3 py-1 rounded-full bg-[#1c7605]/15 text-[#1c7605] text-[11px] font-black">
                    👥 2 Personas
                  </span>
                )}
                {activeCampaign.opciones?.estiloAnimacion && (
                  <span className="px-3 py-1 rounded-full bg-[#1c7605]/15 text-[#1c7605] text-[11px] font-black">
                    🎨 Animación
                  </span>
                )}
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-[#1c7605] mt-1.5">
                {activeCampaign.tituloCampana}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => setActiveCampaign(null)}
              className="px-3.5 py-1.5 rounded-full bg-[#f6faf3] hover:bg-red-50 text-[#1c7605] hover:text-red-700 text-xs font-extrabold border border-[#4ea505]/25 cursor-pointer"
            >
              Cerrar vista previa ✕
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            <div className="lg:col-span-4 flex flex-col items-center space-y-3">
              <div className="relative w-full max-w-[270px] aspect-[9/16] rounded-[30px] overflow-hidden border-4 border-[#1c7605] shadow-2xl bg-[#0d2804] flex flex-col justify-between">
                {activeCampaign.video?.url ? (
                  <video
                    src={activeCampaign.video.url}
                    controls
                    playsInline
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <>
                    {(activeCampaign.referenceImages?.[0] || referenceImages[0]) && (
                      <img
                        src={activeCampaign.referenceImages?.[0] || referenceImages[0]}
                        alt="Minivisualización Reel"
                        className="absolute inset-0 w-full h-full object-cover opacity-80"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/20 to-[#092102]/95" />

                    <div className="relative z-10 p-4 flex items-center justify-between">
                      <span className="px-2.5 py-1 rounded-full bg-[#85d208] text-[#1c7605] text-[10px] font-black uppercase">
                        Preview 9:16
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-black/50 text-white text-[10px] font-bold">
                        8 seg • HD
                      </span>
                    </div>

                    {activeCampaign.referenceImages?.length > 1 && (
                      <div className="relative z-10 px-4 flex justify-center gap-1.5">
                        {activeCampaign.referenceImages.map((img, i) => (
                          <img
                            key={img}
                            src={img}
                            alt={`Ref ${i + 1}`}
                            className="w-10 h-10 rounded-lg object-cover border-2 border-white shadow-md"
                          />
                        ))}
                      </div>
                    )}

                    <div className="relative z-10 p-4 space-y-2 text-white">
                      <div className="text-[11px] font-black text-[#85d208] uppercase tracking-wider">
                        {activeCampaign.influencerPerfil?.nombre || 'Influencer IA Jamplast'}
                      </div>
                      <p className="text-xs font-bold leading-snug line-clamp-4 bg-black/40 backdrop-blur-xs p-2.5 rounded-xl border border-white/15">
                        🎙 “{activeCampaign.escenas?.[0]?.dialogo || activeCampaign.guionVoz}”
                      </p>
                      <div className="text-[10px] text-white/75 font-semibold">
                        #JamplastSAS #EconomiaCircular
                      </div>
                    </div>
                  </>
                )}
              </div>

              {activeCampaign.video?.url && (
                <button
                  type="button"
                  onClick={() => openReelPreviewMenu(activeCampaign)}
                  className="px-5 py-2 rounded-full bg-[#1c7605] hover:bg-[#4ea505] text-white text-xs font-black shadow-sm transition-colors cursor-pointer"
                >
                  🚀 Abrir Menú de Subida
                </button>
              )}
            </div>

            <div className="lg:col-span-8 space-y-4">
              {activeCampaign.resumenVisual && (
                <div className="p-4 rounded-2xl bg-[#85d208]/15 border border-[#4ea505]/30 text-xs sm:text-sm font-semibold text-[#1c7605]">
                  <span className="font-black uppercase text-[10px] tracking-wider text-[#4ea505] block mb-0.5">
                    Concepto Visual del Reel
                  </span>
                  {activeCampaign.resumenVisual}
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'prompt', label: '🎯 Prompt Cinematográfico' },
                  { id: 'escenas', label: `🎬 Escenas (${activeCampaign.escenas?.length || 0})` },
                  { id: 'copy', label: '📱 Copy y Hashtags' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setPreviewTab(t.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-colors cursor-pointer ${
                      previewTab === t.id
                        ? 'bg-[#1c7605] text-white'
                        : 'bg-[#f6faf3] text-[#1c7605] hover:bg-[#85d208]/25'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {previewTab === 'prompt' && (
                <div className="space-y-3">
                  <textarea
                    rows="6"
                    value={editablePrompt}
                    onChange={(e) => setEditablePrompt(e.target.value)}
                    className="w-full p-4 rounded-2xl bg-[#f6faf3] border-2 border-[#4ea505]/30 focus:border-[#1c7605] focus:outline-none text-xs sm:text-sm font-medium text-[#1c7605] leading-relaxed"
                  />
                </div>
              )}

              {previewTab === 'escenas' && (
                <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                  {(activeCampaign.escenas || []).map((esc) => (
                    <div
                      key={esc.numero}
                      className="p-3.5 rounded-2xl bg-[#f6faf3] border border-[#4ea505]/20 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#1c7605] text-white text-[10px] font-black">
                          Escena {esc.numero} • {esc.tiempo}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            copyAndOpenFlow(esc.promptFlow, `Escena ${esc.numero}`)
                          }
                          className="text-[11px] font-extrabold text-[#1c7605] hover:underline cursor-pointer"
                        >
                          Copiar + Flow ↗
                        </button>
                      </div>
                      <p className="text-xs font-bold text-[#1c7605]">{esc.descripcion}</p>
                      <p className="text-xs italic text-[#4ea505] font-semibold">
                        🎙 “{esc.dialogo}”
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {previewTab === 'copy' && (
                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-[#f6faf3] border border-[#4ea505]/20 text-xs sm:text-sm text-[#1c7605] whitespace-pre-line leading-relaxed">
                    {activeCampaign.copyRedes}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      copyPlain(
                        activeCampaign.copyRedes || '',
                        '✓ Copy y hashtags copiados.'
                      )
                    }
                    className="px-4 py-2 rounded-full bg-[#85d208]/30 hover:bg-[#1c7605] text-[#1c7605] hover:text-white text-xs font-extrabold cursor-pointer transition-colors"
                  >
                    Copiar Copy y Hashtags
                  </button>
                </div>
              )}

              <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={renderingVideo}
                  onClick={handleRenderWithVeo}
                  className="py-4 px-5 rounded-full bg-[#1c7605] hover:bg-[#4ea505] disabled:opacity-60 text-white font-black text-sm shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>
                    {renderingVideo
                      ? '⏳ Generando Video Reel...'
                      : '🎬 Generar Video Ahora (9:16 IA)'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => copyAndOpenFlow(editablePrompt, 'Prompt maestro')}
                  className="py-4 px-5 rounded-full bg-[#85d208] hover:bg-[#4ea505] hover:text-white text-[#1c7605] font-black text-sm shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>🚀 Copiar y Abrir Google Flow ↗</span>
                </button>
              </div>

              {videoStatusMsg && (
                <div className="p-3.5 rounded-2xl bg-[#85d208]/20 border border-[#4ea505] text-xs font-bold text-[#1c7605] flex items-center gap-3">
                  <span className="w-4 h-4 rounded-full border-2 border-[#1c7605] border-t-transparent animate-spin flex-shrink-0" />
                  <span>{videoStatusMsg}</span>
                </div>
              )}

              {studioAlert.text && studioAlert.type === 'error' && (
                <div className="p-3.5 rounded-2xl bg-red-50 border-2 border-red-300 text-xs font-bold text-red-700">
                  ⚠️ {studioAlert.text}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#4ea505]/25 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#4ea505]/20 pb-4">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#4ea505]">
              Biblioteca de Producción IA
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-[#1c7605]">
              Videos Generados Anteriormente
            </h3>
          </div>

          <div className="inline-flex p-1 rounded-2xl bg-[#f6faf3] border border-[#4ea505]/25 gap-1">
            <button
              type="button"
              onClick={() => setHistoryTab('videos')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                historyTab === 'videos'
                  ? 'bg-[#1c7605] text-white shadow-xs'
                  : 'text-[#1c7605] hover:bg-[#85d208]/25'
              }`}
            >
              🎬 Videos Generados ({generatedVideos.length})
            </button>
            <button
              type="button"
              onClick={() => setHistoryTab('prompts')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                historyTab === 'prompts'
                  ? 'bg-[#1c7605] text-white shadow-xs'
                  : 'text-[#1c7605] hover:bg-[#85d208]/25'
              }`}
            >
              📝 Prompts Guardados ({campaigns.length})
            </button>
          </div>
        </div>

        {historyTab === 'videos' && (
          <>
            {generatedVideos.length === 0 ? (
              <div className="p-10 rounded-2xl bg-[#f6faf3] border border-dashed border-[#4ea505]/30 text-center space-y-2">
                <div className="text-3xl">🎞️</div>
                <p className="text-sm font-black text-[#1c7605]">
                  Aún no hay videos generados guardados
                </p>
                <p className="text-xs text-[#1c7605]/75 max-w-md mx-auto">
                  Cuando generes tu primer Reel 9:16 con <strong>Google Veo</strong>, se abrirá
                  automáticamente el menú de previsualización para subirlo y quedará archivado aquí.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {generatedVideos.map((camp) => (
                  <div
                    key={camp.id}
                    className="rounded-3xl overflow-hidden border-2 border-[#4ea505]/25 bg-[#f6faf3] flex flex-col justify-between shadow-sm"
                  >
                    <div className="aspect-[9/16] max-h-[380px] w-full bg-black overflow-hidden">
                      <video
                        src={camp.video.url}
                        controls
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4 space-y-3">
                      <div>
                        <div className="text-[10px] font-extrabold text-[#4ea505]">
                          {new Date(camp.video.completedAt || camp.createdAt).toLocaleString('es-CO')}
                        </div>
                        <h4 className="text-sm font-black text-[#1c7605] line-clamp-2 mt-0.5">
                          {camp.tituloCampana}
                        </h4>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => openReelPreviewMenu(camp)}
                          className="flex-1 py-2 px-3 rounded-full bg-[#1c7605] hover:bg-[#4ea505] text-white text-xs font-extrabold transition-colors cursor-pointer"
                        >
                          🚀 Previsualizar y Subir
                        </button>
                        <a
                          href={camp.video.url}
                          download={`reel-jamplast-${camp.id.slice(0, 6)}.mp4`}
                          className="py-2 px-3 rounded-full bg-white border border-[#4ea505]/30 hover:border-[#1c7605] text-[#1c7605] text-xs font-bold"
                        >
                          ⬇ MP4
                        </a>
                        <button
                          type="button"
                          onClick={() => handleDeleteCampaign(camp.id)}
                          className="py-2 px-2.5 rounded-full bg-red-50 hover:bg-red-600 text-red-700 hover:text-white text-xs font-bold cursor-pointer"
                          title="Eliminar"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {historyTab === 'prompts' && (
          <>
            {campaigns.length === 0 ? (
              <div className="p-10 rounded-2xl bg-[#f6faf3] text-center text-xs font-bold text-[#1c7605]/70">
                Aún no has generado prompts. Escribe tu idea arriba para comenzar.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {campaigns.map((camp) => (
                  <div
                    key={camp.id}
                    className="p-4 rounded-2xl bg-[#f6faf3] border border-[#4ea505]/25 flex gap-3.5 items-start justify-between"
                  >
                    <div className="flex gap-3 min-w-0">
                      {camp.referenceImages?.[0] && (
                        <img
                          src={camp.referenceImages[0]}
                          alt="Ref"
                          className="w-14 h-20 rounded-xl object-cover flex-shrink-0 border border-[#4ea505]/30"
                        />
                      )}
                      <div className="min-w-0 space-y-1">
                        <span className="text-[10px] font-extrabold text-[#4ea505] block">
                          {new Date(camp.createdAt).toLocaleString('es-CO')} •{' '}
                          {camp.video?.url ? '🎬 Con Video' : 'Solo Prompt'}
                        </span>
                        <h4 className="text-sm font-black text-[#1c7605] truncate">
                          {camp.tituloCampana}
                        </h4>
                        <p className="text-xs text-[#1c7605]/75 line-clamp-2">
                          {camp.ideaUsuario || camp.resumenVisual}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5 flex-shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveCampaign(camp)
                          setEditablePrompt(camp.promptGoogleFlow || '')
                          setTimeout(() => {
                            previewRef.current?.scrollIntoView({ behavior: 'smooth' })
                          }, 100)
                        }}
                        className="px-3 py-1.5 rounded-full bg-[#1c7605] hover:bg-[#4ea505] text-white text-[11px] font-extrabold cursor-pointer"
                      >
                        Abrir
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCampaign(camp.id)}
                        className="px-3 py-1 rounded-full bg-red-50 hover:bg-red-600 text-red-700 hover:text-white text-[11px] font-bold cursor-pointer"
                      >
                        Borrar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {reelModal?.video?.url && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-4xl bg-white rounded-[32px] border-2 border-[#85d208] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
            <div className="bg-[#134e03] text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full bg-[#85d208] text-[#1c7605] text-[11px] font-black uppercase">
                  ✓ Reel 9:16 Generado
                </span>
                <h3 className="text-base sm:text-lg font-black">
                  Previsualización y Subida Automática
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReelModal(null)}
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/30 text-white font-black flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-6 sm:p-8 overflow-y-auto grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5 flex justify-center">
                <div className="w-full max-w-[260px] aspect-[9/16] rounded-[28px] overflow-hidden border-4 border-[#1c7605] shadow-2xl bg-black">
                  <video
                    src={reelModal.video.url}
                    controls
                    autoPlay
                    loop
                    playsInline
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="md:col-span-7 space-y-4">
                {publishSuccess && (
                  <div className="p-3.5 rounded-2xl bg-[#85d208]/25 border-2 border-[#4ea505] text-[#1c7605] text-xs sm:text-sm font-black flex flex-wrap items-center justify-between gap-2">
                    <span>{publishSuccess}</span>
                    {instagramPermalink && (
                      <a
                        href={instagramPermalink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1 rounded-full bg-[#1c7605] text-white text-[11px] font-extrabold"
                      >
                        Ver en Instagram ↗
                      </a>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-[#4ea505] mb-1">
                    Título de publicación
                  </label>
                  <input
                    type="text"
                    value={publishTitulo}
                    onChange={(e) => setPublishTitulo(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#4ea505]/30 focus:border-[#1c7605] focus:outline-none text-sm font-bold text-[#1c7605]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-[#4ea505] mb-1">
                    Destino de subida automática
                  </label>
                  <select
                    value={publishDestino}
                    onChange={(e) => setPublishDestino(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#4ea505]/30 bg-white text-xs sm:text-sm font-bold text-[#1c7605]"
                  >
                    <option value="instagram">📸 Instagram Reels (Publicación Automática)</option>
                    <option value="instagram-y-web">📸 Instagram Reels + Carrusel de la Web</option>
                    <option value="carrusel">🌐 Carrusel Principal de Inicio (Web)</option>
                    <option value="sobre-nosotros">🏭 Video Corporativo en Sobre Nosotros</option>
                    <option value="ambos">🌐 Ambos espacios en la Web</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-[#4ea505] mb-1">
                    Copy y Hashtags (se publican directo en Instagram)
                  </label>
                  <textarea
                    rows="4"
                    value={publishCopy}
                    onChange={(e) => setPublishCopy(e.target.value)}
                    className="w-full p-3 rounded-xl bg-[#f6faf3] border border-[#4ea505]/30 text-xs text-[#1c7605]"
                  />
                </div>

                <div className="space-y-2.5 pt-1">
                  <button
                    type="button"
                    disabled={publishingReel}
                    onClick={handleAutoUploadReel}
                    className="w-full py-3.5 px-5 rounded-full bg-gradient-to-r from-[#1c7605] via-[#4ea505] to-[#1c7605] hover:opacity-95 disabled:opacity-60 text-white font-black text-sm shadow-lg transition-all cursor-pointer"
                  >
                    {publishingReel
                      ? '⏳ Subiendo y procesando en Instagram...'
                      : publishDestino.startsWith('instagram')
                        ? '📸 Subir Automáticamente a Instagram Reels'
                        : '🚀 Subir Automáticamente Ahora'}
                  </button>

                  <div className="grid grid-cols-2 gap-2.5">
                    <a
                      href={reelModal.video.url}
                      download={`reel-jamplast-${reelModal.id?.slice(0, 6) || 'video'}.mp4`}
                      className="py-2.5 px-4 rounded-full bg-[#85d208]/30 hover:bg-[#85d208]/60 text-[#1c7605] text-xs font-extrabold text-center transition-colors"
                    >
                      ⬇ Descargar MP4
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        copyPlain(publishCopy, '✓ Copy y hashtags copiados.')
                      }
                      className="py-2.5 px-4 rounded-full bg-[#f6faf3] hover:bg-[#1c7605] text-[#1c7605] hover:text-white border border-[#4ea505]/30 text-xs font-extrabold transition-colors cursor-pointer"
                    >
                      📋 Copiar Copy
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminAiStudio
