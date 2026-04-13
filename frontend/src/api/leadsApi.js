const API_BASE = 'http://localhost:8000/api';

const jsonOrThrow = async (res, label) => {
  if (res.status === 401) {
    throw { status: 401, message: 'Authentication required.' };
  }
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`${label} failed: ${res.status} ${detail}`);
  }
  return res.json();
};

export async function fetchLeads(clinicId) {
  const qs = new URLSearchParams()
  if (clinicId) qs.set('clinic_id', String(clinicId))

  const res = await fetch(`${API_BASE}/api/leads/?${qs.toString()}`, {
    credentials: 'include',
  })

  if (!res.ok) {
    const error = new Error('Failed to fetch leads')
    error.status = res.status
    throw error
  }

  return res.json()
}