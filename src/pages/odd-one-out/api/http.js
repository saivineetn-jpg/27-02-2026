const DEFAULT_TIMEOUT_MS = 15000;

export class ApiError extends Error {
  constructor(message, { status, payload } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
  }
}

function withTimeout(promise, timeoutMs) {
  let timeoutId;
  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => reject(new ApiError('Request timeout')), timeoutMs);
  });

  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timeoutId));
}

export async function requestJson(path, { method = 'GET', body, baseUrl, timeoutMs } = {}) {
  const apiBase = (
    baseUrl ??
    (import.meta.env.DEV
      ? ''
      : (import.meta.env.VITE_ODDONEOUT_API_BASE_URL ??
          import.meta.env.VITE_ODDONEOUT_API_PROXY_TARGET ??
          import.meta.env.VITE_API_BASE_URL ??
          ''))
  ).replace(/\/$/, '');
  const url = apiBase ? `${apiBase}${path}` : path;

  const init = {
    method,
    headers: {
      Accept: 'application/json',
    },
  };

  if (body !== undefined) {
    init.headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(body);
  }

  const resp = await withTimeout(fetch(url, init), timeoutMs ?? DEFAULT_TIMEOUT_MS);

  let payload;
  const contentType = resp.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = await resp.json();
  } else {
    payload = await resp.text();
  }

  if (!resp.ok) {
    const message =
      typeof payload === 'object' && payload && payload.detail ? payload.detail : `HTTP ${resp.status}`;
    throw new ApiError(message, { status: resp.status, payload });
  }

  return payload;
}
