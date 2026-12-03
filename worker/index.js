const DEFAULT_OWNER_USERNAME = 'admin.jamplast'
const DEFAULT_OWNER_PASSWORD = 'Jamplast#2026!Secure'
const DEFAULT_MASTER_PIN = '852041'
const DEFAULT_FLASH_MODEL = 'gemini-2.5-flash'
const DEFAULT_VEO_MODEL = 'veo-3.1-generate-preview'

const SESSION_COOKIE_NAME = 'jamplast_owner_sid'
const SESSION_TTL_SEC = 4 * 60 * 60
const SESSION_IDLE_MS = 30 * 60 * 1000
const MAX_FAILED_ATTEMPTS = 5
const LOCKOUT_SEC = 15 * 60

const BUILTIN_MEDIA = [
  'hero-planta.jpg',
  'hero-bultos.jpg',
  'hero-calidad.jpg',
  'granulometria-bulto.jpg',
  'pp-natural.jpg',
  'pp-colores.jpg',
  'pp-negro.jpg',
  'pead-natural.jpg',
  'pead-blanco.jpg',
  'pead-negro.jpg',
  'servicio-maquila.jpg',
  'soporte-residuos.jpg',
]

const ALLOWED_UPLOADS = {
  'image/png': { ext: '.png', maxBytes: 8 * 1024 * 1024 },
  'image/jpeg': { ext: '.jpg', maxBytes: 8 * 1024 * 1024 },
  'image/webp': { ext: '.webp', maxBytes: 8 * 1024 * 1024 },
  'video/mp4': { ext: '.mp4', maxBytes: 20 * 1024 * 1024 },
  'video/webm': { ext: '.webm', maxBytes: 20 * 1024 * 1024 },
}

const enc = new TextEncoder()
const dec = new TextDecoder()

function toHex(bytes) {
  return Array.from(new Uint8Array(bytes))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

function fromHex(hex) {
  const out = new Uint8Array(hex.length / 2)
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16)
  }
  return out
}

function randomHex(byteLen = 16) {
  const arr = new Uint8Array(byteLen)
  crypto.getRandomValues(arr)
  return toHex(arr)
}

function timingSafeEqualStr(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false
  const ba = enc.encode(a)
  const bb = enc.encode(b)
  if (ba.length !== bb.length) return false
  let diff = 0
  for (let i = 0; i < ba.length; i++) diff |= ba[i] ^ bb[i]
  return diff === 0
}

async function hashSecret(value, saltHex = randomHex(16)) {
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(String(value)),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  )
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: fromHex(saltHex),
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  )
  return { salt: saltHex, hash: toHex(bits) }
}

async function verifySecret(value, record) {
  if (!record?.salt || !record?.hash) return false
  const candidate = await hashSecret(value, record.salt)
  return timingSafeEqualStr(candidate.hash, record.hash)
}

async function getSystemSecret(kv) {
  let secret = await kv.get('sys:secret')
  if (!secret) {
    secret = randomHex(32)
    await kv.put('sys:secret', secret)
  }
  return secret
}

async function signHmac(secretHex, text) {
  const key = await crypto.subtle.importKey(
    'raw',
    fromHex(secretHex),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(text))
  return toHex(sig)
}

async function encryptAesGcm(secretHex, plain) {
  const key = await crypto.subtle.importKey(
    'raw',
    fromHex(secretHex),
    { name: 'AES-GCM' },
    false,
    ['encrypt']
  )
  const iv = new Uint8Array(12)
  crypto.getRandomValues(iv)
  const cipher = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    enc.encode(plain)
  )
  return { iv: toHex(iv), data: toHex(cipher) }
}

async function decryptAesGcm(secretHex, payload) {
  if (!payload?.iv || !payload?.data) return ''
  try {
    const key = await crypto.subtle.importKey(
      'raw',
      fromHex(secretHex),
      { name: 'AES-GCM' },
      false,
      ['decrypt']
    )
    const plain = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: fromHex(payload.iv) },
      key,
      fromHex(payload.data)
    )
    return dec.decode(plain)
  } catch {
    return ''
  }
}

function base64ToBytes(b64) {
  const clean = String(b64 || '').replace(/^data:[^;]+;base64,/, '')
  const bin = atob(clean)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return bytes
}

function validateMagicBytes(bytes, mimeType) {
  if (!bytes || bytes.length < 12) return false
  if (mimeType === 'image/png') {
    return bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47
  }
  if (mimeType === 'image/jpeg') {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
  }
  if (mimeType === 'image/webp') {
    return (
      dec.decode(bytes.subarray(0, 4)) === 'RIFF' &&
      dec.decode(bytes.subarray(8, 12)) === 'WEBP'
    )
  }
  if (mimeType === 'video/mp4') {
    return dec.decode(bytes.subarray(4, 8)) === 'ftyp'
  }
  if (mimeType === 'video/webm') {
    return bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3
  }
  return false
}

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      ...extraHeaders,
    },
  })
}

function parseCookies(req) {
  const header = req.headers.get('cookie') || ''
  const map = {}
  for (const part of header.split(';')) {
    const idx = part.indexOf('=')
    if (idx > 0) {
      map[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim())
    }
  }
  return map
}

function buildCookie(value, maxAge, isHttps) {
  const secureFlag = isHttps ? 'Secure; ' : ''
  return `${SESSION_COOKIE_NAME}=${encodeURIComponent(value)}; HttpOnly; ${secureFlag}SameSite=Strict; Path=/; Max-Age=${maxAge}`
}

