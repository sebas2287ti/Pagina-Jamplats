import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import {
  ensureAuthStore,
  saveAuthStore,
  hashSecret,
  verifySecret,
  appendAuditLog,
  getAuditLogs,
  getClientIp,
  checkLockout,
  registerFailedAttempt,
  clearFailedAttempts,
  createSession,
  getSessionFromRequest,
  verifyCsrf,
  destroySession,
  destroyAllSessions,
  listActiveSessions,
  validatePasswordStrength,
} from './security.js'
import {
  getPublicAiConfig,
  saveAiConfig,
  clearAiApiKey,
  readCampaigns,
  deleteCampaign,
  generateInfluencerPrompt,
  startVeoVideoGeneration,
  checkVeoOperationStatus,
  publishReelToInstagram,
} from './aiStudio.js'

const ROOT_DIR = process.cwd()
const DATA_DIR = path.join(ROOT_DIR, 'server', 'data')
const CONTENT_FILE = path.join(DATA_DIR, 'content.json')
const INQUIRIES_FILE = path.join(DATA_DIR, 'inquiries.json')
const PUBLIC_DIR = path.join(ROOT_DIR, 'public')
const UPLOADS_DIR = path.join(PUBLIC_DIR, 'uploads')
const MEDIA_DIR = path.join(PUBLIC_DIR, 'media')
const CF_ASSETS_DIR = path.join(ROOT_DIR, '.cloudflare', 'output', 'v1', 'workers', 'default', 'assets')
const DIST_DIR = fs.existsSync(path.join(CF_ASSETS_DIR, 'index.html'))
  ? CF_ASSETS_DIR
  : path.join(ROOT_DIR, 'dist')

const PORT = Number(process.env.PORT || 5173)
const MAX_JSON_BYTES = 55 * 1024 * 1024

let securityTemporarilyPaused =
  process.env.JAMPLAST_LOCAL_TEST_MODE === '1' &&
  process.env.NODE_ENV !== 'production' &&
  !process.env.RENDER
const LOCAL_TEST_CSRF = crypto.randomBytes(24).toString('hex')

function isLoopbackIp(ip) {
  return (
    ip === '127.0.0.1' ||
    ip === '::1' ||
    ip === '::ffff:127.0.0.1' ||
    ip === 'localhost'
  )
}

function getEffectiveSession(req, ip) {
  const realSession = getSessionFromRequest(req)
  if (realSession) return realSession
  const viaProxyOrTunnel = Boolean(
    req.headers['cf-ray'] ||
      req.headers['cf-connecting-ip'] ||
      req.headers['x-forwarded-for']
  )
  if (securityTemporarilyPaused && !viaProxyOrTunnel && isLoopbackIp(ip)) {
    const auth = ensureAuthStore()
    return {
      rawSid: null,
      username: auth.username,
      csrfToken: LOCAL_TEST_CSRF,
      ip,
      pausedMode: true,
    }
  }
  return null
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
}

const ALLOWED_UPLOADS = {
  'image/png': { ext: '.png', maxBytes: 12 * 1024 * 1024 },
  'image/jpeg': { ext: '.jpg', maxBytes: 12 * 1024 * 1024 },
  'image/webp': { ext: '.webp', maxBytes: 12 * 1024 * 1024 },
  'video/mp4': { ext: '.mp4', maxBytes: 40 * 1024 * 1024 },
  'video/webm': { ext: '.webm', maxBytes: 40 * 1024 * 1024 },
}

function ensureDirectories() {
  for (const dir of [DATA_DIR, UPLOADS_DIR, MEDIA_DIR]) {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
  }
  ensureAuthStore()
}

function setSecurityHeaders(res, isApi = false) {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  if (isApi) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate')
  }
}

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload)
  setSecurityHeaders(res, true)
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    ...extraHeaders,
  })
  res.end(body)
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let total = 0
    req.on('data', (chunk) => {
      total += chunk.length
      if (total > MAX_JSON_BYTES) {
        reject(new Error('PAYLOAD_TOO_LARGE'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8')
        resolve(text ? JSON.parse(text) : {})
      } catch {
        reject(new Error('INVALID_JSON'))
      }
    })
    req.on('error', reject)
  })
}

