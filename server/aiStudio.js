import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

const ROOT_DIR = process.cwd()
const DATA_DIR = path.join(ROOT_DIR, 'server', 'data')
const PUBLIC_DIR = path.join(ROOT_DIR, 'public')
const AI_CONFIG_FILE = path.join(DATA_DIR, 'ai-config.json')
const AI_CAMPAIGNS_FILE = path.join(DATA_DIR, 'ai-campaigns.json')
const SECRET_FILE = path.join(DATA_DIR, 'session.key')
const UPLOADS_DIR = path.join(PUBLIC_DIR, 'uploads')
const DIST_UPLOADS_DIR = path.join(ROOT_DIR, 'dist', 'uploads')
const CF_UPLOADS_DIR = path.join(
  ROOT_DIR,
  '.cloudflare',
  'output',
  'v1',
  'workers',
  'default',
  'assets',
  'uploads'
)

const DEFAULT_FLASH_MODEL = 'gemini-2.5-flash'
const DEFAULT_VEO_MODEL = 'gemini-omni-1.2-flash'
const INTERACTIONS_API_REVISION = '2026-05-20'
const DEPRECATED_FLASH_MODELS = new Set(['gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-1.5-pro'])
const DEPRECATED_VIDEO_MODELS = new Set([
  'veo-3.1-generate-preview',
  'veo-3.0-generate-preview',
  'veo-2.0-generate-001',
])

function normalizeFlashModel(model) {
  const m = String(model || '').trim()
  if (!m || DEPRECATED_FLASH_MODELS.has(m)) return DEFAULT_FLASH_MODEL
  return m
}

function normalizeVideoModel(model) {
  const m = String(model || '').trim()
  if (!m || DEPRECATED_VIDEO_MODELS.has(m)) return DEFAULT_VEO_MODEL
  return m
}

function getEncryptionKey() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
  let raw = ''
  if (fs.existsSync(SECRET_FILE)) {
    raw = fs.readFileSync(SECRET_FILE, 'utf8').trim()
  } else {
    raw = crypto.randomBytes(48).toString('hex')
    fs.writeFileSync(SECRET_FILE, raw, { encoding: 'utf8', mode: 0o600 })
  }
  return crypto.createHash('sha256').update(raw).digest()
}

function encryptText(plain) {
  const key = getEncryptionKey()
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv)
  const enc = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()])
  const tag = cipher.getAuthTag()
  return {
    iv: iv.toString('hex'),
    tag: tag.toString('hex'),
    data: enc.toString('hex'),
  }
}

function decryptText(payload) {
  if (!payload?.iv || !payload?.tag || !payload?.data) return ''
  try {
    const key = getEncryptionKey()
    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      key,
      Buffer.from(payload.iv, 'hex')
    )
    decipher.setAuthTag(Buffer.from(payload.tag, 'hex'))
    const dec = Buffer.concat([
      decipher.update(Buffer.from(payload.data, 'hex')),
      decipher.final(),
    ])
    return dec.toString('utf8')
  } catch {
    return ''
  }
}

function readRawAiConfig() {
  try {
    if (!fs.existsSync(AI_CONFIG_FILE)) return {}
    return JSON.parse(fs.readFileSync(AI_CONFIG_FILE, 'utf8'))
  } catch {
    return {}
  }
}

export function getPublicAiConfig() {
  const cfg = readRawAiConfig()
  const apiKey = process.env.GEMINI_API_KEY || decryptText(cfg.encryptedApiKey)
  const igToken = process.env.INSTAGRAM_ACCESS_TOKEN || decryptText(cfg.encryptedIgToken)
  const keyHint =
    apiKey && apiKey.length >= 10
      ? `${apiKey.slice(0, 6)}••••••${apiKey.slice(-4)}`
      : ''
  const igTokenHint =
    igToken && igToken.length >= 10
      ? `${igToken.slice(0, 6)}••••••${igToken.slice(-4)}`
      : ''

  return {
    configured: Boolean(apiKey),
    source: process.env.GEMINI_API_KEY ? 'env' : apiKey ? 'vault' : 'none',
    keyHint,
    flashModel: normalizeFlashModel(cfg.flashModel),
    veoModel: normalizeVideoModel(cfg.veoModel),
    googleAccountEmail: cfg.googleAccountEmail || '',
    instagramConfigured: Boolean(igToken && (process.env.INSTAGRAM_USER_ID || cfg.igUserId)),
    igUserId: process.env.INSTAGRAM_USER_ID || cfg.igUserId || '',
    igTokenHint,
    publicBaseUrl: cfg.publicBaseUrl || '',
    updatedAt: cfg.updatedAt || null,
  }
}

export function getDecryptedApiKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim()
  const cfg = readRawAiConfig()
  return decryptText(cfg.encryptedApiKey).trim()
}

