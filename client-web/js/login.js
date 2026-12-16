const form = document.getElementById('login-form');
const message = document.getElementById('message');
const submitBtn = document.getElementById('submit-btn');

if (getToken()) location.replace('dashboard.html');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  submitBtn.disabled = true;
  try {
    const data = await apiRequest(CONFIG.PLAYER_SERVICE_URL, '/players/login', {
      method: 'POST',
      auth: false,
      body: JSON.stringify({ email, password }),
    });
    saveSession(data.token, {
      id: data.id,
      username: data.username,
      admin: Boolean(data.admin),
    });
    location.href = 'dashboard.html';
  } catch (err) {
    const text =
        err.status === 401 ? 'Identifiants incorrects.' :
            err.status === 403 ? 'Ce compte est banni.' :
                (err.status ? err.message : 'Impossible de joindre le serveur.');
    showMessage(message, text);
    submitBtn.disabled = false;
  }
});