function validateMagicBytes(buffer, mimeType) {
  if (!buffer || buffer.length < 12) return false
  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    )
  }
  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
  }
  if (mimeType === 'image/webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    )
  }
  if (mimeType === 'video/mp4') {
    return buffer.subarray(4, 8).toString('ascii') === 'ftyp'
  }
  if (mimeType === 'video/webm') {
    return (
      buffer[0] === 0x1a &&
      buffer[1] === 0x45 &&
      buffer[2] === 0xdf &&
      buffer[3] === 0xa3
    )
  }
  return false
}

function readInquiries() {
  try {
    if (!fs.existsSync(INQUIRIES_FILE)) return []
    const parsed = JSON.parse(fs.readFileSync(INQUIRIES_FILE, 'utf8'))
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveInquiries(items) {
  fs.writeFileSync(INQUIRIES_FILE, JSON.stringify(items, null, 2), 'utf8')
}

function listAvailableMedia() {
  const result = []
  const scanDir = (dir, prefix, origen) => {
    if (!fs.existsSync(dir)) return
    for (const file of fs.readdirSync(dir)) {
      const ext = path.extname(file).toLowerCase()
      if (!['.png', '.jpg', '.jpeg', '.webp', '.mp4', '.webm'].includes(ext)) continue
      const fullPath = path.join(dir, file)
      const stat = fs.statSync(fullPath)
      if (!stat.isFile()) continue
      result.push({
        nombre: file,
        url: `${prefix}/${file}`,
        tipo: ['.mp4', '.webm'].includes(ext) ? 'video' : 'imagen',
        origen,
        sizeKb: Math.round(stat.size / 1024),
        updatedAt: stat.mtime.toISOString(),
      })
    }
  }
  scanDir(UPLOADS_DIR, '/uploads', 'Subido por Admin')
  scanDir(MEDIA_DIR, '/media', 'Galería Jamplast')
  return result.sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
}

function serveFileWithRange(req, res, filePath) {
  const ext = path.extname(filePath).toLowerCase()
  const contentType = MIME_TYPES[ext] || 'application/octet-stream'
  const stat = fs.statSync(filePath)
  const total = stat.size

  setSecurityHeaders(res, false)

  const range = req.headers.range
  if (range && (ext === '.mp4' || ext === '.webm')) {
    const match = /bytes=(\d*)-(\d*)/.exec(range)
    if (match) {
      const start = match[1] ? Number(match[1]) : 0
      const end = match[2] ? Math.min(Number(match[2]), total - 1) : total - 1
      if (start <= end && start < total) {
        res.writeHead(206, {
          'Content-Range': `bytes ${start}-${end}/${total}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': end - start + 1,
          'Content-Type': contentType,
        })
        fs.createReadStream(filePath, { start, end }).pipe(res)
        return
      }
    }
  }

  res.writeHead(200, {
    'Content-Type': contentType,
    'Content-Length': total,
    'Accept-Ranges': 'bytes',
    'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=3600',
  })
  if (req.method === 'HEAD') {
    res.end()
    return
  }
  fs.createReadStream(filePath).pipe(res)
}

async function handleApi(req, res, urlPath) {
  const ip = getClientIp(req)
  const ua = req.headers['user-agent'] || ''

  if (urlPath === '/api/content' && req.method === 'GET') {
    if (!fs.existsSync(CONTENT_FILE)) {
      return sendJson(res, 200, { hasCustomContent: false, content: null })
    }
    try {
      const content = JSON.parse(fs.readFileSync(CONTENT_FILE, 'utf8'))
      return sendJson(res, 200, { hasCustomContent: true, content })
    } catch {
      return sendJson(res, 200, { hasCustomContent: false, content: null })
    }
  }

  if (urlPath === '/api/contact' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req)
      const nombre = String(body.nombre || '').trim().slice(0, 120)
      const empresa = String(body.empresa || '').trim().slice(0, 120)
      const correo = String(body.correo || '').trim().slice(0, 120)
      const telefono = String(body.telefono || '').trim().slice(0, 40)
      const producto = String(body.producto || '').trim().slice(0, 120)
      const volumen = String(body.volumen || '').trim().slice(0, 80)
      const mensaje = String(body.mensaje || '').trim().slice(0, 1500)

      if (!nombre || !correo || !mensaje) {
        return sendJson(res, 400, {
          error: 'Por favor completa nombre, correo y mensaje.',
        })
      }

      const inquiries = readInquiries()
      const record = {
        id: crypto.randomUUID(),
        fecha: new Date().toISOString(),
        nombre,
        empresa,
        correo,
        telefono,
        producto,
        volumen,
        mensaje,
        estado: 'Nuevo',
      }
      inquiries.unshift(record)
      saveInquiries(inquiries.slice(0, 200))
      return sendJson(res, 201, { ok: true, id: record.id })
    } catch {
      return sendJson(res, 400, { error: 'Solicitud inválida.' })
    }
  }

  if (urlPath === '/api/admin/login' && req.method === 'POST') {
    const lock = checkLockout(ip)
    if (lock.locked) {
      const mins = Math.ceil(lock.remainingMs / 60000)
      return sendJson(res, 429, {
        error: `Acceso bloqueado temporalmente por seguridad. Intenta nuevamente en ${mins} minuto(s).`,
        lockedUntilMs: lock.remainingMs,
      })
    }

    try {
      const body = await readJsonBody(req)
      const username = String(body.username || '').trim()
      const password = String(body.password || '')
      const masterPin = String(body.masterPin || '').trim()

      const auth = ensureAuthStore()
      const userOk = username.toLowerCase() === auth.username.toLowerCase()
      const passOk = verifySecret(password, auth.password)
      const pinOk = verifySecret(masterPin, auth.masterPin)

      if (!userOk || !passOk || !pinOk) {
        await new Promise((r) => setTimeout(r, 350))
        const rec = registerFailedAttempt(ip)
        appendAuditLog({
          action: 'LOGIN_FAILED',
          username: username || '(vacío)',
          ip,
          detail: `Intento fallido #${rec.count}${rec.lockedUntil ? ' (IP bloqueada 15 min)' : ''}`,
        })
        const remaining = Math.max(0, 5 - rec.count)
        return sendJson(res, 401, {
          error:
            remaining > 0
              ? `Credenciales de propietario inválidas. Te quedan ${remaining} intento(s) antes del bloqueo.`
              : 'Demasiados intentos fallidos. Acceso bloqueado por 15 minutos.',
        })
      }

      clearFailedAttempts(ip)
      const { session, cookie } = createSession(auth.username, ip, ua)
      appendAuditLog({
        action: 'LOGIN_SUCCESS',
        username: auth.username,
        ip,
        detail: 'Inicio de sesión verificado con contraseña + clave maestra.',
      })

      return sendJson(
        res,
        200,
        {
          authenticated: true,
          username: auth.username,
          csrfToken: session.csrfToken,
          mustRotateRecommended: Boolean(auth.mustRotateRecommended),
        },
        { 'Set-Cookie': cookie }
      )
    } catch {
      return sendJson(res, 400, { error: 'Formato de solicitud inválido.' })
    }
  }

  if (urlPath === '/api/admin/session' && req.method === 'GET') {
    const session = getEffectiveSession(req, ip)
    if (!session) {
      return sendJson(res, 200, { authenticated: false, securityPaused: false })
    }
    const auth = ensureAuthStore()
    return sendJson(res, 200, {
      authenticated: true,
      securityPaused: Boolean(session.pausedMode),
      username: session.username,
      csrfToken: session.csrfToken,
      mustRotateRecommended: Boolean(auth.mustRotateRecommended),
      activeSessions: listActiveSessions(),
      auditLogs: getAuditLogs(40),
    })
  }

  const session = getEffectiveSession(req, ip)
  if (!session) {
    return sendJson(res, 401, {
      error: 'Sesión expirada o no autorizada. Inicia sesión nuevamente.',
    })
  }

  const isMutation = ['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)
  if (isMutation && !verifyCsrf(req, session)) {
    appendAuditLog({
      action: 'CSRF_BLOCKED',
      username: session.username,
      ip,
      detail: `Bloqueada petición ${req.method} ${urlPath} sin token CSRF válido.`,
    })
    return sendJson(res, 403, { error: 'Token de seguridad CSRF inválido.' })
  }

  if (urlPath === '/api/admin/security/resume' && req.method === 'POST') {
    securityTemporarilyPaused = false
    const cookie = destroyAllSessions()
    appendAuditLog({
      action: 'SECURITY_RESUMED',
      username: session.username,
      ip,
      detail: 'Seguridad de doble factor reactivada manualmente por el propietario.',
    })
    return sendJson(res, 200, { ok: true }, { 'Set-Cookie': cookie })
  }

  if (urlPath === '/api/admin/logout' && req.method === 'POST') {
    const cookie = destroySession(session.rawSid)
    appendAuditLog({
      action: 'LOGOUT',
      username: session.username,
      ip,
      detail: 'Cierre de sesión manual.',
    })
    return sendJson(res, 200, { ok: true }, { 'Set-Cookie': cookie })
  }

  if (urlPath === '/api/admin/logout-all' && req.method === 'POST') {
    const cookie = destroyAllSessions()
    appendAuditLog({
      action: 'LOGOUT_ALL',
      username: session.username,
      ip,
      detail: 'Se cerraron todas las sesiones activas de administradores.',
    })
    return sendJson(res, 200, { ok: true }, { 'Set-Cookie': cookie })
  }

  if (urlPath === '/api/admin/content' && req.method === 'PUT') {
    try {
      const body = await readJsonBody(req)
      if (!body || typeof body !== 'object' || !body.content) {
        return sendJson(res, 400, { error: 'Contenido inválido.' })
      }
      fs.writeFileSync(
        CONTENT_FILE,
        JSON.stringify(body.content, null, 2),
        'utf8'
      )
      appendAuditLog({
        action: 'CONTENT_UPDATED',
        username: session.username,
        ip,
        detail: String(body.summary || 'Actualización de textos/imágenes del sitio.').slice(0, 160),
      })
      return sendJson(res, 200, { ok: true, savedAt: new Date().toISOString() })
    } catch {
      return sendJson(res, 400, { error: 'No se pudo guardar el contenido.' })
    }
  }

  if (urlPath === '/api/admin/content/reset' && req.method === 'POST') {
    if (fs.existsSync(CONTENT_FILE)) fs.unlinkSync(CONTENT_FILE)
    appendAuditLog({
      action: 'CONTENT_RESET',
      username: session.username,
      ip,
      detail: 'Se restauró el contenido oficial predeterminado.',
    })
    return sendJson(res, 200, { ok: true })
  }

  if (urlPath === '/api/admin/upload' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req)
      const mimeType = String(body.mimeType || '').toLowerCase()
      const rule = ALLOWED_UPLOADS[mimeType]
      if (!rule) {
        return sendJson(res, 400, {
          error: 'Formato no permitido. Solo PNG, JPG, WEBP, MP4 o WEBM.',
        })
      }

      const rawBase64 = String(body.dataBase64 || '').replace(/^data:[^;]+;base64,/, '')
      const buffer = Buffer.from(rawBase64, 'base64')
      if (buffer.length === 0 || buffer.length > rule.maxBytes) {
        return sendJson(res, 400, {
          error: `El archivo excede el tamaño máximo permitido (${Math.round(rule.maxBytes / (1024 * 1024))} MB).`,
        })
      }

      if (!validateMagicBytes(buffer, mimeType)) {
        return sendJson(res, 400, {
          error: 'El archivo no coincide con la firma binaria del formato declarado.',
        })
      }

      const safeName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${rule.ext}`
      const targetPublic = path.join(UPLOADS_DIR, safeName)
      fs.writeFileSync(targetPublic, buffer)

      const distUploads = path.join(DIST_DIR, 'uploads')
      if (fs.existsSync(DIST_DIR)) {
        if (!fs.existsSync(distUploads)) fs.mkdirSync(distUploads, { recursive: true })
        fs.writeFileSync(path.join(distUploads, safeName), buffer)
      }

      appendAuditLog({
        action: 'MEDIA_UPLOADED',
        username: session.username,
        ip,
        detail: `Archivo subido: ${safeName} (${Math.round(buffer.length / 1024)} KB, ${mimeType})`,
      })

      return sendJson(res, 201, {
        ok: true,
        url: `/uploads/${safeName}`,
        tipo: mimeType.startsWith('video/') ? 'video' : 'imagen',
        nombre: safeName,
      })
    } catch (err) {
      if (err?.message === 'PAYLOAD_TOO_LARGE') {
        return sendJson(res, 413, { error: 'El archivo supera el límite permitido.' })
      }
      return sendJson(res, 400, { error: 'Error al procesar el archivo subido.' })
    }
  }

  if (urlPath === '/api/admin/media' && req.method === 'GET') {
    return sendJson(res, 200, { items: listAvailableMedia() })
  }

  if (urlPath === '/api/admin/credentials' && req.method === 'PUT') {
    try {
      const body = await readJsonBody(req)
      const currentPassword = String(body.currentPassword || '')
      const currentMasterPin = String(body.currentMasterPin || '').trim()
      const newUsername = String(body.newUsername || '').trim()
      const newPassword = String(body.newPassword || '')
      const newMasterPin = String(body.newMasterPin || '').trim()

      const auth = ensureAuthStore()
      if (
        !verifySecret(currentPassword, auth.password) ||
        !verifySecret(currentMasterPin, auth.masterPin)
      ) {
        appendAuditLog({
          action: 'CREDENTIALS_CHANGE_DENIED',
          username: session.username,
          ip,
          detail: 'Intento de cambio de credenciales con contraseña o PIN actual incorrecto.',
        })
        return sendJson(res, 403, {
          error: 'La contraseña actual o la clave maestra PIN actual no coinciden.',
        })
      }

      if (newUsername && newUsername.length >= 4) {
        auth.username = newUsername
      }
      if (newPassword) {
        const weakMsg = validatePasswordStrength(newPassword)
        if (weakMsg) return sendJson(res, 400, { error: weakMsg })
        auth.password = hashSecret(newPassword)
      }
      if (newMasterPin) {
        if (!/^\d{6,10}$/.test(newMasterPin)) {
          return sendJson(res, 400, {
            error: 'La nueva clave maestra PIN debe contener entre 6 y 10 dígitos numéricos.',
          })
        }
        auth.masterPin = hashSecret(newMasterPin)
      }

      auth.mustRotateRecommended = false
      saveAuthStore(auth)
      appendAuditLog({
        action: 'CREDENTIALS_UPDATED',
        username: auth.username,
        ip,
        detail: 'Credenciales de propietario actualizadas de forma segura.',
      })
      return sendJson(res, 200, { ok: true, username: auth.username })
    } catch {
      return sendJson(res, 400, { error: 'Solicitud inválida.' })
    }
  }

  if (urlPath === '/api/admin/inquiries' && req.method === 'GET') {
    return sendJson(res, 200, { items: readInquiries() })
  }
  if (urlPath.startsWith('/api/admin/inquiries/') && req.method === 'DELETE') {
    const id = urlPath.replace('/api/admin/inquiries/', '')
    const remaining = readInquiries().filter((i) => i.id !== id)
    saveInquiries(remaining)
    return sendJson(res, 200, { ok: true })
  }

  if (urlPath === '/api/admin/ai/config' && req.method === 'GET') {
    return sendJson(res, 200, {
      config: getPublicAiConfig(),
      campaigns: readCampaigns(),
    })
  }

  if (urlPath === '/api/admin/ai/config' && req.method === 'PUT') {
    try {
      const body = await readJsonBody(req)
      const config = saveAiConfig({
        apiKey: body.apiKey,
        flashModel: body.flashModel,
        veoModel: body.veoModel,
        googleAccountEmail: body.googleAccountEmail,
        igUserId: body.igUserId,
        igAccessToken: body.igAccessToken,
        publicBaseUrl: body.publicBaseUrl,
      })
      appendAuditLog({
        action: 'AI_CONFIG_UPDATED',
        username: session.username,
        ip,
        detail: `Configuración Google AI / Instagram actualizada (Flash: ${config.flashModel}, IG: ${config.instagramConfigured ? 'conectado' : 'pendiente'}).`,
      })
      return sendJson(res, 200, { ok: true, config })
    } catch {
      return sendJson(res, 400, { error: 'No se pudo guardar la configuración de Google AI / Instagram.' })
    }
  }

  if (urlPath === '/api/admin/ai/config' && req.method === 'DELETE') {
    const config = clearAiApiKey()
    appendAuditLog({
      action: 'AI_KEY_REMOVED',
      username: session.username,
      ip,
      detail: 'API Key de Google Gemini eliminada de la bóveda del servidor.',
    })
    return sendJson(res, 200, { ok: true, config })
  }

  if (urlPath === '/api/admin/ai/generate-prompt' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req)
      const campaign = await generateInfluencerPrompt({
        ideaUsuario: String(body.ideaUsuario || body.ideaExtra || '').slice(0, 1500),
        referenceImages: Array.isArray(body.referenceImages) ? body.referenceImages.slice(0, 4) : [],
        incluirOtraPersona: Boolean(body.incluirOtraPersona),
        estiloAnimacion: Boolean(body.estiloAnimacion),
        modoBorrador: Boolean(body.modoBorrador),
      })
      appendAuditLog({
        action: 'AI_PROMPT_GENERATED',
        username: session.username,
        ip,
        detail: `Prompt Influencer IA creado (${campaign.sourceModel}) con ${campaign.referenceImages?.length || 0} imagen(es) de referencia.`,
      })
      return sendJson(res, 200, { ok: true, campaign })
    } catch (err) {
      return sendJson(res, 400, {
        error: err?.message || 'Error al generar el prompt con Google Gemini Flash.',
      })
    }
  }

  if (urlPath === '/api/admin/ai/generate-video' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req)
      const prompt = String(body.prompt || '').trim()
      if (!prompt) {
        return sendJson(res, 400, { error: 'Se requiere un prompt para generar el video Reel.' })
      }
      const result = await startVeoVideoGeneration({
        campaignId: body.campaignId,
        prompt,
        referenceImageUrl: String(body.referenceImageUrl || ''),
        durationSeconds: body.durationSeconds || 8,
      })
      appendAuditLog({
        action: 'AI_REEL_STARTED',
        username: session.username,
        ip,
        detail: `Generación de Reel 9:16 iniciada en ${result.model}.`,
      })
      return sendJson(res, 200, { ok: true, ...result })
    } catch (err) {
      return sendJson(res, 400, {
        error: err?.message || 'No se pudo iniciar la generación de video con Google Veo.',
      })
    }
  }

  if (urlPath === '/api/admin/ai/video-status' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req)
      const result = await checkVeoOperationStatus({
        operationName: body.operationName,
        campaignId: body.campaignId,
      })
      if (result.done && result.url) {
        appendAuditLog({
          action: 'AI_REEL_COMPLETED',
          username: session.username,
          ip,
          detail: `Reel 9:16 descargado y guardado en ${result.url}.`,
        })
      }
      return sendJson(res, 200, { ok: true, ...result })
    } catch (err) {
      return sendJson(res, 400, {
        error: err?.message || 'Error consultando el estado del video en Google Veo.',
      })
    }
  }

  if (urlPath === '/api/admin/ai/publish-instagram' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req)
      const proto = req.headers['x-forwarded-proto'] || (req.headers['cf-ray'] ? 'https' : 'http')
      const origin = `${proto}://${req.headers.host || `localhost:${PORT}`}`
      const result = await publishReelToInstagram({
        campaignId: body.campaignId,
        videoUrl: body.videoUrl,
        caption: body.caption,
        requestOrigin: origin,
      })
      appendAuditLog({
        action: 'AI_REEL_PUBLISHED_INSTAGRAM',
        username: session.username,
        ip,
        detail: `Reel publicado en Instagram (mediaId: ${result.mediaId}).`,
      })
      return sendJson(res, 200, { ok: true, instagram: result })
    } catch (err) {
      return sendJson(res, 400, {
        error: err?.message || 'Error publicando el Reel en Instagram.',
      })
    }
  }

  if (urlPath.startsWith('/api/admin/ai/campaigns/') && req.method === 'DELETE') {
    const id = urlPath.replace('/api/admin/ai/campaigns/', '')
    const items = deleteCampaign(id)
    return sendJson(res, 200, { ok: true, campaigns: items })
  }

  return sendJson(res, 404, { error: 'Endpoint no encontrado.' })
}

function resolveStaticFile(urlPath) {
  const clean = decodeURIComponent(urlPath).replace(/^\/+/, '')

  if (clean.startsWith('uploads/') || clean.startsWith('media/') || clean.startsWith('logos/')) {
    const publicCandidate = path.resolve(PUBLIC_DIR, clean)
    if (
      publicCandidate.startsWith(PUBLIC_DIR) &&
      fs.existsSync(publicCandidate) &&
      fs.statSync(publicCandidate).isFile()
    ) {
      return publicCandidate
    }
  }

  if (fs.existsSync(DIST_DIR)) {
    const distCandidate = path.resolve(DIST_DIR, clean || 'index.html')
    if (
      distCandidate.startsWith(DIST_DIR) &&
      fs.existsSync(distCandidate) &&
      fs.statSync(distCandidate).isFile()
    ) {
      return distCandidate
    }
    const fallback = path.join(DIST_DIR, 'index.html')
    if (fs.existsSync(fallback)) return fallback
  }

  return null
}

ensureDirectories()

const server = http.createServer(async (req, res) => {
  try {
    const parsedUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`)
    const urlPath = parsedUrl.pathname

    if (urlPath === '/sitemap.xml' && (req.method === 'GET' || req.method === 'HEAD')) {
      const proto = req.headers['x-forwarded-proto'] || (req.headers['cf-ray'] ? 'https' : 'http')
      const host = req.headers.host || `localhost:${PORT}`
      const base = `${proto}://${host}`
      const today = new Date().toISOString().slice(0, 10)
      const routes = [
        { path: '/', priority: '1.0', freq: 'weekly' },
        { path: '/sobre-nosotros', priority: '0.8', freq: 'monthly' },
        { path: '/contacto', priority: '0.8', freq: 'monthly' },
        { path: '/productos/pp-natural', priority: '0.9', freq: 'weekly' },
        { path: '/productos/pp-colores', priority: '0.9', freq: 'weekly' },
        { path: '/productos/pp-negro', priority: '0.9', freq: 'weekly' },
        { path: '/productos/pead-natural', priority: '0.9', freq: 'weekly' },
        { path: '/productos/pead-blanco', priority: '0.9', freq: 'weekly' },
        { path: '/productos/pead-negro', priority: '0.9', freq: 'weekly' },
        { path: '/productos/servicio-procesamiento', priority: '0.9', freq: 'weekly' },
        { path: '/productos/soporte-residuos', priority: '0.9', freq: 'weekly' },
      ]
      const xml =
        `<?xml version="1.0" encoding="UTF-8"?>\n` +
        `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
        routes
          .map(
            (r) =>
              `  <url>\n    <loc>${base}${r.path}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${r.freq}</changefreq>\n    <priority>${r.priority}</priority>\n  </url>`
          )
          .join('\n') +
        `\n</urlset>\n`
      setSecurityHeaders(res, false)
      res.writeHead(200, {
        'Content-Type': 'application/xml; charset=utf-8',
        'Content-Length': Buffer.byteLength(xml),
      })
      res.end(req.method === 'HEAD' ? undefined : xml)
      return
    }

    if (urlPath === '/robots.txt' && (req.method === 'GET' || req.method === 'HEAD')) {
      const proto = req.headers['x-forwarded-proto'] || (req.headers['cf-ray'] ? 'https' : 'http')
      const host = req.headers.host || `localhost:${PORT}`
      const txt = `User-agent: *\nAllow: /\nDisallow: /admin-jamplast\nDisallow: /api/\n\nSitemap: ${proto}://${host}/sitemap.xml\n`
      setSecurityHeaders(res, false)
      res.writeHead(200, {
        'Content-Type': 'text/plain; charset=utf-8',
        'Content-Length': Buffer.byteLength(txt),
      })
      res.end(req.method === 'HEAD' ? undefined : txt)
      return
    }

    if (urlPath.startsWith('/api/')) {
      await handleApi(req, res, urlPath)
      return
    }

    const staticFile = resolveStaticFile(urlPath)
    if (staticFile) {
      serveFileWithRange(req, res, staticFile)
      return
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end('Archivo no encontrado. Ejecuta npm run build para compilar la interfaz.')
  } catch (err) {
    console.error('[Jamplast Server Error]', err)
    if (!res.headersSent) {
      sendJson(res, 500, { error: 'Error interno del servidor.' })
    }
  }
})

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[Jamplast SAS] Servidor seguro activo en http://localhost:${PORT}`)
})