async function ensureAuthStore(kv) {
  const raw = await kv.get('sys:auth', 'json')
  if (raw?.username && raw?.password && raw?.masterPin) return raw
  const initial = {
    username: DEFAULT_OWNER_USERNAME,
    password: await hashSecret(DEFAULT_OWNER_PASSWORD),
    masterPin: await hashSecret(DEFAULT_MASTER_PIN),
    sessionEpoch: 1,
    mustRotateRecommended: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  await kv.put('sys:auth', JSON.stringify(initial))
  return initial
}

async function appendAudit(kv, entry) {
  const logs = (await kv.get('sys:audit', 'json')) || []
  logs.unshift({
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    ...entry,
  })
  await kv.put('sys:audit', JSON.stringify(logs.slice(0, 100)))
}

async function getAuthenticatedSession(req, kv) {
  const cookies = parseCookies(req)
  const rawToken = cookies[SESSION_COOKIE_NAME]
  if (!rawToken || !rawToken.includes('.')) return null
  const [sid, sig] = rawToken.split('.')
  if (!sid || !sig) return null

  const secret = await getSystemSecret(kv)
  const expected = await signHmac(secret, sid)
  if (!timingSafeEqualStr(sig, expected)) return null

  const session = await kv.get(`sess:${sid}`, 'json')
  if (!session) return null

  const auth = await ensureAuthStore(kv)
  const now = Date.now()
  if (
    session.epoch !== (auth.sessionEpoch || 1) ||
    now > session.expiresAt ||
    now - session.lastActivity > SESSION_IDLE_MS
  ) {
    await kv.delete(`sess:${sid}`)
    return null
  }

  session.lastActivity = now
  await kv.put(`sess:${sid}`, JSON.stringify(session), {
    expirationTtl: SESSION_TTL_SEC,
  })
  return { ...session, sid }
}

function validatePasswordStrength(password) {
  if (typeof password !== 'string' || password.length < 10) {
    return 'La contraseña debe tener al menos 10 caracteres.'
  }
  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Debe incluir mayúsculas, minúsculas y al menos un número.'
  }
  return null
}

function bytesToBase64(bytes) {
  let bin = ''
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk))
  }
  return btoa(bin)
}

async function loadWorkerReferenceImage(imageUrl, requestUrl, env, kv) {
  if (typeof imageUrl !== 'string' || !imageUrl.startsWith('/')) return null
  try {
    if (imageUrl.startsWith('/uploads/')) {
      const name = imageUrl.replace('/uploads/', '').replace(/[^a-zA-Z0-9._-]/g, '')
      const { value, metadata } = await kv.getWithMetadata(`upload:${name}`, 'arrayBuffer')
      if (!value || value.byteLength > 6 * 1024 * 1024) return null
      return {
        mimeType: metadata?.mimeType || 'image/jpeg',
        data: bytesToBase64(new Uint8Array(value)),
      }
    }
    const assetRes = await env.ASSETS.fetch(new Request(new URL(imageUrl, requestUrl.origin)))
    if (!assetRes.ok) return null
    const buf = await assetRes.arrayBuffer()
    if (buf.byteLength > 6 * 1024 * 1024) return null
    const ct = assetRes.headers.get('content-type') || 'image/jpeg'
    return {
      mimeType: ct.split(';')[0].trim(),
      data: bytesToBase64(new Uint8Array(buf)),
    }
  } catch {
    return null
  }
}

