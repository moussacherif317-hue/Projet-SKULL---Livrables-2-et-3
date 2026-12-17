if (!getToken() || !getUser()) location.replace('login.html');

const message = document.getElementById('message');
const reportsBody = document.getElementById('reports-body');

document.getElementById('skin-form').addEventListener('submit', createSkin);

loadReports();

// GET /admin/reports (player-service) -> [{ id, reportedUserId, reportedUsername, reportedBy, reason }]
async function loadReports() {
  try {
    const reports = await apiRequest(CONFIG.PLAYER_SERVICE_URL, '/admin/reports');
    reportsBody.innerHTML = '';
    document.getElementById('reports-empty').hidden = reports.length > 0;
    reports.forEach((r) => {
      const tr = document.createElement('tr');
      [r.reportedUsername, r.reportedBy, r.reason].forEach((v) => {
        const td = document.createElement('td');
        td.textContent = v ?? '-';
        tr.appendChild(td);
      });
      const td = document.createElement('td');
      const btn = document.createElement('button');
      btn.className = 'small';
      btn.textContent = 'Bannir';
      btn.addEventListener('click', () => banPlayer(r.reportedUserId, btn));
      td.appendChild(btn);
      tr.appendChild(td);
      reportsBody.appendChild(tr);
    });
  } catch (err) {
    if (err.status === 401 || err.status === 403) {
      showMessage(message, 'Accès réservé aux administrateurs.');
      return;
    }
    showMessage(message, err.status === 404
      ? 'Route GET /admin/reports non disponible sur player-service (voir CLIENT-ROUTES.md).'
      : err.message);
  }
}

// POST /admin/players/{id}/ban -> 204
async function banPlayer(userId, button) {
  button.disabled = true;
  try {
    await apiRequest(CONFIG.PLAYER_SERVICE_URL, `/admin/players/${userId}/ban`, { method: 'POST' });
    showMessage(message, 'Joueur banni.', 'success');
    loadReports();
  } catch (err) {
    showMessage(message, err.message);
    button.disabled = false;
  }
}

// POST /skins (market-service) body : { name, price }
async function createSkin(event) {
  event.preventDefault();
  try {
    await apiRequest(CONFIG.MARKET_SERVICE_URL, '/skins', {
      method: 'POST',
      body: JSON.stringify({
        name: document.getElementById('skin-name').value,
        price: parseInt(document.getElementById('skin-price').value, 10),
      }),
    });
    showMessage(message, 'Apparence créée.', 'success');
    event.target.reset();
  } catch (err) {
    showMessage(message, err.message);
  }
}
