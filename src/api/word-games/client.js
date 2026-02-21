import { getWordGameBaseUrl } from './config'

function buildUrl(baseUrl, path) {
  if (!path) return baseUrl
  if (typeof path !== 'string') return path

  const cleanPath = path.startsWith('/') ? path.slice(1) : path
  return new URL(cleanPath, `${baseUrl}/`).toString()
}

async function parseJsonSafely(res) {
  const isJson = (res.headers.get('content-type') || '').includes('application/json')
  return isJson ? await res.json().catch(() => null) : null
}

async function requestJson(url, { method = 'GET', token, body, headers: extraHeaders, signal } = {}) {
  const headers = { Accept: 'application/json', ...(extraHeaders || {}) }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(url, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  })

  const payload = await parseJsonSafely(res)

  if (!res.ok) {
    const message = payload?.error || payload?.message || payload?.detail || `Request failed (${res.status})`
    const error = new Error(message)
    error.status = res.status
    error.payload = payload
    throw error
  }

  return payload
}

export function createWordGameClient(gameKey) {
  const resolveBaseUrl = () => getWordGameBaseUrl(gameKey)

  return {
    get baseUrl() {
      return resolveBaseUrl()
    },
    getJson: (path, opts) => requestJson(buildUrl(resolveBaseUrl(), path), { ...(opts || {}), method: 'GET' }),
    postJson: (path, body, opts) =>
      requestJson(buildUrl(resolveBaseUrl(), path), { ...(opts || {}), method: 'POST', body }),
    putJson: (path, body, opts) => requestJson(buildUrl(resolveBaseUrl(), path), { ...(opts || {}), method: 'PUT', body }),
    patchJson: (path, body, opts) =>
      requestJson(buildUrl(resolveBaseUrl(), path), { ...(opts || {}), method: 'PATCH', body }),
    deleteJson: (path, opts) => requestJson(buildUrl(resolveBaseUrl(), path), { ...(opts || {}), method: 'DELETE' }),
  }
}
