import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data')
const AUTH_FILE = path.join(DATA_DIR, 'auth.json')
const SECRET_FILE = path.join(DATA_DIR, 'session.key')
const AUDIT_FILE = path.join(DATA_DIR, 'audit.json')

const DEFAULT_OWNER_USERNAME = 'admin.jamplast'
const DEFAULT_OWNER_PASSWORD = 'Jamplast#2026!Secure'
const DEFAULT_MASTER_PIN = '852041'

const SESSION_COOKIE_NAME = 'jamplast_owner_sid'
const SESSION_TTL_MS = 4 * 60 * 60 * 1000
const SESSION_IDLE_MS = 30 * 60 * 1000
const MAX_FAILED_ATTEMPTS = 5
const LOCKOUT_MS = 15 * 60 * 1000

const activeSessions = new Map()
const failedAttempts = new Map()

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true })
  }
}

export function hashSecret(value, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(String(value), salt, 64, {
    N: 16384,
    r: 8,
    p: 1,
  })
  return {
    salt,
    hash: derived.toString('hex'),
  }
}

export function verifySecret(value, record) {
  if (!record || !record.salt || !record.hash) return false
  try {
    const candidate = crypto.scryptSync(String(value), record.salt, 64, {
      N: 16384,
      r: 8,
      p: 1,
    })
    const expected = Buffer.from(record.hash, 'hex')
    if (candidate.length !== expected.length) return false
    return crypto.timingSafeEqual(candidate, expected)
  } catch {
    return false
  }
}

function getSigningSecret() {
  ensureDataDir()
  if (fs.existsSync(SECRET_FILE)) {
    return fs.readFileSync(SECRET_FILE, 'utf8').trim()
  }
  const secret = crypto.randomBytes(48).toString('hex')
  fs.writeFileSync(SECRET_FILE, secret, { encoding: 'utf8', mode: 0o600 })
  return secret
}

export function ensureAuthStore() {
  ensureDataDir()
  if (!fs.existsSync(AUTH_FILE)) {
    const initialAuth = {
      username: DEFAULT_OWNER_USERNAME,
      password: hashSecret(DEFAULT_OWNER_PASSWORD),
      masterPin: hashSecret(DEFAULT_MASTER_PIN),
      mustRotateRecommended: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    fs.writeFileSync(AUTH_FILE, JSON.stringify(initialAuth, null, 2), {
      encoding: 'utf8',
      mode: 0o600,
    })
  }
  return JSON.parse(fs.readFileSync(AUTH_FILE, 'utf8'))
}

export function saveAuthStore(data) {
  ensureDataDir()
  data.updatedAt = new Date().toISOString()
  fs.writeFileSync(AUTH_FILE, JSON.stringify(data, null, 2), {
    encoding: 'utf8',
    mode: 0o600,
  })
}

export function appendAuditLog(entry) {
  ensureDataDir()
  let logs = []
  try {
    if (fs.existsSync(AUDIT_FILE)) {
      logs = JSON.parse(fs.readFileSync(AUDIT_FILE, 'utf8'))
      if (!Array.isArray(logs)) logs = []
    }
  } catch {
    logs = []
  }
  logs.unshift({
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    ...entry,
  })
  if (logs.length > 150) logs = logs.slice(0, 150)
  fs.writeFileSync(AUDIT_FILE, JSON.stringify(logs, null, 2), 'utf8')
}

export function getAuditLogs(limit = 50) {
  ensureDataDir()
  try {
    if (!fs.existsSync(AUDIT_FILE)) return []
    const logs = JSON.parse(fs.readFileSync(AUDIT_FILE, 'utf8'))
    return Array.isArray(logs) ? logs.slice(0, limit) : []
  } catch {
    return []
  }
}

export function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for']
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim()
  }
  return req.socket?.remoteAddress || 'unknown'
}

export function checkLockout(ip) {
  const now = Date.now()
  const rec = failedAttempts.get(ip)
  if (!rec) return { locked: false, remainingMs: 0, attempts: 0 }
  if (rec.lockedUntil && rec.lockedUntil > now) {
    return {
      locked: true,
      remainingMs: rec.lockedUntil - now,
      attempts: rec.count,
    }
  }
  if (rec.lockedUntil && rec.lockedUntil <= now) {
    failedAttempts.delete(ip)
    return { locked: false, remainingMs: 0, attempts: 0 }
  }
  return { locked: false, remainingMs: 0, attempts: rec.count }
}

