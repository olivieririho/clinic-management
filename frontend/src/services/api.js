const API_BASE = 'http://localhost:5000/api';

export function getToken() {
  return localStorage.getItem('clinicToken');
}

export function setToken(token) {
  localStorage.setItem('clinicToken', token);
}

export function removeToken() {
  localStorage.removeItem('clinicToken');
}

async function apiFetch(url, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    if (response.status === 401) {
      removeToken();
      window.location.href = '/';
    }
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || 'Request failed');
  }

  return response.json();
}

export const authApi = {
  signup: (username, password) =>
    apiFetch('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  login: (username, password) =>
    apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
};

export const patientsApi = {
  getAll: () => apiFetch('/patients'),
  create: (data) =>
    apiFetch('/patients', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id, data) =>
    apiFetch(`/patients/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  delete: (id) =>
    apiFetch(`/patients/${id}`, {
      method: 'DELETE',
    }),
};

export const doctorsApi = {
  getAll: () => apiFetch('/doctors'),
  create: (data) =>
    apiFetch('/doctors', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id, data) =>
    apiFetch(`/doctors/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  delete: (id) =>
    apiFetch(`/doctors/${id}`, {
      method: 'DELETE',
    }),
};

export const appointmentsApi = {
  getAll: () => apiFetch('/appointments'),
  create: (data) =>
    apiFetch('/appointments', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id, data) =>
    apiFetch(`/appointments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  delete: (id) =>
    apiFetch(`/appointments/${id}`, {
      method: 'DELETE',
    }),
};

export const reportsApi = {
  getDaily: (date) => apiFetch(`/reports/daily${date ? `?date=${date}` : ''}`),
  getSummary: () => apiFetch('/reports/summary'),
};
