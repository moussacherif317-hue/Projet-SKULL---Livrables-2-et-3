const TOKEN_KEY = 'skull_token';
const USER_KEY = 'skull_user'; // { id, username, admin }

function getToken() { return localStorage.getItem(TOKEN_KEY); }
function getUser() {
  try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; }
}

function saveSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

// Appel HTTP générique.
// - ajoute le JWT (Authorization: Bearer <token>) sauf si options.auth === false
async function apiRequest(baseUrl, path, options = {}) {
  const { auth = true, headers: customHeaders, ...fetchOptions } = options;
  const headers = { 'Content-Type': 'application/json', ...(customHeaders || {}) };
  const token = getToken();

  if (token && auth !== false) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(baseUrl + path, { ...fetchOptions, headers });
  const text = await res.text();

  let data = null;
  if (text) {
    try { data = JSON.parse(text); } catch { data = text; }
  }

  if (!res.ok) {
    const message = (data && data.message) || (typeof data === 'string' && data) || `Erreur ${res.status}`;
    const error = new Error(message);
    error.status = res.status;
    throw error;
  }
  return data;
}

function showMessage(element, text, type = 'error') {
  element.textContent = text;
  element.className = `message ${type}`;
  element.hidden = false;
}