export function getDecryptedInstagramConfig() {
  const cfg = readRawAiConfig()
  return {
    igUserId: (process.env.INSTAGRAM_USER_ID || cfg.igUserId || '').trim(),
    igAccessToken: (process.env.INSTAGRAM_ACCESS_TOKEN || decryptText(cfg.encryptedIgToken) || '').trim(),
    publicBaseUrl: (cfg.publicBaseUrl || '').trim().replace(/\/+$/, ''),
  }
}

export function saveAiConfig({
  apiKey,
  flashModel,
  veoModel,
  googleAccountEmail,
  igUserId,
  igAccessToken,
  publicBaseUrl,
}) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
  const current = readRawAiConfig()

  const next = {
    ...current,
    flashModel: normalizeFlashModel(flashModel?.trim() || current.flashModel),
    veoModel: normalizeVideoModel(veoModel?.trim() || current.veoModel),
    googleAccountEmail:
      typeof googleAccountEmail === 'string'
        ? googleAccountEmail.trim().slice(0, 120)
        : current.googleAccountEmail || '',
    igUserId:
      typeof igUserId === 'string'
        ? igUserId.trim().replace(/[^0-9]/g, '').slice(0, 40)
        : current.igUserId || '',
    publicBaseUrl:
      typeof publicBaseUrl === 'string'
        ? publicBaseUrl.trim().replace(/\/+$/, '').slice(0, 200)
        : current.publicBaseUrl || '',
    updatedAt: new Date().toISOString(),
  }

  if (typeof apiKey === 'string' && apiKey.trim().length > 0) {
    next.encryptedApiKey = encryptText(apiKey.trim())
  }
  if (typeof igAccessToken === 'string' && igAccessToken.trim().length > 0) {
    next.encryptedIgToken = encryptText(igAccessToken.trim())
  }

  fs.writeFileSync(AI_CONFIG_FILE, JSON.stringify(next, null, 2), {
    encoding: 'utf8',
    mode: 0o600,
  })
  return getPublicAiConfig()
}

export function clearAiApiKey() {
  const current = readRawAiConfig()
  delete current.encryptedApiKey
  delete current.encryptedIgToken
  current.updatedAt = new Date().toISOString()
  fs.writeFileSync(AI_CONFIG_FILE, JSON.stringify(current, null, 2), {
    encoding: 'utf8',
    mode: 0o600,
  })
  return getPublicAiConfig()
}

