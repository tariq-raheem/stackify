const DEFAULT_BASE_URL =
  'https://prod-main-api-704464-00tre1p1erm.compute.instacloud-edge.com/api/v1'

const AUTH_STORAGE_KEY = 'stackify_freeapi_auth_v1'
const BASE_URL_STORAGE_KEY = 'stackify_freeapi_base_url_v1'

export class FreeApiError extends Error {
  constructor(message, statusCode = 500, data = null) {
    super(message)
    this.name = 'FreeApiError'
    this.statusCode = statusCode
    this.data = data
  }
}

export function getFreeApiBaseUrl() {
  if (typeof window !== 'undefined') {
    const stored = window.localStorage.getItem(BASE_URL_STORAGE_KEY)
    if (stored && stored.trim()) return stored.trim().replace(/\/+$/, '')
  }
  const envUrl = import.meta.env?.VITE_FREEAPI_BASE_URL
  return (envUrl || DEFAULT_BASE_URL).replace(/\/+$/, '')
}

export function setFreeApiBaseUrl(url) {
  if (typeof window === 'undefined') return
  const cleaned = (url || '').trim().replace(/\/+$/, '')
  if (cleaned) {
    window.localStorage.setItem(BASE_URL_STORAGE_KEY, cleaned)
  } else {
    window.localStorage.removeItem(BASE_URL_STORAGE_KEY)
  }
}

export function readStoredAuth() {
  if (typeof window === 'undefined') return { accessToken: null, refreshToken: null, user: null }
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY)
    if (!raw) return { accessToken: null, refreshToken: null, user: null }
    const parsed = JSON.parse(raw)
    return {
      accessToken: parsed?.accessToken || null,
      refreshToken: parsed?.refreshToken || null,
      user: parsed?.user || null,
    }
  } catch {
    return { accessToken: null, refreshToken: null, user: null }
  }
}

export function writeStoredAuth(auth) {
  if (typeof window === 'undefined') return
  try {
    if (!auth?.accessToken) {
      window.localStorage.removeItem(AUTH_STORAGE_KEY)
    } else {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth))
    }
  } catch {
    // Ignore storage quota errors
  }
}

let refreshPromise = null

async function attemptTokenRefresh() {
  if (refreshPromise) return refreshPromise

  refreshPromise = (async () => {
    const stored = readStoredAuth()
    if (!stored.refreshToken) return null

    const response = await fetch(`${getFreeApiBaseUrl()}/users/refresh-token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: stored.refreshToken }),
    })

    if (!response.ok) {
      writeStoredAuth(null)
      return null
    }

    const payload = await response.json()
    const nextTokens = payload?.data
    if (!nextTokens?.accessToken) {
      writeStoredAuth(null)
      return null
    }

    const updated = {
      ...stored,
      accessToken: nextTokens.accessToken,
      refreshToken: nextTokens.refreshToken || stored.refreshToken,
    }
    writeStoredAuth(updated)
    return updated.accessToken
  })().finally(() => {
    refreshPromise = null
  })

  return refreshPromise
}

export async function freeApiRequest(path, options = {}) {
  const {
    method = 'GET',
    body,
    query,
    headers = {},
    auth = true,
    retryOnAuthError = true,
    signal,
  } = options

  const url = new URL(`${getFreeApiBaseUrl()}${path.startsWith('/') ? path : `/${path}`}`)
  if (query && typeof query === 'object') {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value))
      }
    })
  }

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData
  const requestHeaders = { ...headers }

  if (!isFormData && body !== undefined && !requestHeaders['Content-Type']) {
    requestHeaders['Content-Type'] = 'application/json'
  }

  if (auth) {
    const { accessToken } = readStoredAuth()
    if (accessToken && !requestHeaders.Authorization) {
      requestHeaders.Authorization = `Bearer ${accessToken}`
    }
  }

  const response = await fetch(url.toString(), {
    method,
    headers: requestHeaders,
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
    signal,
  })

  if (response.status === 401 && auth && retryOnAuthError) {
    const newToken = await attemptTokenRefresh()
    if (newToken) {
      return freeApiRequest(path, {
        ...options,
        headers: { ...headers, Authorization: `Bearer ${newToken}` },
        retryOnAuthError: false,
      })
    }
  }

  const text = await response.text()
  let parsed = null
  try {
    parsed = text ? JSON.parse(text) : null
  } catch {
    parsed = { message: text }
  }

  if (!response.ok || parsed?.success === false) {
    throw new FreeApiError(
      parsed?.message || `Request failed (${response.status})`,
      parsed?.statusCode || response.status,
      parsed?.errors || parsed?.data || null,
    )
  }

  return parsed
}
