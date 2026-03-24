const API_BASE = 'http://127.0.0.1:8000/api'

async function toJsonOrThrow(res, fallbackMessage) {
  if (res.ok) return res.json()
  const text = await res.text().catch(() => '')
  throw new Error(text || fallbackMessage || `Request failed (${res.status})`)
}

export async function fetchConversationDetail(conversationId) {
  const res = await fetch(`${API_BASE}/conversations/${conversationId}/messages/`)
  return toJsonOrThrow(res, 'Conversation not found')
}

export async function patchConversation(conversationId, payload) {
  const res = await fetch(`${API_BASE}/conversations/${conversationId}/`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return toJsonOrThrow(res, 'Failed to update conversation')
}

export async function sendConversationMessage(conversationId, payload) {
  const res = await fetch(`${API_BASE}/conversations/${conversationId}/send-message/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return toJsonOrThrow(res, 'Failed to send message')
}