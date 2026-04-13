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

export async function fetchConversations(clinicId = '') {
  
  const qs = new URLSearchParams()
  if (clinicId) qs.set('clinic_id', String(clinicId))

  const url = `${API_BASE}/api/conversations/${qs.toString() ? `?${qs.toString()}` : ''}`

  const res = await fetch(url, { credentials: 'include' })
  return jsonOrThrow(res, 'Fetch conversations')
}

export async function fetchConversationStars(clinicId = '') {

  const qs = new URLSearchParams()
  if (clinicId) qs.set('clinic_id', String(clinicId))

  const url = `${API_BASE}/api/conversations/conversation-stars/${qs.toString() ? `?${qs.toString()}` : ''}`

  const res = await fetch(url, { credentials: 'include' })
  if (!res.ok) return { starred_ids: [] } 
  return res.json()
}

export async function setConversationStar(conversationId, starred, clinicId = '') {
  const qs = new URLSearchParams()
  if (clinicId) qs.set('clinic_id', String(clinicId))

  const url = `${API_BASE}/api/conversations/conversation-stars/${encodeURIComponent(conversationId)}/${qs.toString() ? `?${qs.toString()}` : ''}`

  const res = await fetch(url, {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ starred }),
    }
  )
  return jsonOrThrow(res, 'Update star')
}