export function readCampaigns() {
  try {
    if (!fs.existsSync(AI_CAMPAIGNS_FILE)) return []
    const parsed = JSON.parse(fs.readFileSync(AI_CAMPAIGNS_FILE, 'utf8'))
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveCampaign(campaign) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
  const list = readCampaigns()
  const idx = list.findIndex((c) => c.id === campaign.id)
  if (idx >= 0) {
    list[idx] = campaign
  } else {
    list.unshift(campaign)
  }
  fs.writeFileSync(AI_CAMPAIGNS_FILE, JSON.stringify(list.slice(0, 40), null, 2), 'utf8')
  return campaign
}

export function deleteCampaign(id) {
  const next = readCampaigns().filter((c) => c.id !== id)
  fs.writeFileSync(AI_CAMPAIGNS_FILE, JSON.stringify(next, null, 2), 'utf8')
  return next
}

function loadLocalReferenceImage(imageUrl) {
  if (typeof imageUrl !== 'string' || !imageUrl.startsWith('/')) return null
  const clean = imageUrl.replace(/^\/+/, '').replace(/\.\./g, '')
  const candidate = path.resolve(PUBLIC_DIR, clean)
  if (!candidate.startsWith(PUBLIC_DIR) || !fs.existsSync(candidate)) return null
  const stat = fs.statSync(candidate)
  if (!stat.isFile() || stat.size > 6 * 1024 * 1024) return null

  const ext = path.extname(candidate).toLowerCase()
  const mimeType =
    ext === '.png'
      ? 'image/png'
      : ext === '.webp'
        ? 'image/webp'
        : ext === '.jpg' || ext === '.jpeg'
          ? 'image/jpeg'
          : null
  if (!mimeType) return null

  const data = fs.readFileSync(candidate).toString('base64')
  return { mimeType, data, url: imageUrl }
}

function buildSystemInstruction() {
  return `Eres el Director Creativo Senior de Video IA, especialista en prompt engineering para Google Flow / Veo 3 y marketing industrial para la empresa colombiana "Peletizados y Envases Jamplast S.A.S.".

DATOS REALES DE JAMPLAST S.A.S.:
- Negocio: Transformación sostenible de plástico recuperado en resinas plásticas en presentación de pellet de alta calidad (Polipropileno PP para inyección y Polietileno de Alta Densidad PEAD para extrusión/soplado), además de maquila de peletización y soporte a residuos industriales bajo estrategia Cero Desperdicio.
- Capacidad operativa: +200 Toneladas/mes.
- Estándar técnico: Pellets cilíndricos de 3.0 a 4.0 mm, doble filtrado (trampas magnéticas de alta potencia + malla micrométrica), humedad < 0.15%, bultos herméticos de 25 kg y estibas de 1 tonelada.
- Colores corporativos oficiales: Verde oscuro #1c7605, verde medio #4ea505, verde lima #85d208 y blanco limpio.

TU MISIÓN:
Lee la solicitud libre del propietario y analiza visualmente TODAS las imágenes de referencia adjuntas (colores, texturas de los pellets, entorno industrial, vestuario o rostro si hay persona) para crear un paquete cinematográfico ULTRA ELABORADO de un Influencer IA en formato Reel vertical (9:16) listo para Google Flow y Google Veo.

REGLAS DE PROMPT PARA GOOGLE FLOW / VEO:
- "promptGoogleFlow" debe estar escrito en inglés cinematográfico de dirección de cine (140-220 palabras) integrando fielmente los elementos visuales de las imágenes de referencia, especificando formato vertical 9:16, cámara, iluminación, textura fotorrealista, acción concreta, diseño sonoro y diálogo natural en español colombiano entre comillas para lip-sync nativo de Veo 3. Prohibido texto superpuesto distorsionado o marcas de agua.

DEVUELVE ÚNICAMENTE UN OBJETO JSON VÁLIDO con esta estructura exacta:
{
  "tituloCampana": "string",
  "resumenVisual": "string (resumen corto en español de 2 líneas describiendo cómo se verá el Reel y cómo se integran las imágenes de referencia)",
  "influencerPerfil": {
    "nombre": "string",
    "rol": "string",
    "aparienciaYVestuario": "string",
    "tonoDeVoz": "string"
  },
  "promptGoogleFlow": "string",
  "escenas": [
    { "numero": 1, "tiempo": "0s - 3s (Hook)", "descripcion": "string", "dialogo": "string", "promptFlow": "string" },
    { "numero": 2, "tiempo": "3s - 6s (Demostración)", "descripcion": "string", "dialogo": "string", "promptFlow": "string" },
    { "numero": 3, "tiempo": "6s - 8s (Cierre y CTA)", "descripcion": "string", "dialogo": "string", "promptFlow": "string" }
  ],
  "guionVoz": "string",
  "copyRedes": "string",
  "sugerenciaAudio": "string"
}`
}

export async function generateInfluencerPrompt({
  ideaUsuario = '',
  referenceImages = [],
  incluirOtraPersona = false,
  estiloAnimacion = false,
  modoBorrador = false,
}) {
  const cfg = getPublicAiConfig()
  const apiKey = getDecryptedApiKey()
  const cleanIdea = String(ideaUsuario || '').trim()
  const cleanRefs = Array.isArray(referenceImages)
    ? referenceImages.filter((u) => typeof u === 'string' && u.trim()).slice(0, 4)
    : []
  const withSecondPerson = Boolean(incluirOtraPersona)
  const isAnimation = Boolean(estiloAnimacion)

  if (!cleanIdea) {
    throw new Error('Escribe primero qué quieres hacer en el cuadro de descripción.')
  }

  if (modoBorrador || !apiKey) {
    if (!modoBorrador && !apiKey) {
      throw new Error(
        'Configura tu Google Gemini API Key arriba para generar prompts en vivo con Google Gemini Flash.'
      )
    }
    return buildOfflinePreviewCampaign({
      ideaUsuario: cleanIdea,
      referenceImages: cleanRefs,
      incluirOtraPersona: withSecondPerson,
      estiloAnimacion: isAnimation,
    })
  }

  const directivasOpcionales = []
  if (withSecondPerson) {
    directivasOpcionales.push(
      '- SEGUNDA PERSONA OBLIGATORIA: Incluye una segunda persona en escena interactuando y dialogando de forma natural con el influencer principal (por ejemplo un cliente industrial, ingeniero o co-presentador). Describe claramente la apariencia, interacción y diálogo entre ambos en "promptGoogleFlow" y en las escenas.'
    )
  }
  if (isAnimation) {
    directivasOpcionales.push(
      '- ESTILO ANIMACIÓN OBLIGATORIO: En lugar de video real/live-action, diseña TODO el video en estilo animación 3D cinematográfica de alta calidad (estilo Pixar / motion graphics 3D estilizado, personajes animados expresivos, iluminación vibrante, texturas estilizadas de pellets y maquinaria industrial animada). Especifica explícitamente el estilo de animación en "promptGoogleFlow" y en cada escena.'
    )
  }
  const bloqueOpciones =
    directivasOpcionales.length > 0
      ? `\n\nDIRECTIVAS ACTIVADAS POR EL USUARIO (CUMPLIMIENTO ESTRICTO):\n${directivasOpcionales.join('\n')}`
      : ''

  const parts = [
    {
      text: `SOLICITUD DEL PROPIETARIO DE JAMPLAST S.A.S.:\n"${cleanIdea}"${bloqueOpciones}\n\nImágenes de referencia adjuntas: ${cleanRefs.length}. Analiza fielmente su color, textura, producto y estética para incorporarlos en el prompt de Google Flow / Gemini Video 9:16.`,
    },
  ]

  for (const refUrl of cleanRefs) {
    const loaded = loadLocalReferenceImage(refUrl)
    if (loaded) {
      parts.push({
        inline_data: {
          mime_type: loaded.mimeType,
          data: loaded.data,
        },
      })
    }
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    cfg.flashModel
  )}:generateContent`

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      system_instruction: {
        parts: [{ text: buildSystemInstruction() }],
      },
      contents: [{ role: 'user', parts }],
      generationConfig: {
        temperature: 0.85,
        responseMimeType: 'application/json',
      },
    }),
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(
      data?.error?.message || `Error HTTP ${res.status} al consultar Gemini Flash.`
    )
  }

  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || ''
  let parsed
  try {
    parsed = JSON.parse(rawText)
  } catch {
    const match = rawText.match(/\{[\s\S]*\}/)
    if (!match) {
      throw new Error('Gemini Flash respondió en un formato inesperado. Intenta nuevamente.')
    }
    parsed = JSON.parse(match[0])
  }

  const campaign = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    sourceModel: cfg.flashModel,
    ideaUsuario: cleanIdea,
    referenceImages: cleanRefs,
    opciones: {
      incluirOtraPersona: withSecondPerson,
      estiloAnimacion: isAnimation,
    },
    ...parsed,
    video: null,
  }

  return saveCampaign(campaign)
}

function buildOfflinePreviewCampaign({
  ideaUsuario,
  referenceImages = [],
  incluirOtraPersona = false,
  estiloAnimacion = false,
}) {
  const shortTitle =
    ideaUsuario.length > 52 ? `${ideaUsuario.slice(0, 52).trim()}...` : ideaUsuario
  const refsNote =
    referenceImages.length > 0
      ? `Integrating visual fidelity from ${referenceImages.length} uploaded/selected Jamplast reference image(s) (matching exact polymer pellet colors, uniform 3-4mm cylindrical texture, and spotless emerald-green industrial lighting).`
      : 'Matching Jamplast SAS spotless emerald-green (#1c7605) circular economy industrial aesthetic and uniform 3-4mm polymer pellets.'
  const visualStyleEn = estiloAnimacion
    ? 'Vertical 9:16 high-end 3D stylized cinematic animation (Pixar-grade 3D character animation, vibrant emerald studio lighting, stylized glossy 3-4mm polymer pellets, fluid camera motion)'
    : 'Vertical 9:16 photorealistic cinematic commercial Reel shot on 35mm cinema lens with smooth gimbal movement'
  const secondPersonEn = incluirOtraPersona
    ? ' Beside her, a friendly 32-year-old male industrial engineer in a clean white safety polo examines a handful of pellets and responds enthusiastically in Spanish: "¡Increíble uniformidad! Así sí rinde cada lote en planta."'
    : ''
  const estiloResumenEs = estiloAnimacion ? 'en estilo animación 3D estilizada' : 'fotorrealista en planta moderna'
  const personasResumenEs = incluirOtraPersona
    ? 'dos personajes interactuando en escena'
    : 'una influencer IA carismática'

  const campaign = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    sourceModel: 'vista-previa-local (conecta Gemini Flash para IA en vivo)',
    ideaUsuario,
    referenceImages,
    opciones: {
      incluirOtraPersona: Boolean(incluirOtraPersona),
      estiloAnimacion: Boolean(estiloAnimacion),
    },
    tituloCampana: `Reel IA Jamplast: ${shortTitle}`,
    resumenVisual:
      referenceImages.length > 0
        ? `Reel vertical 9:16 ${estiloResumenEs} guiado por tus ${referenceImages.length} imagen(es) de referencia: ${personasResumenEs} presentan tu idea con tomas macro de pellets y cierre comercial.`
        : `Reel vertical 9:16 ${estiloResumenEs}: ${personasResumenEs} presentando tu idea con toma macro de pellets 3–4 mm y cierre comercial.`,
    influencerPerfil: {
      nombre: incluirOtraPersona
        ? 'Valentina Ríos + Ingeniero Co-Presentador (Dúo IA Jamplast)'
        : 'Valentina Ríos (Influencer IA Jamplast)',
      rol: 'Embajadora Digital de Innovación y Economía Circular',
      aparienciaYVestuario: estiloAnimacion
        ? 'Personaje animado 3D estilizado de 27 años, muy expresivo, chaqueta técnica blanca con detalles verde esmeralda (#1c7605) y gafas transparentes de laboratorio.'
        : 'Mujer latina de 27 años, expresiva y carismática, chaqueta técnica blanca con detalles verde esmeralda (#1c7605) y gafas transparentes de laboratorio industrial.',
      tonoDeVoz: 'Enérgico, cercano y persuasivo en español colombiano natural.',
    },
    promptGoogleFlow: `${visualStyleEn} inside a bright, spotless Jamplast S.A.S. plastic pelletizing facility. ${refsNote} Creative concept requested by owner: "${ideaUsuario}". A charismatic 27-year-old Latina ${estiloAnimacion ? '3D animated character' : 'AI influencer'} wearing a crisp white industrial jacket with #1c7605 emerald accents moves toward camera holding a clear bowl of gleaming 3-4mm uniform polymer pellets, letting them cascade smoothly in crisp slow-motion macro while speaking naturally in Colombian Spanish: "¿Sabías que en Jamplast convertimos plástico recuperado en materia prima de precisión para tu industria? Mira esta calidad uniforme de 3 a 4 milímetros."${secondPersonEn} Seamless dynamic cut to stainless steel extrusion lines and sealed 25 kg white resin sacks on pallets. Sound design: crisp ASMR pellet cascade, subtle modern industrial ambience, energetic clean beat. Natural lip-sync, zero distorted text overlays, zero watermarks.`,
    escenas: [
      {
        numero: 1,
        tiempo: '0s - 3s (Hook)',
        descripcion:
          'Apertura vertical dinámica usando tu imagen de referencia principal como foco visual junto a la influencer IA.',
        dialogo:
          '¿Listo para ver cómo la economía circular eleva la calidad de tu producción?',
        promptFlow: `Vertical 9:16 dynamic gimbal medium shot matching reference imagery. Charismatic 27-year-old Latina AI influencer in white jacket with #1c7605 green trim holds uniform 3-4mm pellets inside a bright clean plant, speaking in Spanish: "¿Listo para ver cómo la economía circular eleva la calidad de tu producción?" Crisp ASMR pellet sound.`,
      },
      {
        numero: 2,
        tiempo: '3s - 6s (Demostración)',
        descripcion:
          'Plano macro cinematográfico destacando el producto/proceso descrito en tu solicitud con iluminación industrial limpia.',
        dialogo:
          'Doble filtrado micrométrico, corte exacto de 3 a 4 milímetros y más de 200 toneladas mensuales en Jamplast S.A.S.',
        promptFlow: `Vertical 9:16 ultra-sharp macro slow-motion shot inspired by reference images showing uniform cylindrical 3-4mm polymer pellets flowing cleanly in stainless steel machinery, cutting to neat 25 kg industrial resin bags.`,
      },
      {
        numero: 3,
        tiempo: '6s - 8s (Cierre y CTA)',
        descripcion:
          'Cierre cercano mirando a cámara con llamado directo a cotizar muestras o lotes industriales.',
        dialogo:
          'Escríbenos hoy y cotiza tu próximo lote con Jamplast S.A.S.',
        promptFlow: `Vertical 9:16 warm confident portrait of the same Latina influencer smiling in the bright Jamplast plant holding a sample jar of pellets with subtle emerald rim lighting, speaking naturally in Spanish: "Escríbenos hoy y cotiza tu próximo lote con Jamplast S.A.S."`,
      },
    ],
    guionVoz: `¿Listo para ver cómo la economía circular eleva la calidad de tu producción? Doble filtrado micrométrico, corte exacto de 3 a 4 milímetros y más de 200 toneladas mensuales en Jamplast S.A.S. Escríbenos hoy y cotiza tu próximo lote con Jamplast S.A.S.`,
    copyRedes: `♻️ ${ideaUsuario}\n\nEn Jamplast S.A.S. transformamos plástico recuperado en pellets de 3–4 mm con doble filtrado y capacidad de +200 Ton/mes.\n\n📩 Cotiza tu muestra o lote directamente en nuestra web.\n\n#JamplastSAS #EconomiaCircular #Peletizado #Polipropileno #PEAD #IndustriaSostenible #Reels`,
    sugerenciaAudio:
      'Beat electrónico corporativo moderno (115 BPM) + sonido ASMR real de caída de pellets al inicio.',
    video: null,
  }

  return saveCampaign(campaign)
}

