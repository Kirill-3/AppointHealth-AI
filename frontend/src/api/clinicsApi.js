export async function fetchClinics() {
  const response = await fetch('http://127.0.0.1:8000/api/clinic-info/clinics/', {
    credentials: 'include',
  })

  const data = await response.json().catch(() => [])

  if (!response.ok) {
    throw new Error('Unable to load clinics.')
  }

  return data
}

export async function fetchClinicDetails(clinicId) {
  const response = await fetch(`http://127.0.0.1:8000/api/clinic-info/clinics/${clinicId}/`, {
    credentials: 'include',
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.error || 'Unable to load clinic details.')
  }

  return data
}