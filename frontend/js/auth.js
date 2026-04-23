const apiBase = 'http://localhost:5000/api';

function getToken() {
  return localStorage.getItem('clinicToken');
}

function authFetch(url, options = {}) {
  const token = getToken();
  if (!token) {
    window.location.href = 'index.html';
    return Promise.reject(new Error('No auth token'));
  }

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
    ...options.headers,
  };

  return fetch(url, { ...options, headers }).then(async (response) => {
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error || 'Request failed');
    }
    return response.json();
  });
}

function logout() {
  localStorage.removeItem('clinicToken');
  window.location.href = 'index.html';
}

document.addEventListener('DOMContentLoaded', () => {
  const logoutButton = document.getElementById('logoutButton');
  if (logoutButton) {
    logoutButton.addEventListener('click', logout);
  }
  if (!window.location.pathname.endsWith('index.html') && !getToken()) {
    window.location.href = 'index.html';
  }
});
