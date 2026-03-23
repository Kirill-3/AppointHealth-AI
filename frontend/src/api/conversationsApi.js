const API_BASE = 'http://localhost:8000'

const jsonOrThrow = async (res, label) => {
  if (!res.ok) {
    let detail = ''
    try {
      detail = await res.text()
    } catch {
    }
    throw new Error(`${label} failed: ${res.status}${detail ? ` - ${detail}` : ''}`)
  }
  return res.json()
}

export async function fetchConversations() {
  const res = await fetch(`${API_BASE}/api/conversations/`, { credentials: 'include' })
  return jsonOrThrow(res, 'Fetch conversations')
}

export async function fetchConversationStars() {
  const res = await fetch(`${API_BASE}/api/conversations/conversation-stars/`, { credentials: 'include' })
  if (!res.ok) return { starred_ids: [] } // treat unauthenticated as none starred
  return res.json()
}

export async function setConversationStar(conversationId, starred) {
  const res = await fetch(
    `${API_BASE}/api/conversations/conversation-stars/${encodeURIComponent(conversationId)}/`,
    {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ starred }),
    }
  )
  return jsonOrThrow(res, 'Update star')
}