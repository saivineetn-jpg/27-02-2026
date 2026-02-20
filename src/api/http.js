function isDevRuntime() {
  return (
    Boolean(import.meta?.env?.DEV)
    || (typeof window !== 'undefined'
      && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'))
  )
}

function resolveUrl(path) {
  if (typeof path !== 'string' || !path) return path
  if (/^https?:\/\//i.test(path)) return path

  const isDev = isDevRuntime()
  if (isDev) return path

  const baseUrl = import.meta?.env?.VITE_QUIZ_API_BASE_URL
  if (!baseUrl) {
    throw new Error('VITE_QUIZ_API_BASE_URL is required in production builds')
  }

  return new URL(path, baseUrl.replace(/\/$/, '') + '/').toString()
}

async function parseJsonSafely(res) {
  const isJson = (res.headers.get('content-type') || '').includes('application/json')
  return isJson ? await res.json().catch(() => null) : null
}

export async function httpJson(path, { method = 'GET', token, body, headers: extraHeaders, signal } = {}) {
  const headers = { Accept: 'application/json', ...(extraHeaders || {}) }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(resolveUrl(path), {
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

export async function httpForm(path, { method = 'POST', token, formData, headers: extraHeaders, signal } = {}) {
  const headers = { Accept: 'application/json', ...(extraHeaders || {}) }
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(resolveUrl(path), {
    method,
    headers,
    body: formData,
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