function persistGeneratedMp4(buffer, campaignId) {
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true })
  const filename = `reel-jamplast-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.mp4`
  fs.writeFileSync(path.join(UPLOADS_DIR, filename), buffer)

  if (fs.existsSync(path.join(ROOT_DIR, 'dist'))) {
    if (!fs.existsSync(DIST_UPLOADS_DIR)) fs.mkdirSync(DIST_UPLOADS_DIR, { recursive: true })
    fs.writeFileSync(path.join(DIST_UPLOADS_DIR, filename), buffer)
  }

  if (fs.existsSync(path.dirname(CF_UPLOADS_DIR))) {
    if (!fs.existsSync(CF_UPLOADS_DIR)) fs.mkdirSync(CF_UPLOADS_DIR, { recursive: true })
    fs.writeFileSync(path.join(CF_UPLOADS_DIR, filename), buffer)
  }

  const localUrl = `/uploads/${filename}`

  if (campaignId) {
    const list = readCampaigns()
    const target = list.find((c) => c.id === campaignId)
    if (target) {
      target.video = {
        ...(target.video || {}),
        status: 'completed',
        url: localUrl,
        completedAt: new Date().toISOString(),
      }
      saveCampaign(target)
    }
  }

  return { localUrl, filename }
}

function formatGoogleVideoError(rawCode, rawMessage, modelName) {
  const code = String(rawCode || '').toUpperCase()
  const msg = String(rawMessage || '')
  if (code === 'RESOURCE_EXHAUSTED' || /quota|RESOURCE_EXHAUSTED|billing/i.test(msg)) {
    return `Google devolvió cuota agotada (RESOURCE_EXHAUSTED) para ${modelName}. La generación de video por API requiere tener facturación (Billing) o créditos activos en Google AI Studio; puedes activar Billing allá o usar el botón "Abrir Google Flow".`
  }
  return msg || `Error al generar video con ${modelName}.`
}

