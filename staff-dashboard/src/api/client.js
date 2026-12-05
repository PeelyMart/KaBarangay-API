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

export const announcementsApi = {
  list: (token) => request(`${STAFF_BASE}/announcements`, { token }),
  create: (payload, token) =>
    request(`${STAFF_BASE}/announcements`, { method: 'POST', body: payload, token }),
  update: (id, payload, token) =>
    request(`${STAFF_BASE}/announcements/${id}`, { method: 'PATCH', body: payload, token }),
  remove: (id, token) =>
    request(`${STAFF_BASE}/announcements/${id}`, { method: 'DELETE', token }),
}

export const complaintsApi = {
  listAll: (token) => request(`${STAFF_BASE}/complaints`, { token }),
  update: (id, payload, token) =>
    request(`${STAFF_BASE}/complaints/${id}`, { method: 'PATCH', body: payload, token }),
  remove: (id, token) =>
    request(`${STAFF_BASE}/complaints/${id}`, { method: 'DELETE', token }),
}

export const equipmentRequestsApi = {
  listAll: (token) => request(`${STAFF_BASE}/equipment-requests`, { token }),
  update: (id, payload, token) =>
    request(`${STAFF_BASE}/equipment-requests/${id}`, { method: 'PATCH', body: payload, token }),
  remove: (id, token) =>
    request(`${STAFF_BASE}/equipment-requests/${id}`, { method: 'DELETE', token }),
}

export const documentRequestsApi = {
  listAll: (token) => request(`${STAFF_BASE}/document-requests`, { token }),
  update: (id, payload, token) =>
    request(`${STAFF_BASE}/document-requests/${id}`, { method: 'PATCH', body: payload, token }),
  remove: (id, token) =>
    request(`${STAFF_BASE}/document-requests/${id}`, { method: 'DELETE', token }),
}

export const citizensApi = {
  listAll: (token) => request(`${STAFF_BASE}/citizens`, { token }),
  getOne: (id, token) => request(`${STAFF_BASE}/citizens/${id}`, { token }),
  update: (id, payload, token) =>
    request(`${STAFF_BASE}/citizens/${id}`, { method: 'PATCH', body: payload, token }),
}
