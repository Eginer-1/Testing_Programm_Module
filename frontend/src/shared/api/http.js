const API_BASE_URL = 'http://localhost:3000/api'

function toErrorMessage(payload, fallback) {
  if (payload && typeof payload === 'object' && 'message' in payload) {
    return payload.message
  }
  return fallback
}

export async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  })

  const isJson = response.headers.get('content-type')?.includes('application/json')
  const payload = isJson ? await response.json() : null

  if (!response.ok) {
    throw new Error(toErrorMessage(payload, 'Request failed'))
  }
  return payload
}