function buildFlashSystemInstruction() {
  return `Eres el Director Creativo Senior de Video IA, especialista en prompt engineering para Google Flow / Veo 3 y marketing industrial para "Peletizados y Envases Jamplast S.A.S." (Colombia).
DATOS REALES: Transformación sostenible de plástico recuperado en pellets de Polipropileno (PP) y PEAD de 3.0 a 4.0 mm, doble filtrado (imán + malla micrométrica), humedad < 0.15%, bultos herméticos de 25 kg, capacidad +200 Ton/mes, maquila de peletización y estrategia Cero Desperdicio. Colores: #1c7605, #4ea505, #85d208 y blanco.
Analiza visualmente TODAS las imágenes de referencia adjuntas e intégralas fielmente con la solicitud libre del propietario.
DEVUELVE ÚNICAMENTE JSON VÁLIDO con:
{
  "tituloCampana": "string",
  "resumenVisual": "string (2 líneas en español explicando cómo se verá el Reel y cómo usa las imágenes de referencia)",
  "influencerPerfil": { "nombre": "string", "rol": "string", "aparienciaYVestuario": "string", "tonoDeVoz": "string" },
  "promptGoogleFlow": "string (140-220 palabras en inglés cinematográfico vertical 9:16 para Google Flow/Veo 3 con diálogo exacto en español colombiano entre comillas, sin marcas de agua ni texto distorsionado)",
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

function buildOfflinePreviewCampaign({ ideaUsuario = '', referenceImages = [] }) {
  const cleanIdea = String(ideaUsuario || 'Reel promocional de pellets recuperados Jamplast SAS').trim()
  const shortTitle = cleanIdea.length > 52 ? `${cleanIdea.slice(0, 52).trim()}...` : cleanIdea
  const refs = Array.isArray(referenceImages) ? referenceImages.slice(0, 4) : []
  return {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    sourceModel: 'vista-previa-local (conecta Gemini Flash para IA en vivo)',
    ideaUsuario: cleanIdea,
    referenceImages: refs,
    tituloCampana: `Reel IA Jamplast: ${shortTitle}`,
    resumenVisual:
      refs.length > 0
        ? `Reel vertical 9:16 guiado por tus ${refs.length} imagen(es) de referencia: influencer IA presentando tu idea con tomas macro de pellets 3–4 mm y cierre comercial.`
        : 'Reel vertical 9:16 en planta moderna de Jamplast SAS: influencer IA presentando tu idea con tomas macro de pellets 3–4 mm y cierre comercial.',
    influencerPerfil: {
      nombre: 'Valentina Ríos (Influencer IA Jamplast)',
      rol: 'Embajadora Digital de Innovación y Economía Circular',
      aparienciaYVestuario:
        'Mujer latina de 27 años, carismática, chaqueta técnica blanca con detalles verde esmeralda (#1c7605) y gafas de seguridad transparentes en planta moderna de peletizado.',
      tonoDeVoz: 'Enérgico, cercano y experto en español colombiano natural.',
    },
    promptGoogleFlow: `Vertical 9:16 photorealistic cinematic commercial Reel shot on 35mm cinema lens with smooth gimbal tracking inside a spotless Jamplast S.A.S. plastic pelletizing facility. Creative brief: "${cleanIdea}". Integrating visual consistency from ${refs.length || 'brand'} reference image(s). A charismatic 27-year-old Latina AI influencer wearing a crisp white industrial jacket with #1c7605 emerald accents holds uniform 3-4mm gleaming polymer pellets, letting them cascade in slow-motion macro while speaking in natural Colombian Spanish: "¿Sabías que en Jamplast convertimos plástico recuperado en materia prima de precisión para tu industria?" Cut cleanly to stainless steel extrusion lines and sealed 25 kg white resin sacks. Crisp ASMR pellet cascade, natural lip-sync, zero distorted text overlays, zero watermarks.`,
    escenas: [
      {
        numero: 1,
        tiempo: '0s - 3s (Hook)',
        descripcion: 'Apertura vertical dinámica usando tu imagen de referencia principal junto a la influencer IA.',
        dialogo: '¿Listo para ver cómo la economía circular eleva la calidad de tu producción?',
        promptFlow: `Vertical 9:16 dynamic gimbal medium close-up matching reference imagery. Charismatic 27-year-old Latina AI influencer in white jacket with #1c7605 trim pouring uniform 3-4mm pellets in bright modern plant, speaking in Spanish: "¿Listo para ver cómo la economía circular eleva la calidad de tu producción?"`,
      },
      {
        numero: 2,
        tiempo: '3s - 6s (Demostración)',
        descripcion: 'Plano macro cinematográfico destacando el producto/proceso descrito en tu idea.',
        dialogo: 'Doble filtrado micrométrico, corte exacto de 3 a 4 milímetros y más de 200 toneladas mensuales en Jamplast S.A.S.',
        promptFlow: `Vertical 9:16 ultra-sharp macro slow-motion shot inspired by reference images showing uniform 3-4mm cylindrical pellets flowing cleanly in stainless steel machinery, cutting to neat 25 kg resin sacks.`,
      },
      {
        numero: 3,
        tiempo: '6s - 8s (Cierre y CTA)',
        descripcion: 'Cierre cercano mirando a cámara con llamado directo a cotizar muestras o lotes.',
        dialogo: 'Escríbenos hoy y cotiza tu próximo lote con Jamplast S.A.S.',
        promptFlow: `Vertical 9:16 warm confident portrait of the same Latina influencer smiling in the bright Jamplast plant holding a sample jar of pellets with emerald rim lighting, speaking in Spanish: "Escríbenos hoy y cotiza tu próximo lote con Jamplast S.A.S."`,
      },
    ],
    guionVoz: '¿Listo para ver cómo la economía circular eleva la calidad de tu producción? Doble filtrado micrométrico, corte exacto de 3 a 4 milímetros y más de 200 toneladas mensuales en Jamplast S.A.S. Escríbenos hoy y cotiza tu próximo lote con Jamplast S.A.S.',
    copyRedes: `♻️ ${cleanIdea}\n\nEn Jamplast S.A.S. transformamos plástico recuperado en pellets de 3–4 mm con doble filtrado y capacidad de +200 Ton/mes.\n\n📩 Cotiza tu muestra o lote en nuestra web.\n\n#JamplastSAS #EconomiaCircular #Peletizado #Polipropileno #PEAD #IndustriaSostenible #Reels`,
    sugerenciaAudio: 'Beat corporativo limpio (115 BPM) + efecto ASMR real de caída de pellets al inicio.',
    video: null,
  }
}

