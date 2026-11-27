const API_BASE = '/api';

function getAuthHeaders() {
  const token = localStorage.getItem('medikiosk_token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
}

export async function fetchPatients() {
  const res = await fetch(`${API_BASE}/patients`, {
    headers: {
      ...getAuthHeaders()
    }
  });
  if (res.status === 401 || res.status === 403) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || 'Access Denied: Doctor credentials required.');
  }
  if (!res.ok) throw new Error(`Failed to fetch patients: ${res.statusText}`);
  const data = await res.json();
  return data.data || [];
}

export async function fetchPatientById(id) {
  const res = await fetch(`${API_BASE}/patients/${id}`, {
    headers: {
      ...getAuthHeaders()
    }
  });
  if (res.status === 401 || res.status === 403) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || 'Access Denied: Doctor credentials required.');
  }
  if (!res.ok) throw new Error(`Failed to fetch patient ${id}`);
  const data = await res.json();
  return data.data;
}

export async function submitIntake(payload) {
  const res = await fetch(`${API_BASE}/intake`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error(`Failed to submit intake: ${res.statusText}`);
  const data = await res.json();
  return data.data;
}

export async function updatePatient(id, updates) {
  const res = await fetch(`${API_BASE}/patients/${id}`, {
    method: 'PATCH',
    headers: { 
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    },
    body: JSON.stringify(updates)
  });
  if (res.status === 401 || res.status === 403) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || 'Access Denied: Doctor credentials required.');
  }
  if (!res.ok) throw new Error(`Failed to update patient: ${res.statusText}`);
  const data = await res.json();
  return data.data;
}

export async function fetchStats() {
  const res = await fetch(`${API_BASE}/stats`);
  if (!res.ok) throw new Error(`Failed to fetch stats`);
  const data = await res.json();
  return data.data;
}
