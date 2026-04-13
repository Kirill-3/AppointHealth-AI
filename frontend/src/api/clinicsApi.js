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

export async function fetchClinics() {
  const res = await fetch(`${API_BASE}/api/clinic-info/admin/clinics/`, {
    credentials: 'include',
  })
  return jsonOrThrow(res, 'Fetch clinics')
}