function extractOmniVideoPart(interaction) {
  if (interaction?.output_video?.data || interaction?.output_video?.uri) {
    return interaction.output_video
  }
  const steps = Array.isArray(interaction?.steps) ? interaction.steps : []
  for (let i = steps.length - 1; i >= 0; i--) {
    const content = Array.isArray(steps[i]?.content) ? steps[i].content : []
    for (const part of content) {
      if (part?.type === 'video' && (part.data || part.uri)) {
        return part
      }
    }
  }
  const outputs = Array.isArray(interaction?.outputs) ? interaction.outputs : []
  for (const part of outputs) {
    if (part?.type === 'video' && (part.data || part.uri)) {
      return part
    }
  }
  return null
}

async function resolveVideoBufferFromPart(videoPart, apiKey) {
  if (videoPart?.data) {
    return Buffer.from(videoPart.data, 'base64')
  }
  let videoUri = String(videoPart?.uri || '').trim()
  if (!videoUri) {
    throw new Error('La operación finalizó pero no devolvió un video MP4.')
  }
  if (videoUri.startsWith('files/')) {
    videoUri = `https://generativelanguage.googleapis.com/v1beta/${videoUri}:download?alt=media`
  } else if (
    videoUri.includes('generativelanguage.googleapis.com') &&
    videoUri.includes('/files/') &&
    !videoUri.includes(':download')
  ) {
    videoUri = `${videoUri.replace(/\?.*$/, '')}:download?alt=media`
  }
  const dlRes = await fetch(videoUri, {
    headers: { 'x-goog-api-key': apiKey },
  })
  if (!dlRes.ok) {
    throw new Error(`No se pudo descargar el Reel generado (HTTP ${dlRes.status}).`)
  }
  return Buffer.from(await dlRes.arrayBuffer())
}

