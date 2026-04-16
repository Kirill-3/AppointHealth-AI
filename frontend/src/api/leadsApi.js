const API_BASE = 'http://localhost:8000/api';

const jsonOrThrow = async (res, label) => {
  if (res.status === 401) {
    const err = new Error('Authentication required.')
    err.status = 401
    throw err
  }
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    const err = new Error(`${label} failed: ${res.status}${detail ? ` ${detail}` : ''}`)
    err.status = res.status
    throw err
  }
  return res.json();
};

export async function fetchLeads(clinicId = '') {
  const qs = new URLSearchParams()
  if(clinicId) {
    qs.set('clinic_id', String(clinicId))
  }

  const res = await fetch(`${API_BASE}/leads/${qs.toString() ? `?${qs.toString()}` : ''}`, { credentials: 'include' })
  return jsonOrThrow(res, 'Fetch leads')
}