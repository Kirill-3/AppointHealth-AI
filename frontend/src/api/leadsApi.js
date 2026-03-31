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

export async function fetchLeads() {
  const res = await fetch(`${API_BASE}/leads/`, { credentials: 'include' });
  return jsonOrThrow(res, 'Fetch leads');
}