export async function startVeoVideoGeneration({
  campaignId,
  prompt,
  referenceImageUrl = '',
  durationSeconds = 8,
}) {
  const cfg = getPublicAiConfig()
  const apiKey = getDecryptedApiKey()
  if (!apiKey) {
    throw new Error(
      'Configura tu Google Gemini API Key arriba para generar el Reel directamente con Google AI.'
    )
  }

  const videoModel = normalizeVideoModel(cfg.veoModel)
  const loadedRef = referenceImageUrl ? loadLocalReferenceImage(referenceImageUrl) : null
  const clampedDuration = Math.min(15, Math.max(3, Math.round(Number(durationSeconds) || 8)))

  if (videoModel.startsWith('gemini-omni')) {
    const endpoint = 'https://generativelanguage.googleapis.com/v1beta/interactions'
    const buildInput = (withImage) => {
      if (withImage && loadedRef) {
        return [
          {
            type: 'image',
            data: loadedRef.data,
            mime_type: loadedRef.mimeType,
          },
          {
            type: 'text',
            text: `${prompt} Use this image as a key visual reference for product, colors, and aesthetic.`,
          },
        ]
      }
      return prompt
    }

    const sendOmni = async (withImage) => {
      const r = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
          'Api-Revision': INTERACTIONS_API_REVISION,
        },
        body: JSON.stringify({
          model: videoModel,
          background: true,
          input: buildInput(withImage),
          response_format: {
            type: 'video',
            aspect_ratio: '9:16',
            resolution: '720p',
            duration: `${clampedDuration}s`,
            delivery: 'uri',
          },
        }),
      })
      const j = await r.json().catch(() => ({}))
      return { ok: r.ok, status: r.status, data: j }
    }

    let res = await sendOmni(Boolean(loadedRef))
    if (!res.ok && loadedRef) {
      res = await sendOmni(false)
    }

    if (!res.ok) {
      throw new Error(
        formatGoogleVideoError(
          res.data?.error?.status || res.data?.error?.code,
          res.data?.error?.message || `Error HTTP ${res.status} al iniciar ${videoModel}.`,
          videoModel
        )
      )
    }

    const interactionId = res.data?.id
    if (!interactionId) {
      throw new Error('Google Gemini Omni no devolvió un identificador de operación.')
    }

    const operationName = `interactions/${interactionId}`

    if (res.data?.status === 'completed') {
      const part = extractOmniVideoPart(res.data)
      if (part) {
        const buffer = await resolveVideoBufferFromPart(part, apiKey)
        const { localUrl, filename } = persistGeneratedMp4(buffer, campaignId)
        return {
          done: true,
          operationName,
          model: videoModel,
          status: 'completed',
          url: localUrl,
          filename,
        }
      }
    }

    if (campaignId) {
      const list = readCampaigns()
      const target = list.find((c) => c.id === campaignId)
      if (target) {
        target.video = {
          status: 'processing',
          model: videoModel,
          operationName,
          startedAt: new Date().toISOString(),
          url: null,
        }
        saveCampaign(target)
      }
    }

    return {
      operationName,
      model: videoModel,
      status: 'processing',
    }
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    videoModel
  )}:predictLongRunning`

  const instance = { prompt }
  if (loadedRef) {
    instance.image = {
      bytesBase64Encoded: loadedRef.data,
      mimeType: loadedRef.mimeType,
    }
  }

  const sendRequest = async (inst) => {
    const r = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        instances: [inst],
        parameters: {
          aspectRatio: '9:16',
          resolution: '720p',
          durationSeconds: clampedDuration,
          sampleCount: 1,
        },
      }),
    })
    const j = await r.json().catch(() => ({}))
    return { ok: r.ok, status: r.status, data: j }
  }

  let res = await sendRequest(instance)
  if (!res.ok && instance.image) {
    res = await sendRequest({ prompt })
  }

  if (!res.ok) {
    throw new Error(
      formatGoogleVideoError(
        res.data?.error?.status || res.data?.error?.code,
        res.data?.error?.message || `Error HTTP ${res.status} al iniciar ${videoModel}.`,
        videoModel
      )
    )
  }

  const operationName = res.data?.name
  if (!operationName) {
    throw new Error('Google Veo no devolvió un identificador de operación.')
  }

  if (campaignId) {
    const list = readCampaigns()
    const target = list.find((c) => c.id === campaignId)
    if (target) {
      target.video = {
        status: 'processing',
        model: videoModel,
        operationName,
        startedAt: new Date().toISOString(),
        url: null,
      }
      saveCampaign(target)
    }
  }

  return {
    operationName,
    model: videoModel,
    status: 'processing',
  }
}

export async function checkVeoOperationStatus({ operationName, campaignId }) {
  const apiKey = getDecryptedApiKey()
  if (!apiKey) {
    throw new Error('Falta la API Key de Google Gemini.')
  }

  const cleanOp = String(operationName || '').replace(/^\/+/, '')

  if (cleanOp.startsWith('interactions/')) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/${cleanOp}`
    const res = await fetch(endpoint, {
      headers: {
        'x-goog-api-key': apiKey,
        'Api-Revision': INTERACTIONS_API_REVISION,
      },
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      throw new Error(
        formatGoogleVideoError(
          data?.error?.status,
          data?.error?.message || `Error HTTP ${res.status} consultando estado del video.`,
          data?.model || DEFAULT_VEO_MODEL
        )
      )
    }

    if (data.status === 'in_progress' || data.status === 'queued') {
      return { done: false, status: 'processing' }
    }

    if (data.status === 'failed' || data.status === 'cancelled') {
      const firstErr = Array.isArray(data.errors) ? data.errors[0] : data.error
      throw new Error(
        formatGoogleVideoError(
          firstErr?.code || data.status,
          firstErr?.message,
          data.model || DEFAULT_VEO_MODEL
        )
      )
    }

    const videoPart = extractOmniVideoPart(data)
    if (!videoPart) {
      throw new Error('La generación terminó pero Google no incluyó un archivo MP4 en la respuesta.')
    }

    const buffer = await resolveVideoBufferFromPart(videoPart, apiKey)
    const { localUrl, filename } = persistGeneratedMp4(buffer, campaignId)

    return {
      done: true,
      status: 'completed',
      url: localUrl,
      filename,
    }
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/${cleanOp}`
  const res = await fetch(endpoint, {
    headers: { 'x-goog-api-key': apiKey },
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data?.error?.message || `Error HTTP ${res.status} consultando estado de Veo.`)
  }

  if (!data.done) {
    return { done: false, status: 'processing' }
  }

  if (data.error) {
    throw new Error(
      formatGoogleVideoError(data.error.status || data.error.code, data.error.message, 'Google Veo')
    )
  }

  const videoUri =
    data?.response?.generateVideoResponse?.generatedSamples?.[0]?.video?.uri ||
    data?.response?.generatedVideos?.[0]?.video?.uri ||
    data?.response?.videos?.[0]?.uri

  if (!videoUri) {
    throw new Error('La operación finalizó pero no devolvió un enlace de video MP4.')
  }

  const buffer = await resolveVideoBufferFromPart({ uri: videoUri }, apiKey)
  const { localUrl, filename } = persistGeneratedMp4(buffer, campaignId)

  return {
    done: true,
    status: 'completed',
    url: localUrl,
    filename,
  }
}

export async function publishReelToInstagram({
  campaignId,
  videoUrl,
  caption = '',
  requestOrigin = '',
}) {
  const { igUserId, igAccessToken, publicBaseUrl } = getDecryptedInstagramConfig()
  if (!igUserId || !igAccessToken) {
    throw new Error(
      'Configura tu Instagram User ID y Access Token en el panel superior (🔑 Configurar API Keys) para publicar automáticamente en Instagram.'
    )
  }

  let absoluteVideoUrl = String(videoUrl || '').trim()
  if (absoluteVideoUrl.startsWith('/')) {
    const base = publicBaseUrl || requestOrigin
    if (!base || base.includes('localhost') || base.includes('127.0.0.1')) {
      throw new Error(
        'Instagram exige una URL HTTPS pública para descargar el MP4. Configura "URL Pública Base" (ej. https://peletizados.jamplast-sas.workers.dev) o publica desde tu sitio en Cloudflare.'
      )
    }
    absoluteVideoUrl = `${base.replace(/\/+$/, '')}${absoluteVideoUrl}`
  }

  const createRes = await fetch(
    `https://graph.facebook.com/v21.0/${encodeURIComponent(igUserId)}/media`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        media_type: 'REELS',
        video_url: absoluteVideoUrl,
        caption: String(caption || '').slice(0, 2200),
        share_to_feed: true,
        access_token: igAccessToken,
      }),
    }
  )
  const createData = await createRes.json().catch(() => ({}))
  if (!createRes.ok || !createData?.id) {
    throw new Error(
      createData?.error?.message ||
        `Instagram Graph API rechazó el contenedor del Reel (HTTP ${createRes.status}).`
    )
  }

  const creationId = createData.id
  let ready = false
  for (let attempt = 0; attempt < 24; attempt++) {
    await new Promise((r) => setTimeout(r, 4000))
    const statusRes = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(creationId)}?fields=status_code,status&access_token=${encodeURIComponent(igAccessToken)}`
    )
    const statusData = await statusRes.json().catch(() => ({}))
    const code = statusData?.status_code
    if (code === 'FINISHED') {
      ready = true
      break
    }
    if (code === 'ERROR' || code === 'EXPIRED') {
      throw new Error(
        `Instagram reportó error procesando el video (${statusData?.status || code}).`
      )
    }
  }

  if (!ready) {
    throw new Error('Instagram tardó demasiado procesando el video. Intenta nuevamente.')
  }

  const pubRes = await fetch(
    `https://graph.facebook.com/v21.0/${encodeURIComponent(igUserId)}/media_publish`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        creation_id: creationId,
        access_token: igAccessToken,
      }),
    }
  )
  const pubData = await pubRes.json().catch(() => ({}))
  if (!pubRes.ok || !pubData?.id) {
    throw new Error(
      pubData?.error?.message || `No se pudo publicar el Reel en Instagram (HTTP ${pubRes.status}).`
    )
  }

  let permalink = ''
  try {
    const linkRes = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(pubData.id)}?fields=permalink&access_token=${encodeURIComponent(igAccessToken)}`
    )
    const linkData = await linkRes.json().catch(() => ({}))
    permalink = linkData?.permalink || ''
  } catch {
    permalink = ''
  }

  const igRecord = {
    published: true,
    mediaId: pubData.id,
    permalink,
    publishedAt: new Date().toISOString(),
  }

  if (campaignId) {
    const list = readCampaigns()
    const target = list.find((c) => c.id === campaignId)
    if (target) {
      target.instagram = igRecord
      saveCampaign(target)
    }
  }

  return igRecord
}
