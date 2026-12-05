const API_BASE = '/api'
const STAFF_BASE = `${API_BASE}/c3RhZmY`

async function request(path, { method = 'GET', body, token, formData } = {}) {
  const headers = {}
  if (token) headers.Authorization = `Bearer ${token}`
  if (formData) {
    // let the browser set the multipart boundary
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  const res = await fetch(path, {
    method,
    headers,
    body: formData ?? (body !== undefined ? JSON.stringify(body) : undefined),
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`)
  }
  return data
}

export const staffAuthApi = {
  register: (payload) =>
    request(`${STAFF_BASE}/auth/register`, { method: 'POST', body: payload }),
  login: (payload) =>
    request(`${STAFF_BASE}/auth/login`, { method: 'POST', body: payload }),
}