export function registerFailedAttempt(ip) {
  const now = Date.now()
  const rec = failedAttempts.get(ip) || { count: 0, lockedUntil: 0 }
  rec.count += 1
  if (rec.count >= MAX_FAILED_ATTEMPTS) {
    rec.lockedUntil = now + LOCKOUT_MS
  }
  failedAttempts.set(ip, rec)
  return rec
}

export function clearFailedAttempts(ip) {
  failedAttempts.delete(ip)
}

function signToken(rawSid) {
  const secret = getSigningSecret()
  const sig = crypto.createHmac('sha256', secret).update(rawSid).digest('hex')
  return `${rawSid}.${sig}`
}

function verifySignedToken(cookieValue) {
  if (!cookieValue || typeof cookieValue !== 'string') return null
  const parts = cookieValue.split('.')
  if (parts.length !== 2) return null
  const [rawSid, sig] = parts
  if (!rawSid || !sig) return null
  const secret = getSigningSecret()
  const expected = crypto.createHmac('sha256', secret).update(rawSid).digest('hex')
  try {
    const a = Buffer.from(sig, 'hex')
    const b = Buffer.from(expected, 'hex')
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null
    return rawSid
  } catch {
    return null
  }
}

export function parseCookies(req) {
  const header = req.headers.cookie || ''
  const map = {}
  for (const part of header.split(';')) {
    const idx = part.indexOf('=')
    if (idx > 0) {
      const k = part.slice(0, idx).trim()
      const v = part.slice(idx + 1).trim()
      map[k] = decodeURIComponent(v)
    }
  }
  return map
}

export function createSession(username, ip, userAgent) {
  const rawSid = crypto.randomBytes(32).toString('hex')
  const csrfToken = crypto.randomBytes(24).toString('hex')
  const now = Date.now()
  const session = {
    rawSid,
    username,
    csrfToken,
    ip,
    userAgent: String(userAgent || '').slice(0, 120),
    createdAt: now,
    lastActivity: now,
    expiresAt: now + SESSION_TTL_MS,
  }
  activeSessions.set(rawSid, session)
  const signed = signToken(rawSid)
  const cookie = `${SESSION_COOKIE_NAME}=${encodeURIComponent(signed)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`
  return { session, cookie }
}

export function getSessionFromRequest(req) {
  const cookies = parseCookies(req)
  const token = cookies[SESSION_COOKIE_NAME]
  const rawSid = verifySignedToken(token)
  if (!rawSid) return null
  const session = activeSessions.get(rawSid)
  if (!session) return null

  const now = Date.now()
  if (now > session.expiresAt || now - session.lastActivity > SESSION_IDLE_MS) {
    activeSessions.delete(rawSid)
    return null
  }
  session.lastActivity = now
  return session
}

export function verifyCsrf(req, session) {
  if (!session) return false
  const headerToken = req.headers['x-csrf-token']
  if (typeof headerToken !== 'string' || !headerToken) return false
  try {
    const a = Buffer.from(headerToken, 'utf8')
    const b = Buffer.from(session.csrfToken, 'utf8')
    return a.length === b.length && crypto.timingSafeEqual(a, b)
  } catch {
    return false
  }
}

export function destroySession(rawSid) {
  if (rawSid) activeSessions.delete(rawSid)
  return `${SESSION_COOKIE_NAME}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0`
}

export function destroyAllSessions() {
  activeSessions.clear()
  return `${SESSION_COOKIE_NAME}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0`
}

export function listActiveSessions() {
  const now = Date.now()
  const result = []
  for (const [sid, s] of activeSessions.entries()) {
    if (now > s.expiresAt || now - s.lastActivity > SESSION_IDLE_MS) {
      activeSessions.delete(sid)
      continue
    }
    result.push({
      idPrefix: sid.slice(0, 8),
      username: s.username,
      ip: s.ip,
      userAgent: s.userAgent,
      createdAt: new Date(s.createdAt).toISOString(),
      lastActivity: new Date(s.lastActivity).toISOString(),
      expiresAt: new Date(s.expiresAt).toISOString(),
    })
  }
  return result
}

export function validatePasswordStrength(password) {
  if (typeof password !== 'string' || password.length < 10) {
    return 'La contraseña debe tener al menos 10 caracteres.'
  }
  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Debe incluir mayúsculas, minúsculas y al menos un número.'
  }
  return null
}