async function getPublicAiConfig(kv) {
  const cfg = (await kv.get('ai:config', 'json')) || {}
  const secret = await getSystemSecret(kv)
  const apiKey = await decryptAesGcm(secret, cfg.encryptedApiKey)
  const igToken = await decryptAesGcm(secret, cfg.encryptedIgToken)
  return {
    configured: Boolean(apiKey),
    source: apiKey ? 'cloudflare-kv-vault' : 'none',
    keyHint: apiKey && apiKey.length >= 10 ? `${apiKey.slice(0, 6)}••••••${apiKey.slice(-4)}` : '',
    flashModel: cfg.flashModel || DEFAULT_FLASH_MODEL,
    veoModel: cfg.veoModel || DEFAULT_VEO_MODEL,
    googleAccountEmail: cfg.googleAccountEmail || '',
    instagramConfigured: Boolean(igToken && cfg.igUserId),
    igUserId: cfg.igUserId || '',
    igTokenHint: igToken && igToken.length >= 10 ? `${igToken.slice(0, 6)}••••••${igToken.slice(-4)}` : '',
    publicBaseUrl: cfg.publicBaseUrl || '',
    updatedAt: cfg.updatedAt || null,
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const pathname = url.pathname
    const kv = env.JAMPLAST_KV
    const isHttps = url.protocol === 'https:'
    const ip = request.headers.get('cf-connecting-ip') || 'unknown'

    if (pathname.startsWith('/uploads/') && (request.method === 'GET' || request.method === 'HEAD')) {
      const name = pathname.replace('/uploads/', '').replace(/[^a-zA-Z0-9._-]/g, '')
      if (!name) return new Response('Not found', { status: 404 })
      const { value, metadata } = await kv.getWithMetadata(`upload:${name}`, 'arrayBuffer')
      if (!value) return new Response('Archivo no encontrado', { status: 404 })
      return new Response(request.method === 'HEAD' ? null : value, {
        status: 200,
        headers: {
          'Content-Type': metadata?.mimeType || 'application/octet-stream',
          'Cache-Control': 'public, max-age=86400',
          'X-Content-Type-Options': 'nosniff',
        },
      })
    }

    if (pathname.startsWith('/api/')) {
      try {
        if (pathname === '/api/content' && request.method === 'GET') {
          const custom = await kv.get('cms:content', 'json')
          return jsonResponse({ hasCustomContent: Boolean(custom), content: custom || null })
        }

        if (pathname === '/api/contact' && request.method === 'POST') {
          const body = await request.json().catch(() => ({}))
          const nombre = String(body.nombre || '').trim().slice(0, 120)
          const correo = String(body.correo || '').trim().slice(0, 120)
          const mensaje = String(body.mensaje || '').trim().slice(0, 1500)
          if (!nombre || !correo || !mensaje) {
            return jsonResponse({ error: 'Por favor completa nombre, correo y mensaje.' }, 400)
          }
          const inquiries = (await kv.get('cms:inquiries', 'json')) || []
          const record = {
            id: crypto.randomUUID(),
            fecha: new Date().toISOString(),
            nombre,
            empresa: String(body.empresa || '').trim().slice(0, 120),
            correo,
            telefono: String(body.telefono || '').trim().slice(0, 40),
            producto: String(body.producto || '').trim().slice(0, 120),
            volumen: String(body.volumen || '').trim().slice(0, 80),
            mensaje,
            estado: 'Nuevo',
          }
          inquiries.unshift(record)
          await kv.put('cms:inquiries', JSON.stringify(inquiries.slice(0, 200)))
          return jsonResponse({ ok: true, id: record.id }, 201)
        }

        if (pathname === '/api/admin/login' && request.method === 'POST') {
          const lockKey = `lock:${ip}`
          const lock = (await kv.get(lockKey, 'json')) || { count: 0, lockedUntil: 0 }
          const now = Date.now()
          if (lock.lockedUntil && lock.lockedUntil > now) {
            const mins = Math.ceil((lock.lockedUntil - now) / 60000)
            return jsonResponse(
              { error: `Acceso bloqueado temporalmente por seguridad. Intenta en ${mins} minuto(s).` },
              429
            )
          }

          const body = await request.json().catch(() => ({}))
          const username = String(body.username || '').trim()
          const password = String(body.password || '')
          const masterPin = String(body.masterPin || '').trim()

          const auth = await ensureAuthStore(kv)
          const userOk = username.toLowerCase() === auth.username.toLowerCase()
          const passOk = await verifySecret(password, auth.password)
          const pinOk = await verifySecret(masterPin, auth.masterPin)

          if (!userOk || !passOk || !pinOk) {
            await new Promise((r) => setTimeout(r, 350))
            const nextCount = (lock.count || 0) + 1
            const nextLock = {
              count: nextCount,
              lockedUntil: nextCount >= MAX_FAILED_ATTEMPTS ? now + LOCKOUT_SEC * 1000 : 0,
            }
            await kv.put(lockKey, JSON.stringify(nextLock), { expirationTtl: LOCKOUT_SEC })
            await appendAudit(kv, {
              action: 'LOGIN_FAILED',
              username: username || '(vacío)',
              ip,
              detail: `Intento fallido #${nextCount}${nextLock.lockedUntil ? ' (IP bloqueada 15 min)' : ''}`,
            })
            const remaining = Math.max(0, MAX_FAILED_ATTEMPTS - nextCount)
            return jsonResponse(
              {
                error:
                  remaining > 0
                    ? `Credenciales de propietario inválidas. Te quedan ${remaining} intento(s).`
                    : 'Demasiados intentos fallidos. Acceso bloqueado por 15 minutos.',
              },
              401
            )
          }

          await kv.delete(lockKey)
          const sid = randomHex(32)
          const csrfToken = randomHex(24)
          const sessionRecord = {
            username: auth.username,
            csrfToken,
            epoch: auth.sessionEpoch || 1,
            ip,
            userAgent: String(request.headers.get('user-agent') || '').slice(0, 120),
            createdAt: now,
            lastActivity: now,
            expiresAt: now + SESSION_TTL_SEC * 1000,
          }
          await kv.put(`sess:${sid}`, JSON.stringify(sessionRecord), {
            expirationTtl: SESSION_TTL_SEC,
          })

          const secret = await getSystemSecret(kv)
          const signed = `${sid}.${await signHmac(secret, sid)}`
          await appendAudit(kv, {
            action: 'LOGIN_SUCCESS',
            username: auth.username,
            ip,
            detail: 'Inicio de sesión verificado con doble factor (Cloudflare Edge).',
          })

          return jsonResponse(
            {
              authenticated: true,
              securityPaused: false,
              username: auth.username,
              csrfToken,
              mustRotateRecommended: Boolean(auth.mustRotateRecommended),
            },
            200,
            { 'Set-Cookie': buildCookie(signed, SESSION_TTL_SEC, isHttps) }
          )
        }

        if (pathname === '/api/admin/session' && request.method === 'GET') {
          const session = await getAuthenticatedSession(request, kv)
          if (!session) {
            return jsonResponse({ authenticated: false, securityPaused: false })
          }
          const auth = await ensureAuthStore(kv)
          const logs = (await kv.get('sys:audit', 'json')) || []
          return jsonResponse({
            authenticated: true,
            securityPaused: false,
            username: session.username,
            csrfToken: session.csrfToken,
            mustRotateRecommended: Boolean(auth.mustRotateRecommended),
            activeSessions: [
              {
                idPrefix: session.sid.slice(0, 8),
                username: session.username,
                ip: session.ip,
                userAgent: session.userAgent,
                createdAt: new Date(session.createdAt).toISOString(),
                lastActivity: new Date(session.lastActivity).toISOString(),
                expiresAt: new Date(session.expiresAt).toISOString(),
              },
            ],
            auditLogs: logs.slice(0, 40),
          })
        }

        const session = await getAuthenticatedSession(request, kv)
        if (!session) {
          return jsonResponse({ error: 'Sesión expirada o no autorizada.' }, 401)
        }

        const isMutation = ['POST', 'PUT', 'DELETE', 'PATCH'].includes(request.method)
        if (isMutation) {
          const token = request.headers.get('x-csrf-token') || ''
          if (!timingSafeEqualStr(token, session.csrfToken)) {
            await appendAudit(kv, {
              action: 'CSRF_BLOCKED',
              username: session.username,
              ip,
              detail: `Bloqueada petición ${request.method} ${pathname} sin CSRF válido.`,
            })
            return jsonResponse({ error: 'Token CSRF inválido.' }, 403)
          }
        }

        if (pathname === '/api/admin/logout' && request.method === 'POST') {
          await kv.delete(`sess:${session.sid}`)
          await appendAudit(kv, {
            action: 'LOGOUT',
            username: session.username,
            ip,
            detail: 'Cierre de sesión manual.',
          })
          return jsonResponse({ ok: true }, 200, {
            'Set-Cookie': buildCookie('', 0, isHttps),
          })
        }

        if (pathname === '/api/admin/logout-all' && request.method === 'POST') {
          const auth = await ensureAuthStore(kv)
          auth.sessionEpoch = (auth.sessionEpoch || 1) + 1
          await kv.put('sys:auth', JSON.stringify(auth))
          await kv.delete(`sess:${session.sid}`)
          await appendAudit(kv, {
            action: 'LOGOUT_ALL',
            username: session.username,
            ip,
            detail: 'Todas las sesiones activas fueron revocadas globalmente.',
          })
          return jsonResponse({ ok: true }, 200, {
            'Set-Cookie': buildCookie('', 0, isHttps),
          })
        }

        if (pathname === '/api/admin/content' && request.method === 'PUT') {
          const body = await request.json().catch(() => ({}))
          if (!body?.content || typeof body.content !== 'object') {
            return jsonResponse({ error: 'Contenido inválido.' }, 400)
          }
          await kv.put('cms:content', JSON.stringify(body.content))
          await appendAudit(kv, {
            action: 'CONTENT_UPDATED',
            username: session.username,
            ip,
            detail: String(body.summary || 'Contenido actualizado en Cloudflare KV.').slice(0, 160),
          })
          return jsonResponse({ ok: true, savedAt: new Date().toISOString() })
        }

        if (pathname === '/api/admin/content/reset' && request.method === 'POST') {
          await kv.delete('cms:content')
          await appendAudit(kv, {
            action: 'CONTENT_RESET',
            username: session.username,
            ip,
            detail: 'Se restauró el contenido oficial predeterminado.',
          })
          return jsonResponse({ ok: true })
        }

        if (pathname === '/api/admin/upload' && request.method === 'POST') {
          const body = await request.json().catch(() => ({}))
          const mimeType = String(body.mimeType || '').toLowerCase()
          const rule = ALLOWED_UPLOADS[mimeType]
          if (!rule) {
            return jsonResponse(
              { error: 'Formato no permitido. Solo PNG, JPG, WEBP, MP4 o WEBM.' },
              400
            )
          }
          const bytes = base64ToBytes(body.dataBase64)
          if (bytes.length === 0 || bytes.length > rule.maxBytes) {
            return jsonResponse(
              { error: `El archivo excede el tamaño máximo (${Math.round(rule.maxBytes / (1024 * 1024))} MB).` },
              400
            )
          }
          if (!validateMagicBytes(bytes, mimeType)) {
            return jsonResponse(
              { error: 'Firma binaria del archivo no coincide con el formato declarado.' },
              400
            )
          }

          const safeName = `${Date.now()}-${randomHex(6)}${rule.ext}`
          await kv.put(`upload:${safeName}`, bytes.buffer, {
            metadata: { mimeType, size: bytes.length },
          })

          const uploadsList = (await kv.get('cms:uploads', 'json')) || []
          uploadsList.unshift({
            nombre: safeName,
            url: `/uploads/${safeName}`,
            tipo: mimeType.startsWith('video/') ? 'video' : 'imagen',
            origen: 'Subido por Admin',
            sizeKb: Math.round(bytes.length / 1024),
            updatedAt: new Date().toISOString(),
          })
          await kv.put('cms:uploads', JSON.stringify(uploadsList.slice(0, 120)))

          await appendAudit(kv, {
            action: 'MEDIA_UPLOADED',
            username: session.username,
            ip,
            detail: `Archivo subido a Cloudflare KV: ${safeName} (${Math.round(bytes.length / 1024)} KB).`,
          })

          return jsonResponse(
            {
              ok: true,
              url: `/uploads/${safeName}`,
              tipo: mimeType.startsWith('video/') ? 'video' : 'imagen',
              nombre: safeName,
            },
            201
          )
        }

        if (pathname === '/api/admin/media' && request.method === 'GET') {
          const uploaded = (await kv.get('cms:uploads', 'json')) || []
          const builtin = BUILTIN_MEDIA.map((f) => ({
            nombre: f,
            url: `/media/${f}`,
            tipo: 'imagen',
            origen: 'Galería Jamplast',
            sizeKb: 550,
            updatedAt: '2026-11-25T00:00:00.000Z',
          }))
          return jsonResponse({ items: [...uploaded, ...builtin] })
        }

        if (pathname === '/api/admin/credentials' && request.method === 'PUT') {
          const body = await request.json().catch(() => ({}))
          const auth = await ensureAuthStore(kv)
          const passOk = await verifySecret(String(body.currentPassword || ''), auth.password)
          const pinOk = await verifySecret(String(body.currentMasterPin || '').trim(), auth.masterPin)
          if (!passOk || !pinOk) {
            await appendAudit(kv, {
              action: 'CREDENTIALS_CHANGE_DENIED',
              username: session.username,
              ip,
              detail: 'Intento de cambio de credenciales con contraseña o PIN actual incorrecto.',
            })
            return jsonResponse(
              { error: 'La contraseña actual o la clave maestra PIN actual no coinciden.' },
              403
            )
          }
          const newUsername = String(body.newUsername || '').trim()
          const newPassword = String(body.newPassword || '')
          const newMasterPin = String(body.newMasterPin || '').trim()

          if (newUsername && newUsername.length >= 4) auth.username = newUsername
          if (newPassword) {
            const weak = validatePasswordStrength(newPassword)
            if (weak) return jsonResponse({ error: weak }, 400)
            auth.password = await hashSecret(newPassword)
          }
          if (newMasterPin) {
            if (!/^\d{6,10}$/.test(newMasterPin)) {
              return jsonResponse(
                { error: 'La nueva clave maestra PIN debe tener entre 6 y 10 dígitos numéricos.' },
                400
              )
            }
            auth.masterPin = await hashSecret(newMasterPin)
          }
          auth.mustRotateRecommended = false
          auth.updatedAt = new Date().toISOString()
          await kv.put('sys:auth', JSON.stringify(auth))
          await appendAudit(kv, {
            action: 'CREDENTIALS_UPDATED',
            username: auth.username,
            ip,
            detail: 'Credenciales de propietario actualizadas con PBKDF2-SHA256.',
          })
          return jsonResponse({ ok: true, username: auth.username })
        }

        if (pathname === '/api/admin/inquiries' && request.method === 'GET') {
          const items = (await kv.get('cms:inquiries', 'json')) || []
          return jsonResponse({ items })
        }
        if (pathname.startsWith('/api/admin/inquiries/') && request.method === 'DELETE') {
          const id = pathname.replace('/api/admin/inquiries/', '')
          const items = ((await kv.get('cms:inquiries', 'json')) || []).filter((i) => i.id !== id)
          await kv.put('cms:inquiries', JSON.stringify(items))
          return jsonResponse({ ok: true })
        }

        if (pathname === '/api/admin/ai/config' && request.method === 'GET') {
          const config = await getPublicAiConfig(kv)
          const campaigns = (await kv.get('ai:campaigns', 'json')) || []
          return jsonResponse({ config, campaigns })
        }

        if (pathname === '/api/admin/ai/config' && request.method === 'PUT') {
          const body = await request.json().catch(() => ({}))
          const current = (await kv.get('ai:config', 'json')) || {}
          const secret = await getSystemSecret(kv)
          const next = {
            ...current,
            flashModel: body.flashModel?.trim() || current.flashModel || DEFAULT_FLASH_MODEL,
            veoModel: body.veoModel?.trim() || current.veoModel || DEFAULT_VEO_MODEL,
            googleAccountEmail:
              typeof body.googleAccountEmail === 'string'
                ? body.googleAccountEmail.trim().slice(0, 120)
                : current.googleAccountEmail || '',
            igUserId:
              typeof body.igUserId === 'string'
                ? body.igUserId.trim().replace(/[^0-9]/g, '').slice(0, 40)
                : current.igUserId || '',
            publicBaseUrl:
              typeof body.publicBaseUrl === 'string'
                ? body.publicBaseUrl.trim().replace(/\/+$/, '').slice(0, 200)
                : current.publicBaseUrl || '',
            updatedAt: new Date().toISOString(),
          }
          if (typeof body.apiKey === 'string' && body.apiKey.trim()) {
            next.encryptedApiKey = await encryptAesGcm(secret, body.apiKey.trim())
          }
          if (typeof body.igAccessToken === 'string' && body.igAccessToken.trim()) {
            next.encryptedIgToken = await encryptAesGcm(secret, body.igAccessToken.trim())
          }
          await kv.put('ai:config', JSON.stringify(next))
          const pubCfg = await getPublicAiConfig(kv)
          await appendAudit(kv, {
            action: 'AI_CONFIG_UPDATED',
            username: session.username,
            ip,
            detail: `Configuración Google AI / Instagram guardada en KV (Flash: ${pubCfg.flashModel}, IG: ${pubCfg.instagramConfigured ? 'conectado' : 'pendiente'}).`,
          })
          return jsonResponse({ ok: true, config: pubCfg })
        }

        if (pathname === '/api/admin/ai/config' && request.method === 'DELETE') {
          const current = (await kv.get('ai:config', 'json')) || {}
          delete current.encryptedApiKey
          delete current.encryptedIgToken
          await kv.put('ai:config', JSON.stringify(current))
          return jsonResponse({ ok: true, config: await getPublicAiConfig(kv) })
        }

        if (pathname === '/api/admin/ai/generate-prompt' && request.method === 'POST') {
          const body = await request.json().catch(() => ({}))
          const ideaUsuario = String(body.ideaUsuario || body.ideaExtra || '').trim().slice(0, 1500)
          const referenceImages = Array.isArray(body.referenceImages)
            ? body.referenceImages.filter((u) => typeof u === 'string' && u.trim()).slice(0, 4)
            : []
          if (!ideaUsuario) {
            return jsonResponse({ error: 'Escribe primero qué quieres hacer en el cuadro de descripción.' }, 400)
          }

          const rawCfg = (await kv.get('ai:config', 'json')) || {}
          const secret = await getSystemSecret(kv)
          const apiKey = await decryptAesGcm(secret, rawCfg.encryptedApiKey)
          const flashModel = rawCfg.flashModel || DEFAULT_FLASH_MODEL

          const incluirOtraPersona = Boolean(body.incluirOtraPersona)
          const estiloAnimacion = Boolean(body.estiloAnimacion)

          let campaign
          if (body.modoBorrador) {
            campaign = buildOfflinePreviewCampaign({
              ideaUsuario,
              referenceImages,
              incluirOtraPersona,
              estiloAnimacion,
            })
          } else {
            if (!apiKey) {
              return jsonResponse(
                { error: 'Configura tu Google Gemini API Key arriba para conectar con Google Gemini Flash.' },
                400
              )
            }
            const directivas = []
            if (incluirOtraPersona) {
              directivas.push(
                '- SEGUNDA PERSONA OBLIGATORIA: Incluye una segunda persona en escena interactuando y dialogando de forma natural con el influencer principal en "promptGoogleFlow" y en las escenas.'
              )
            }
            if (estiloAnimacion) {
              directivas.push(
                '- ESTILO ANIMACIÓN OBLIGATORIO: Diseña todo el video en estilo animación 3D cinematográfica estilizada (estilo Pixar / motion graphics 3D) en lugar de video live-action.'
              )
            }
            const bloqueOpciones = directivas.length ? `\n\nDIRECTIVAS ACTIVADAS:\n${directivas.join('\n')}` : ''
            const parts = [
              {
                text: `SOLICITUD DEL PROPIETARIO DE JAMPLAST S.A.S.:\n"${ideaUsuario}"${bloqueOpciones}\n\nImágenes de referencia adjuntas: ${referenceImages.length}. Analiza fielmente su color, textura, producto y estética para incorporarlos en el prompt de Google Flow / Gemini Video 9:16.`,
              },
            ]
            for (const refUrl of referenceImages) {
              const loaded = await loadWorkerReferenceImage(refUrl, url, env, kv)
              if (loaded) {
                parts.push({ inline_data: { mime_type: loaded.mimeType, data: loaded.data } })
              }
            }

            const gRes = await fetch(
              `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(flashModel)}:generateContent`,
              {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
                body: JSON.stringify({
                  system_instruction: { parts: [{ text: buildFlashSystemInstruction() }] },
                  contents: [{ role: 'user', parts }],
                  generationConfig: { temperature: 0.85, responseMimeType: 'application/json' },
                }),
              }
            )
            const gData = await gRes.json().catch(() => ({}))
            if (!gRes.ok) {
              return jsonResponse(
                { error: gData?.error?.message || `Error HTTP ${gRes.status} en Gemini Flash.` },
                400
              )
            }
            const rawText = gData?.candidates?.[0]?.content?.parts?.[0]?.text || ''
            const parsed = JSON.parse(rawText.match(/\{[\s\S]*\}/)?.[0] || rawText)
            campaign = {
              id: crypto.randomUUID(),
              createdAt: new Date().toISOString(),
              sourceModel: flashModel,
              ideaUsuario,
              referenceImages,
              ...parsed,
              video: null,
            }
          }

          const list = (await kv.get('ai:campaigns', 'json')) || []
          list.unshift(campaign)
          await kv.put('ai:campaigns', JSON.stringify(list.slice(0, 40)))
          await appendAudit(kv, {
            action: 'AI_PROMPT_GENERATED',
            username: session.username,
            ip,
            detail: `Prompt Influencer IA generado (${campaign.sourceModel}) con ${referenceImages.length} referencia(s).`,
          })
          return jsonResponse({ ok: true, campaign })
        }

        if (pathname === '/api/admin/ai/generate-video' && request.method === 'POST') {
          const body = await request.json().catch(() => ({}))
          const rawCfg = (await kv.get('ai:config', 'json')) || {}
          const secret = await getSystemSecret(kv)
          const apiKey = await decryptAesGcm(secret, rawCfg.encryptedApiKey)
          const veoModel = rawCfg.veoModel || DEFAULT_VEO_MODEL
          if (!apiKey) {
            return jsonResponse(
              { error: 'Configura tu Google Gemini API Key para renderizar Reels con Google Veo.' },
              400
            )
          }
          const promptText = String(body.prompt || '').trim()
          const inst = { prompt: promptText }
          if (body.referenceImageUrl) {
            const loadedRef = await loadWorkerReferenceImage(body.referenceImageUrl, url, env, kv)
            if (loadedRef) {
              inst.image = { bytesBase64Encoded: loadedRef.data, mimeType: loadedRef.mimeType }
            }
          }
          const callVeo = async (instanceObj) => {
            const r = await fetch(
              `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(veoModel)}:predictLongRunning`,
              {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
                body: JSON.stringify({
                  instances: [instanceObj],
                  parameters: {
                    aspectRatio: '9:16',
                    resolution: '720p',
                    durationSeconds: Number(body.durationSeconds) || 8,
                    sampleCount: 1,
                  },
                }),
              }
            )
            return { ok: r.ok, data: await r.json().catch(() => ({})) }
          }
          let vRes = await callVeo(inst)
          if (!vRes.ok && inst.image) vRes = await callVeo({ prompt: promptText })
          if (!vRes.ok || !vRes.data?.name) {
            return jsonResponse(
              { error: vRes.data?.error?.message || `Error iniciando Google Veo (${veoModel}).` },
              400
            )
          }
          return jsonResponse({ ok: true, operationName: vRes.data.name, model: veoModel, status: 'processing' })
        }

        if (pathname === '/api/admin/ai/video-status' && request.method === 'POST') {
          const body = await request.json().catch(() => ({}))
          const rawCfg = (await kv.get('ai:config', 'json')) || {}
          const secret = await getSystemSecret(kv)
          const apiKey = await decryptAesGcm(secret, rawCfg.encryptedApiKey)
          if (!apiKey) return jsonResponse({ error: 'Falta API Key.' }, 400)

          const opPath = String(body.operationName || '').replace(/^\/+/, '')
          const opRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/${opPath}`, {
            headers: { 'x-goog-api-key': apiKey },
          })
          const opData = await opRes.json().catch(() => ({}))
          if (!opRes.ok) {
            return jsonResponse({ error: opData?.error?.message || 'Error consultando Veo.' }, 400)
          }
          if (!opData.done) return jsonResponse({ ok: true, done: false, status: 'processing' })
          if (opData.error) return jsonResponse({ error: opData.error.message || 'Error en Veo.' }, 400)

          const videoUri =
            opData?.response?.generateVideoResponse?.generatedSamples?.[0]?.video?.uri ||
            opData?.response?.generatedVideos?.[0]?.video?.uri ||
            opData?.response?.videos?.[0]?.uri
          if (!videoUri) return jsonResponse({ error: 'Veo no devolvió URI de video.' }, 400)

          const dl = await fetch(videoUri, { headers: { 'x-goog-api-key': apiKey } })
          if (!dl.ok) return jsonResponse({ error: 'No se pudo descargar el MP4.' }, 400)
          const buf = await dl.arrayBuffer()
          const filename = `reel-jamplast-${Date.now()}-${randomHex(4)}.mp4`
          await kv.put(`upload:${filename}`, buf, {
            metadata: { mimeType: 'video/mp4', size: buf.byteLength },
          })
          const localUrl = `/uploads/${filename}`

          if (body.campaignId) {
            const list = (await kv.get('ai:campaigns', 'json')) || []
            const target = list.find((c) => c.id === body.campaignId)
            if (target) {
              target.video = { status: 'completed', url: localUrl, completedAt: new Date().toISOString() }
              await kv.put('ai:campaigns', JSON.stringify(list))
            }
          }
          return jsonResponse({ ok: true, done: true, status: 'completed', url: localUrl, filename })
        }

        if (pathname === '/api/admin/ai/publish-instagram' && request.method === 'POST') {
          const body = await request.json().catch(() => ({}))
          const rawCfg = (await kv.get('ai:config', 'json')) || {}
          const secret = await getSystemSecret(kv)
          const igToken = await decryptAesGcm(secret, rawCfg.encryptedIgToken)
          const igUserId = String(rawCfg.igUserId || '').trim()
          if (!igUserId || !igToken) {
            return jsonResponse(
              { error: 'Configura tu Instagram User ID y Access Token arriba para publicar automáticamente en Instagram.' },
              400
            )
          }

          let absoluteVideoUrl = String(body.videoUrl || '').trim()
          if (absoluteVideoUrl.startsWith('/')) {
            const base = (rawCfg.publicBaseUrl || url.origin).replace(/\/+$/, '')
            absoluteVideoUrl = `${base}${absoluteVideoUrl}`
          }

          const createRes = await fetch(
            `https://graph.facebook.com/v21.0/${encodeURIComponent(igUserId)}/media`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                media_type: 'REELS',
                video_url: absoluteVideoUrl,
                caption: String(body.caption || '').slice(0, 2200),
                share_to_feed: true,
                access_token: igToken,
              }),
            }
          )
          const createData = await createRes.json().catch(() => ({}))
          if (!createRes.ok || !createData?.id) {
            return jsonResponse(
              { error: createData?.error?.message || `Error creando contenedor en Instagram (${createRes.status}).` },
              400
            )
          }

          const creationId = createData.id
          let ready = false
          for (let i = 0; i < 20; i++) {
            await new Promise((r) => setTimeout(r, 4000))
            const sRes = await fetch(
              `https://graph.facebook.com/v21.0/${encodeURIComponent(creationId)}?fields=status_code,status&access_token=${encodeURIComponent(igToken)}`
            )
            const sData = await sRes.json().catch(() => ({}))
            if (sData?.status_code === 'FINISHED') {
              ready = true
              break
            }
            if (sData?.status_code === 'ERROR' || sData?.status_code === 'EXPIRED') {
              return jsonResponse({ error: `Instagram rechazó el video (${sData?.status || sData?.status_code}).` }, 400)
            }
          }
          if (!ready) return jsonResponse({ error: 'Tiempo agotado esperando procesamiento de Instagram.' }, 400)

          const pubRes = await fetch(
            `https://graph.facebook.com/v21.0/${encodeURIComponent(igUserId)}/media_publish`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ creation_id: creationId, access_token: igToken }),
            }
          )
          const pubData = await pubRes.json().catch(() => ({}))
          if (!pubRes.ok || !pubData?.id) {
            return jsonResponse(
              { error: pubData?.error?.message || `Error publicando Reel en Instagram (${pubRes.status}).` },
              400
            )
          }

          let permalink = ''
          try {
            const lRes = await fetch(
              `https://graph.facebook.com/v21.0/${encodeURIComponent(pubData.id)}?fields=permalink&access_token=${encodeURIComponent(igToken)}`
            )
            const lData = await lRes.json().catch(() => ({}))
            permalink = lData?.permalink || ''
          } catch {
            permalink = ''
          }

          const igRecord = { published: true, mediaId: pubData.id, permalink, publishedAt: new Date().toISOString() }
          if (body.campaignId) {
            const list = (await kv.get('ai:campaigns', 'json')) || []
            const target = list.find((c) => c.id === body.campaignId)
            if (target) {
              target.instagram = igRecord
              await kv.put('ai:campaigns', JSON.stringify(list))
            }
          }
          await appendAudit(kv, {
            action: 'AI_REEL_PUBLISHED_INSTAGRAM',
            username: session.username,
            ip,
            detail: `Reel publicado en Instagram (mediaId: ${pubData.id}).`,
          })
          return jsonResponse({ ok: true, instagram: igRecord })
        }

        if (pathname.startsWith('/api/admin/ai/campaigns/') && request.method === 'DELETE') {
          const id = pathname.replace('/api/admin/ai/campaigns/', '')
          const items = ((await kv.get('ai:campaigns', 'json')) || []).filter((c) => c.id !== id)
          await kv.put('ai:campaigns', JSON.stringify(items))
          return jsonResponse({ ok: true, campaigns: items })
        }

        return jsonResponse({ error: 'Endpoint no encontrado.' }, 404)
      } catch (err) {
        return jsonResponse({ error: err?.message || 'Error interno en el Worker.' }, 500)
      }
    }

    return env.ASSETS.fetch(request)
  },
}
