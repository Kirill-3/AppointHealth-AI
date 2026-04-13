// Session cookies require credentials; align base URL with conversationsApi / AuthContext.
const API_BASE = 'http://localhost:8000/api'

async function toJsonOrThrow(res, fallbackMessage) {
  if (res.status === 401) {
    const err = new Error('Authentication required.')
    err.status = 401
    throw err
  }
  if (res.ok) {
    return res.json();
  }
  const text = await res.text().catch(() => '')
  throw new Error(text || fallbackMessage || `Request failed (${res.status})`)
}

export async function fetchConversationDetail(conversationId, clinicId) {
  const qs = new URLSearchParams()
  if (clinicId) qs.set('clinic_id', clinicId)
  const res = await fetch(`${API_BASE}/api/conversations/${conversationId}/?${qs.toString()}`, {
    credentials: 'include',
  })
  return toJsonOrThrow(res, 'Conversation not found')
}

export async function patchConversation(conversationId, data, clinicId) {
  const qs = new URLSearchParams()
  if (clinicId) qs.set('clinic_id', clinicId)
  
    const res = await fetch(`${API_BASE}/api/conversations/${conversationId}/?${qs.toString()}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include',
  })
  return toJsonOrThrow(res, 'Failed to update conversation')
}

export async function sendConversationMessage(conversationId, payload) {
  const res = await fetch(`${API_BASE}/conversations/${conversationId}/send-message/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    credentials: 'include',
  })
  return toJsonOrThrow(res, 'Failed to send message')
}

export async function patchPatientDetails(conversationId, payload) {
  const res = await fetch(`${API_BASE}/conversations/${conversationId}/patient/`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    credentials: 'include',
  })
  return toJsonOrThrow(res, 'Failed to update patient details')
}